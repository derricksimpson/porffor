#!/usr/bin/env node
// hard-cases runner: correctness first.
//
//   node bench/jsx/hard-cases/run.js [--only=03,12] [--runs=1] [--jobs=4] [--opt=O1] [--no-baselines] [--no-bad]
//
// cases/  each file is wrapped as `pragma + prelude.js + case + epilogue.js`,
//         compiled with Porffor (`porf c`) and gcc, run natively, and compared
//         line by line against Node (running Bun's JSX lowering) and Bun.
//         Every case ends in one of these states:
//           pass         identical output everywhere
//           mismatch     Porffor output differs from the oracle (wrong JSX lowering or wrong runtime behaviour)
//           known        same, but the case carries an `// @known reason` line: a deliberate difference between JSX compilers
//           run-fail     native binary crashed (signal / non-zero exit)
//           timeout      native binary or compiler hung
//           gcc-fail     the C that Porffor produced does not compile
//           compile-fail `porf c` rejected the program or crashed
//           no-oracle    Node and Bun disagree or both failed, so there is nothing to compare against
// bad/    invalid JSX that must be rejected with a clean error (not accepted, not an internal crash).
//
// On Windows gcc and the compiled binaries run inside WSL.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const buildDir = path.join(here, '.build');
const resultsDir = path.join(here, 'results');

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [ m[1], m[2] ?? true ] : [ a, true ];
}));
const only = args.only ? String(args.only).split(',') : null;
const runs = parseInt(args.runs ?? 1);
const jobs = parseInt(args.jobs ?? Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2))));
const opt = args.opt ?? 'O1';
const baselines = !args['no-baselines'];
const doBad = !args['no-bad'];
const compileTimeout = parseInt(args.timeout ?? 180) * 1000;
const runTimeout = 60;

const win = process.platform === 'win32';
const wslDistro = args.distro ?? 'Ubuntu';
const toWsl = p => win ? p.replace(/^([A-Za-z]):/, (_, d) => `/mnt/${d.toLowerCase()}`).replaceAll('\\', '/') : p;
const wslTmp = '/tmp/porf-jsx-hard';

const run = (cmd, argv, opts = {}) => new Promise(resolve => {
  const start = performance.now();
  const p = spawn(cmd, argv, { cwd: root, ...opts });
  let stdout = '', stderr = '';
  p.stdout.on('data', d => stdout += d);
  p.stderr.on('data', d => stderr += d);
  p.on('error', e => resolve({ code: -1, stdout, stderr: String(e), ms: performance.now() - start }));
  p.on('close', (code, signal) => resolve({ code, signal, timedOut: signal === 'SIGTERM' && !!opts.timeout, stdout, stderr, ms: performance.now() - start }));
});

const linux = script => win
  ? run('wsl', [ '-d', wslDistro, '--', 'bash', '-c', script ])
  : run('bash', [ '-c', script ]);

const stripAnsi = s => s.replace(/\u001b\[[0-9;]*m/g, '');
const pragma = '/** @jsxRuntime classic */\n/** @jsx React.createElement */\n/** @jsxFrag React.Fragment */\n';
const rd = f => fs.readFileSync(path.join(here, f), 'utf8');
const preludeSrc = rd('prelude.js');
const epilogueSrc = rd('epilogue.js');

const SIG = /^(HTML|CTRACE|RTRACE|ERROR) /;
const parseOutput = out => {
  const lines = out.split('\n').map(l => l.replace(/\r$/, ''));
  const r = lines.find(l => l.startsWith('RESULT '))?.split(' ');
  const sig = lines.filter(l => SIG.test(l));
  if (!r && !sig.length) return null;
  return { sig, n: r ? +r[1] : 0, create: r ? +r[2] : 0, render: r ? +r[3] : 0, checksum: r ? r[4] : '-' };
};

const sameOut = (a, b) => a && b && a.checksum === b.checksum && a.sig.length === b.sig.length && a.sig.every((l, i) => l === b.sig[i]);

// differences between two outputs, short enough for a report: html lines are compared tag by tag
const cutAround = (s, k) => {
  const from = Math.max(0, k - 30);
  return (from > 0 ? '...' : '') + s.slice(from, from + 110) + (s.length > from + 110 ? '...' : '');
};
const diff = (got, want) => {
  const n = Math.max(got.sig.length, want.sig.length);
  for (let i = 0; i < n; i++) {
    const a = got.sig[i] ?? '(missing line)', b = want.sig[i] ?? '(missing line)';
    if (a === b) continue;
    const label = a.startsWith('HTML') ? a.split(' ').slice(0, 2).join(' ') : a.split(' ')[0];
    const ta = a.split(/(?=<)/), tb = b.split(/(?=<)/);
    const items = [];
    if (ta.length === tb.length && ta.length > 1) {
      for (let k = 0; k < ta.length && items.length < 5; k++) if (ta[k] !== tb[k]) items.push({ porffor: cutAround(ta[k], 0), oracle: cutAround(tb[k], 0) });
    }
    if (!items.length) {
      let k = 0;
      while (k < a.length && k < b.length && a[k] === b[k]) k++;
      items.push({ porffor: cutAround(a, k), oracle: cutAround(b, k) });
    }
    return { line: label, items };
  }
  if (got.checksum !== want.checksum) return { line: 'RESULT', items: [{ porffor: 'checksum ' + got.checksum, oracle: 'checksum ' + want.checksum }] };
  return null;
};

fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(resultsDir, { recursive: true });
await linux(`mkdir -p ${wslTmp}`);

const porfArgs = [
  '--experimental-import-text',
  '--disable-warning=ExperimentalWarning',
  '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
  path.join(root, 'runtime', 'index.js'),
];

const listCases = dir => fs.existsSync(path.join(here, dir)) ? fs.readdirSync(path.join(here, dir)).filter(f => /\.[jt]sx?$/.test(f)).sort() : [];
const pick = fs_ => only ? fs_.filter(f => only.some(o => f.startsWith(o))) : fs_;

// ---- good cases ----
const buildCase = async file => {
  const ext = path.extname(file);
  const name = file.slice(0, -ext.length);
  const src = path.join(buildDir, name + ext);
  const caseSrc = fs.readFileSync(path.join(here, 'cases', file), 'utf8');
  const casePragma = [ ...caseSrc.matchAll(/^\/\/ @pragma (.*)$/gm) ].map(m => m[1]);
  fs.writeFileSync(src, (casePragma.length ? casePragma.join(String.fromCharCode(10)) + String.fromCharCode(10) : pragma) + preludeSrc + '\n' + caseSrc + '\n' + epilogueSrc);
  const res = { name, file, loc: caseSrc.trim().split('\n').length, title: (caseSrc.match(/^\/\/ (?!@known|@pragma|@expect-html)(.*)/m) ?? [])[1] ?? '', known: (caseSrc.match(/^\/\/ @known (.*)/m) ?? [])[1], expectHtml: (caseSrc.match(/^\/\/ @expect-html (.*)/m) ?? [])[1] };

  const cFile = path.join(buildDir, name + '.c');
  fs.rmSync(cFile, { force: true });
  const c = await run(process.execPath, [ ...porfArgs, 'c', src, '-o', cFile ], { timeout: compileTimeout });
  const log = stripAnsi(c.stderr + c.stdout);
  res.compile = { ok: c.code === 0 && fs.existsSync(cFile), ms: c.ms, timedOut: c.timedOut };
  if (!res.compile.ok) { res.compile.error = log.trim().split('\n').filter(l => l.trim()).slice(-8).join('\n'); return res; }

  const bin = `${wslTmp}/${name}`;
  const g = await linux(`timeout ${Math.round(compileTimeout / 1000)} gcc -${opt} -w ${toWsl(cFile)} -o ${bin} -lm`);
  res.gcc = { ok: g.code === 0, ms: g.ms, error: g.code === 0 ? undefined : g.stderr.trim().split('\n').slice(0, 6).join('\n') };

  if (baselines) {
    const mjs = path.join(buildDir, name + '.mjs');
    fs.rmSync(mjs, { force: true });
    const t = await run('bun', [ 'build', '--no-bundle', src, '--outfile', mjs ]);
    res.lowered = t.code === 0 ? mjs : null;
    if (t.code !== 0) res.bunBuildError = (t.stderr + t.stdout).trim().split('\n').slice(0, 4).join('\n');
  }
  return res;
};

const execOnce = async (cmd, argv, wsl) => {
  const o = wsl ? await linux(`timeout ${runTimeout} ${cmd} ${argv.join(' ')}`) : await run(cmd, argv, { timeout: runTimeout * 1000 });
  const parsed = parseOutput(o.stdout);
  if (o.timedOut || (wsl && o.code === 124)) return { error: `timeout after ${runTimeout}s`, kind: 'timeout' };
  if (o.code !== 0) {
    const sig = wsl && o.code > 128 ? ({ 139: 'SIGSEGV', 134: 'SIGABRT', 136: 'SIGFPE', 137: 'SIGKILL', 132: 'SIGILL', 135: 'SIGBUS' }[o.code] ?? `signal ${o.code - 128}`) : null;
    return { error: sig ? `crashed (${sig})` : `exit code ${o.code}`, kind: 'crash', detail: (o.stderr || o.stdout).trim().split('\n').slice(-4).join('\n').slice(0, 400), partial: parsed };
  }
  return parsed ?? { error: 'no output', kind: 'crash', detail: o.stderr.trim().slice(0, 300) };
};

const exec = async (cmd, argv, wsl) => {
  let first = null, wall = [];
  for (let i = 0; i < runs; i++) {
    const o = await execOnce(cmd, argv, wsl);
    if (o.error) return o;
    first ??= o;
    if (i > 0 && !sameOut(first, o)) return { ...first, flaky: true };
    first.create = Math.min(first.create, o.create);
    first.render = Math.min(first.render, o.render);
  }
  return first;
};

const classify = r => {
  if (!r.compile.ok) return r.compile.timedOut ? 'timeout' : 'compile-fail';
  if (!r.gcc?.ok) return 'gcc-fail';
  if (r.porffor?.kind === 'timeout') return 'timeout';
  if (r.porffor?.error) return 'run-fail';
  const oracle = r.node && !r.node.error ? r.node : r.bun && !r.bun.error ? r.bun : null;
  // no engine can lower it (Bun lacks the syntax): fall back to a hand-written expectation for the first round
  if (r.expectHtml !== undefined && !oracle) return r.porffor.sig?.includes('HTML 0 ' + r.expectHtml) ? 'pass' : 'mismatch';
  if (baselines && !oracle) return 'no-oracle';
  if (baselines && r.node && !r.node.error && r.bun && !r.bun.error && !sameOut(r.node, r.bun)) return 'no-oracle';
  if (!baselines) return 'pass';
  if (!sameOut(r.porffor, oracle)) return r.known ? 'known' : 'mismatch';
  if (r.porffor.flaky) return 'mismatch';
  return 'pass';
};

const cases = pick(listCases('cases'));
const results = new Array(cases.length);
{
  let next = 0, done = 0;
  const worker = async () => {
    while (next < cases.length) {
      const i = next++;
      results[i] = await buildCase(cases[i]);
      const r = results[i];
      console.log(`[build ${++done}/${cases.length}] ${r.name}: ${r.compile.ok ? 'compiled' : 'COMPILE FAILED'}${r.gcc ? (r.gcc.ok ? '' : ', GCC FAILED') : ''}`);
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
}

for (const r of results) {
  if (r.gcc?.ok) r.porffor = await exec(`${wslTmp}/${r.name}`, [], true);
  if (baselines) {
    r.bun = await exec('bun', [ 'run', path.join(buildDir, r.file) ]);
    if (r.lowered) r.node = await exec(process.execPath, [ r.lowered ]);
  }
  r.status = classify(r);
  const oracle = r.node && !r.node.error ? r.node : r.bun && !r.bun.error ? r.bun : null;
  if (r.status === 'mismatch' && !oracle && r.expectHtml !== undefined && r.porffor?.sig) r.diff = diff({ sig: r.porffor.sig.filter(l => l.startsWith('HTML 0 ')), checksum: '-' }, { sig: [ 'HTML 0 ' + r.expectHtml ], checksum: '-' });
  if ((r.status === 'mismatch' || r.status === 'known') && oracle) r.diff = diff(r.porffor.error ? r.porffor.partial : r.porffor, oracle);
  console.log(`[${r.status}] ${r.name}`);
}

// ---- bad cases: must be rejected cleanly ----
const bad = [];
if (doBad) {
  const files = pick(listCases('bad'));
  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const file = files[next++];
      const src = path.join(here, 'bad', file);
      const cFile = path.join(buildDir, 'bad-' + file + '.c');
      fs.rmSync(cFile, { force: true });
      const c = await run(process.execPath, [ ...porfArgs, 'c', src, '-o', cFile ], { timeout: compileTimeout });
      const log = stripAnsi(c.stderr + c.stdout).trim();
      const rejected = c.code !== 0 || !fs.existsSync(cFile);
      const clean = rejected && /SyntaxError/.test(log);
      const t = baselines ? await run('bun', [ 'build', '--no-bundle', src, '--outfile', path.join(buildDir, 'bad-' + file + '.mjs') ]) : null;
      const lines = log.split('\n');
      const first = lines.find(l => /^\w*Error: /.test(l.trim())) ?? lines.at(-1) ?? '';
      bad.push({
        file,
        porffor: c.timedOut ? 'timeout' : !rejected ? 'accepted' : clean ? 'rejected' : 'internal-error',
        bun: !t ? '-' : t.code === 0 ? 'accepted' : 'rejected',
        message: first.trim().slice(0, 160),
      });
      console.log(`[bad ${bad.at(-1).porffor}] ${file}`);
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
  bad.sort((a, b) => a.file.localeCompare(b.file));
}

const ver = async (cmd, argv) => (await run(cmd, argv)).stdout.trim().split('\n')[0];
const env = {
  date: new Date().toISOString(),
  os: `${os.type()} ${os.release()}${win ? ` (gcc/binaries in WSL ${wslDistro})` : ''}`,
  node: process.version,
  bun: baselines ? await ver('bun', [ '--version' ]) : '-',
  gcc: (await linux('gcc --version | head -1')).stdout.trim(),
  opt: '-' + opt,
};

fs.writeFileSync(path.join(resultsDir, 'results.json'), JSON.stringify({ env, results, bad }, null, 2));
const { writeReport } = await import('./report.js');
writeReport({ env, results, bad }, path.join(here, 'REPORT.md'));
console.log(`\nwrote ${path.join(here, 'REPORT.md')}`);

const counts = {};
for (const r of results) counts[r.status] = (counts[r.status] ?? 0) + 1;
console.log(Object.entries(counts).map(([ k, v ]) => `${k}: ${v}`).join('  '));
const badWrong = bad.filter(b => b.porffor !== 'rejected');
if (badWrong.length) console.log(`bad cases not cleanly rejected: ${badWrong.map(b => b.file + ' (' + b.porffor + ')').join(', ')}`);
// failures are the point of this suite, so they do not fail the process
