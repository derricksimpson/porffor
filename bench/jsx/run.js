#!/usr/bin/env node
// jsx test-bed runner.
//
//   node bench/jsx/run.js [--only=01,07] [--runs=3] [--jobs=4] [--opt=O2] [--no-baselines]
//
// For every file in cases/ it builds `pragma + prelude.js + case + epilogue.js`
// into .build/, then:
//   - compiles it with Porffor (`porf c`, JSX lowered by the built-in parser) and gcc
//   - runs the native binary, plus Node (V8) and Bun (JSC) as baselines
//     (Bun runs the same source, Node runs Bun's JSX-lowered output)
// and writes results/results.json and REPORT.md.
//
// On Windows, gcc and the compiled binaries run inside WSL (the compiler itself
// runs under the host Node).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const buildDir = path.join(here, '.build');
const resultsDir = path.join(here, 'results');

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [ m[1], m[2] ?? true ] : [ a, true ];
}));
const only = args.only ? String(args.only).split(',') : null;
const runs = parseInt(args.runs ?? 3);
const jobs = parseInt(args.jobs ?? Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2))));
const opt = args.opt ?? 'O2';
const baselines = !args['no-baselines'];

const win = process.platform === 'win32';
const wslDistro = args.distro ?? 'Ubuntu';
const toWsl = p => win ? p.replace(/^([A-Za-z]):/, (_, d) => `/mnt/${d.toLowerCase()}`).replaceAll('\\', '/') : p;
const wslTmp = '/tmp/porf-jsx';

const run = (cmd, argv, opts = {}) => new Promise(resolve => {
  const start = performance.now();
  const p = spawn(cmd, argv, { cwd: root, ...opts });
  let stdout = '', stderr = '';
  p.stdout.on('data', d => stdout += d);
  p.stderr.on('data', d => stderr += d);
  p.on('error', e => resolve({ code: -1, stdout, stderr: String(e), ms: performance.now() - start }));
  p.on('close', code => resolve({ code, stdout, stderr, ms: performance.now() - start }));
});

// run a shell snippet on the linux side (WSL on windows)
const linux = script => win
  ? run('wsl', [ '-d', wslDistro, '--', 'bash', '-c', script ])
  : run('bash', [ '-c', script ]);

const stripAnsi = s => s.replace(/\u001b\[[0-9;]*m/g, '');
const pragma = '/** @jsxRuntime classic */\n/** @jsx React.createElement */\n/** @jsxFrag React.Fragment */\n';
const prelude = fs.readFileSync(path.join(here, 'prelude.js'), 'utf8');
const epilogue = fs.readFileSync(path.join(here, 'epilogue.js'), 'utf8');

const parseOutput = out => {
  const lines = out.split('\n');
  const html = lines.find(l => l.startsWith('HTML '))?.slice(5);
  const r = lines.find(l => l.startsWith('RESULT '))?.split(' ');
  if (!r) return null;
  return { html, n: +r[1], create: +r[2], render: +r[3], checksum: +r[4] };
};

// min of each metric across process runs
const best = rs => {
  rs = rs.filter(Boolean);
  if (!rs.length) return null;
  return {
    html: rs[0].html, n: rs[0].n, checksum: rs[0].checksum,
    create: Math.min(...rs.map(r => r.create)),
    render: Math.min(...rs.map(r => r.render)),
    sameChecksum: rs.every(r => r.checksum === rs[0].checksum && r.html === rs[0].html),
  };
};

fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(resultsDir, { recursive: true });

let cases = fs.readdirSync(path.join(here, 'cases')).filter(f => /\.[jt]sx$/.test(f)).sort();
if (only) cases = cases.filter(f => only.some(o => f.startsWith(o)));
if (!cases.length) { console.error('no cases'); process.exit(1); }

await linux(`mkdir -p ${wslTmp}`);

const porfArgs = [
  '--experimental-import-text',
  '--disable-warning=ExperimentalWarning',
  '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
  path.join(root, 'runtime', 'index.js'),
];

// ---- phase 1: build (parallel) ----
const buildCase = async file => {
  const name = file.replace(/\.[jt]sx$/, '');
  const ext = path.extname(file);
  const src = path.join(buildDir, name + ext);
  const caseSrc = fs.readFileSync(path.join(here, 'cases', file), 'utf8');
  fs.writeFileSync(src, pragma + prelude + '\n' + caseSrc + '\n' + epilogue);

  const res = { name, file, loc: caseSrc.trim().split('\n').length };

  // Porffor: JSX -> C
  const cFile = path.join(buildDir, name + '.c');
  const c = await run(process.execPath, [ ...porfArgs, 'c', src, '-o', cFile ]);
  const log = stripAnsi(c.stderr + c.stdout);
  res.compile = { ok: c.code === 0 && fs.existsSync(cFile), wallMs: c.ms };
  const stage = re => { const m = log.match(re); return m ? +m[1] : null; };
  res.compile.parseMs = stage(/(\d+)ms\s+parsed/);
  res.compile.irMs = stage(/(\d+)ms\s+generated IR/);
  res.compile.cMs = stage(/(\d+)ms\s+rendered C/);
  res.compile.totalMs = stage(/\[(\d+)ms\] compiled/);
  if (!res.compile.ok) { res.compile.error = log.slice(-800); return res; }
  res.compile.cKB = fs.statSync(cFile).size / 1024;

  // gcc
  const bin = `${wslTmp}/${name}`;
  const g = await linux(`gcc -${opt} -w ${toWsl(cFile)} -o ${bin} -lm && stat -c %s ${bin}`);
  res.gcc = { ok: g.code === 0, ms: g.ms };
  if (g.code === 0) res.gcc.binKB = parseInt(g.stdout.trim()) / 1024;
  else res.gcc.error = g.stderr.slice(-800);

  // baselines: Bun runs the source, Node runs Bun's lowered output
  if (baselines) {
    const mjs = path.join(buildDir, name + '.mjs');
    const t = await run('bun', [ 'build', '--no-bundle', src, '--outfile', mjs ]);
    res.nodeSrc = t.code === 0 ? mjs : null;
  }
  return res;
};

const results = new Array(cases.length);
{
  let next = 0, done = 0;
  const worker = async () => {
    while (next < cases.length) {
      const i = next++;
      results[i] = await buildCase(cases[i]);
      const r = results[i];
      console.log(`[build ${++done}/${cases.length}] ${r.name}: ${r.compile.ok ? 'porf ' + r.compile.totalMs + 'ms' : 'COMPILE FAILED'}${r.gcc ? (r.gcc.ok ? ', gcc ' + (r.gcc.ms / 1000).toFixed(1) + 's' : ', GCC FAILED') : ''}`);
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
}

// ---- phase 2: measure (serial so runs do not disturb each other) ----
for (const r of results) {
  const exec = async (cmd, argv, wsl) => {
    const rs = [];
    let wall = [];
    for (let i = 0; i < runs; i++) {
      const o = wsl ? await linux(`${cmd} ${argv.join(' ')}`) : await run(cmd, argv);
      if (o.code !== 0) return { error: (o.stderr || o.stdout).slice(-500) };
      rs.push(parseOutput(o.stdout));
      wall.push(o.ms);
    }
    const b = best(rs);
    if (b) b.wallMs = Math.min(...wall);
    return b ?? { error: 'no RESULT line' };
  };

  if (r.gcc?.ok) r.porffor = await exec(`${wslTmp}/${r.name}`, [], true);
  if (baselines) {
    r.bun = await exec('bun', [ 'run', path.join(buildDir, r.file) ]);
    if (r.nodeSrc) r.node = await exec(process.execPath, [ r.nodeSrc ]);
  }
  const f = x => x && !x.error ? `${(x.create / x.n * 1000).toFixed(2)}+${(x.render / x.n * 1000).toFixed(2)}us` : x?.error ? 'ERR' : '-';
  console.log(`[run] ${r.name}: porffor ${f(r.porffor)}  node ${f(r.node)}  bun ${f(r.bun)}`);
}

// ---- verification: same html and checksum everywhere ----
for (const r of results) {
  const ref = r.node ?? r.bun ?? r.porffor;
  r.verified = !!ref && !ref.error && [ r.porffor, r.node, r.bun ].every(x => !x || (!x.error && x.html === ref.html && x.checksum === ref.checksum && x.sameChecksum));
}

// ---- environment ----
const ver = async (cmd, argv) => (await run(cmd, argv)).stdout.trim().split('\n')[0];
const gccVer = (await linux('gcc --version | head -1')).stdout.trim();
const porfVer = fs.readFileSync(path.join(root, 'runtime', 'index.js'), 'utf8').match(/globalThis\.version = '(.*?)'/)?.[1] ?? 'unknown';
const env = {
  date: new Date().toISOString(),
  os: `${os.type()} ${os.release()}${win ? ` (gcc/binaries in WSL ${wslDistro})` : ''}`,
  cpu: `${os.cpus()[0].model.trim()} x${os.cpus().length}`,
  node: process.version,
  bun: await ver('bun', [ '--version' ]),
  gcc: gccVer,
  opt: '-' + opt,
  porffor: porfVer,
  runs, jobs,
};

fs.writeFileSync(path.join(resultsDir, 'results.json'), JSON.stringify({ env, results }, null, 2));
const { writeReport } = await import('./report.js');
writeReport({ env, results }, path.join(here, 'REPORT.md'), here);
console.log(`\nwrote ${path.join(here, 'REPORT.md')}`);
const bad = results.filter(r => !r.compile.ok || !r.gcc?.ok || !r.verified);
if (bad.length) { console.log('problems: ' + bad.map(r => r.name).join(', ')); process.exitCode = 1; }
