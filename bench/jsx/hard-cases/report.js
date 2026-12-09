// renders results/results.json into REPORT.md (also runnable alone: node bench/jsx/hard-cases/report.js)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const f2 = x => x == null || Number.isNaN(x) ? '-' : x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
const ok = x => x && !x.error;
const us = (ms, n) => ms / n * 1000;

const ICON = {
  'pass': 'pass',
  'mismatch': '**MISMATCH**',
  'known': 'known difference',
  'run-fail': '**RUN-FAIL**',
  'timeout': '**TIMEOUT**',
  'gcc-fail': '**GCC-FAIL**',
  'compile-fail': '**COMPILE-FAIL**',
  'no-oracle': 'no-oracle',
};

const oneLine = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const code = s => '`' + String(s).replaceAll('`', "'").replaceAll('|', '\\|') + '`';

export const writeReport = ({ env, results, bad }, outPath) => {
  const L = [];
  L.push('# JSX hard cases report', '');
  L.push(`Generated ${env.date} by \`node bench/jsx/hard-cases/run.js\`. Correctness comes first here: each case is a program that is meant to break a JSX implementation, and Porffor's native output is compared line by line against Node (running Bun's JSX lowering) and Bun.`, '');

  L.push('## Environment', '');
  L.push('| | |', '|---|---|');
  L.push(`| Native build | \`porf c\` then ${env.gcc} ${env.opt} |`);
  L.push(`| Oracles | Node ${env.node} on Bun's lowering, Bun ${env.bun} |`);
  L.push(`| OS | ${env.os} |`, '');

  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] ?? 0) + 1;
  L.push('## Summary', '');
  L.push(`- Hard cases: **${results.length}**. ` + Object.entries(counts).map(([ k, v ]) => `${k} **${v}**`).join(', '));
  if (bad?.length) {
    const rejected = bad.filter(b => b.porffor === 'rejected').length;
    L.push(`- Invalid-JSX cases cleanly rejected by Porffor: **${rejected}/${bad.length}**`);
  }
  L.push('');

  L.push('## Cases', '');
  L.push('| # | case | what it attacks | Porffor | create us/iter | render us/iter | Node render us/iter | porf c s | gcc s |');
  L.push('|--:|---|---|:-:|--:|--:|--:|--:|--:|');
  for (const r of results) {
    const p = r.porffor, n = r.node;
    L.push(`| ${r.name.slice(0, 2)} | ${r.name.slice(3)} | ${oneLine(r.title, 90)} | ${ICON[r.status]} | ${ok(p) && p.n ? f2(us(p.create, p.n)) : '-'} | ${ok(p) && p.n ? f2(us(p.render, p.n)) : '-'} | ${ok(n) && n.n ? f2(us(n.render, n.n)) : '-'} | ${f2(r.compile.ms / 1000)} | ${r.gcc ? f2(r.gcc.ms / 1000) : '-'} |`);
  }
  L.push('');

  const failing = results.filter(r => r.status !== 'pass' && r.status !== 'known');
  const showDiff = (d, intro) => {
    if (!d) return;
    L.push(intro + ` ${code(d.line)}:`, '');
    for (const it of d.items) L.push(`- Porffor: ${code(it.porffor)}`, `- Oracle:  ${code(it.oracle)}`, '');
  };
  if (failing.length) {
    L.push('## Failures', '');
    for (const r of failing) {
      L.push(`### ${r.name} (${r.status})`, '');
      if (r.title) L.push(`_${oneLine(r.title, 200)}_`, '');
      if (r.status === 'compile-fail') {
        L.push(r.compile.timedOut ? 'The compiler timed out.' : 'Porffor rejected or crashed on the program:', '', '```', r.compile.error ?? '', '```', '');
      } else if (r.status === 'gcc-fail') {
        L.push('Porffor produced C that gcc rejects:', '', '```', r.gcc?.error ?? '', '```', '');
      } else if (r.status === 'run-fail' || r.status === 'timeout') {
        L.push(`The native binary ${r.porffor.error}.`, '');
        if (r.porffor.detail) L.push('```', r.porffor.detail, '```', '');
        showDiff(r.diff, 'Before dying, the difference from the oracle was in');
      } else if (r.status === 'mismatch') {
        if (r.diff) showDiff(r.diff, 'Difference from the oracle in');
        else L.push('Output differs (flaky between runs of the same binary).', '');
      } else if (r.status === 'no-oracle') {
        L.push('Nothing to compare against.', '');
        if (r.bunBuildError) L.push('Bun could not lower it:', '', '```', r.bunBuildError, '```', '');
        if (r.node?.error) L.push(`Node: ${r.node.error}`, '');
        if (r.bun?.error) L.push(`Bun: ${r.bun.error}`, '');
        if (ok(r.node) && ok(r.bun)) L.push('Node (on Bun lowering) and Bun produced different output, so the case itself is engine dependent.', '');
      }
    }
  }

  const known = results.filter(r => r.status === 'known');
  if (known.length) {
    L.push('## Known differences between JSX compilers', '');
    for (const r of known) {
      L.push(`### ${r.name}`, '', r.known, '');
      showDiff(r.diff, 'Difference from the oracle in');
    }
  }

  if (bad?.length) {
    L.push('## Invalid JSX', '');
    L.push('Each file in `bad/` is not valid JSX/TSX. A good implementation rejects it with a clean syntax error. *internal-error* means the compiler failed but not with a SyntaxError (a crash or a bug in the parser); *accepted* means invalid input was compiled.', '');
    L.push('| file | Porffor | Bun | Porffor message |');
    L.push('|---|:-:|:-:|---|');
    for (const b of bad) L.push(`| ${b.file} | ${b.porffor === 'rejected' ? 'rejected' : '**' + b.porffor + '**'} | ${b.bun} | ${code(oneLine(b.message, 140))} |`);
    L.push('');
  }

  const notesPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'notes.md');
  if (fs.existsSync(notesPath)) L.push(fs.readFileSync(notesPath, 'utf8').trim(), '');

  L.push('## Method', '');
  L.push('- Each file in `cases/` defines `N` and `view(i)` (and sometimes `config.rounds`); `run.js` builds `pragma + prelude.js + case + epilogue.js`. The prelude is a small server renderer with real hooks, context, class components, error boundaries, memo and an event simulation (handlers named `onX` are collected, fired and the tree is rendered again).');
  L.push('- The comparison covers the rendered html of every round (escaped to ascii, so surrogates and control characters are visible), the trace of calls made while building and rendering (evaluation order), whether an exception escaped, and a length checksum over `N` renders.');
  L.push('- Node runs `bun build --no-bundle` output, Bun runs the source; if those two disagree the case is marked *no-oracle* rather than blamed on Porffor.');
  L.push('- Timings are a by-product (best of 5 in-process reps, one process run) and not the point of this suite; see `bench/jsx/REPORT.md` for the performance bed.');
  L.push('');

  fs.writeFileSync(outPath, L.join('\n'));
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const data = JSON.parse(fs.readFileSync(path.join(here, 'results', 'results.json'), 'utf8'));
  writeReport(data, path.join(here, 'REPORT.md'));
}
