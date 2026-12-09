// renders results.json into REPORT.md (also runnable alone: node bench/jsx/report.js)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const us = (ms, n) => ms / n * 1000; // total ms for n iterations -> microseconds per iteration
const f2 = x => x == null || Number.isNaN(x) ? '-' : x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
const ratio = x => x == null || !Number.isFinite(x) ? '-' : x.toFixed(2) + 'x';
const geomean = xs => {
  xs = xs.filter(x => x > 0 && Number.isFinite(x));
  return xs.length ? Math.exp(xs.reduce((a, x) => a + Math.log(x), 0) / xs.length) : null;
};
const ok = x => x && !x.error;

export const writeReport = ({ env, results }, outPath, here) => {
  const total = x => ok(x) ? us(x.create + x.render, x.n) : null;
  const L = [];

  L.push('# JSX test-bed report', '');
  L.push(`Generated ${env.date} by \`node bench/jsx/run.js\`. ${results.length} small scenarios, each one a self-contained program (a tiny React-shaped factory and string renderer, plus a component workload) that runs identically under Porffor, Node and Bun.`, '');

  L.push('## Environment', '');
  L.push('| | |', '|---|---|');
  L.push(`| Porffor | ${env.porffor}, JSX lowered by the built-in parser |`);
  L.push(`| Native build | \`porf c\` then ${env.gcc} ${env.opt} |`);
  L.push(`| Baselines | Node ${env.node} (V8), Bun ${env.bun} (JSC) |`);
  L.push(`| OS | ${env.os} |`);
  L.push(`| CPU | ${env.cpu} |`);
  L.push(`| Process runs | ${env.runs} per engine per case, best of each metric kept (each run also takes the best of 7 in-process reps) |`, '');

  const verified = results.filter(r => r.verified).length;
  const compiled = results.filter(r => r.compile.ok && r.gcc?.ok).length;
  L.push('## Summary', '');
  L.push(`- Compiled to native: **${compiled}/${results.length}**`);
  L.push(`- Output identical across engines (rendered html and checksum): **${verified}/${results.length}**`);

  const pairs = results.filter(r => ok(r.porffor) && ok(r.node));
  const pairsBun = results.filter(r => ok(r.porffor) && ok(r.bun));
  const gm = (rs, other, key) => geomean(rs.map(r => key(r[other]) / key(r.porffor)));
  const tot = x => x.create + x.render;
  const cre = x => x.create, ren = x => x.render;
  if (pairs.length) {
    L.push(`- Porffor vs Node, geometric mean speed (>1 means Porffor is faster): total **${ratio(gm(pairs, 'node', tot))}**, create **${ratio(gm(pairs, 'node', cre))}**, render **${ratio(gm(pairs, 'node', ren))}**`);
    L.push(`- Porffor faster than Node in **${pairs.filter(r => tot(r.node) > tot(r.porffor)).length}/${pairs.length}** cases`);
  }
  if (pairsBun.length) {
    L.push(`- Porffor vs Bun, geometric mean speed: total **${ratio(gm(pairsBun, 'bun', tot))}**, create **${ratio(gm(pairsBun, 'bun', cre))}**, render **${ratio(gm(pairsBun, 'bun', ren))}**`);
  }
  const cs = results.filter(r => r.compile.ok);
  if (cs.length) {
    const avg = k => cs.reduce((a, r) => a + (r.compile[k] ?? 0), 0) / cs.length;
    L.push(`- Mean Porffor compile (parse + JSX lowering, IR, C): parse **${f2(avg('parseMs'))} ms**, IR **${f2(avg('irMs'))} ms**, C **${f2(avg('cMs'))} ms**, whole \`porf c\` **${f2(avg('totalMs'))} ms**`);
  }
  const gs = results.filter(r => r.gcc?.ok);
  if (gs.length) L.push(`- Mean gcc ${env.opt} time **${f2(gs.reduce((a, r) => a + r.gcc.ms, 0) / gs.length / 1000)} s**, mean binary **${f2(gs.reduce((a, r) => a + r.gcc.binKB, 0) / gs.length)} KB**`);
  L.push('');

  L.push('## Runtime per iteration', '');
  L.push('Microseconds per iteration (lower is better). *create* builds the element trees (the calls JSX lowers to), *render* turns the trees into an html string. *vs Node* and *vs Bun* are total time of that engine divided by Porffor total time, so above 1 means Porffor wins.', '');
  L.push('| # | scenario | iters | Porffor create | Porffor render | Node create | Node render | Bun create | Bun render | vs Node | vs Bun | ok |');
  L.push('|--:|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|:-:|');
  for (const r of results) {
    const p = r.porffor, n = r.node, b = r.bun;
    const c = (x, k) => ok(x) ? f2(us(x[k], x.n)) : '-';
    const vs = o => ok(r.porffor) && ok(o) ? ratio(total(o) / total(r.porffor)) : '-';
    L.push(`| ${r.name.slice(0, 2)} | ${r.name.slice(3)} | ${p?.n ?? '-'} | ${c(p, 'create')} | ${c(p, 'render')} | ${c(n, 'create')} | ${c(n, 'render')} | ${c(b, 'create')} | ${c(b, 'render')} | ${vs(n)} | ${vs(b)} | ${r.verified ? 'yes' : '**NO**'} |`);
  }
  L.push('');

  L.push('## Compile pipeline', '');
  L.push('Porffor stage times come from the compiler log (milliseconds). *parse* includes JSX lowering. *porf c* is the whole compiler process including Node startup. gcc time is dominated by the fixed runtime in the generated C, not by the program.', '');
  L.push('| # | scenario | case LOC | parse | IR | C | porf c | C size KB | gcc s | binary KB | binary wall ms |');
  L.push('|--:|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|');
  for (const r of results) {
    const c = r.compile;
    L.push(`| ${r.name.slice(0, 2)} | ${r.name.slice(3)} | ${r.loc} | ${f2(c.parseMs)} | ${f2(c.irMs)} | ${f2(c.cMs)} | ${f2(c.totalMs)} | ${f2(c.cKB)} | ${r.gcc ? f2(r.gcc.ms / 1000) : '-'} | ${r.gcc?.binKB ? f2(r.gcc.binKB) : '-'} | ${ok(r.porffor) ? f2(r.porffor.wallMs) : '-'} |`);
  }
  L.push('');

  L.push('## Wall time per process', '');
  L.push('End-to-end process time for one run of each case (includes the 7 in-process reps, so this is mostly workload; the table shows end-to-end cost including process start). Milliseconds, best of runs. WSL process spawn overhead is included for the Porffor binary.', '');
  L.push('| # | scenario | Porffor | Node | Bun |');
  L.push('|--:|---|--:|--:|--:|');
  for (const r of results) {
    const w = x => ok(x) ? f2(x.wallMs) : '-';
    L.push(`| ${r.name.slice(0, 2)} | ${r.name.slice(3)} | ${w(r.porffor)} | ${w(r.node)} | ${w(r.bun)} |`);
  }
  L.push('');

  const failures = results.filter(r => !r.compile.ok || !r.gcc?.ok || [ r.porffor, r.node, r.bun ].some(x => x?.error) || !r.verified);
  if (failures.length) {
    L.push('## Problems', '');
    for (const r of failures) {
      const why = !r.compile.ok ? 'porf c failed: ' + r.compile.error : !r.gcc?.ok ? 'gcc failed: ' + r.gcc?.error : [ 'porffor', 'node', 'bun' ].filter(k => r[k]?.error).map(k => `${k}: ${r[k].error}`).join('; ') || 'output differs between engines';
      L.push(`- **${r.name}**: ${String(why).replace(/\s+/g, ' ').slice(0, 400)}`);
    }
    L.push('');
  }

  const notesPath = path.join(here, 'notes.md');
  if (fs.existsSync(notesPath)) L.push(fs.readFileSync(notesPath, 'utf8').trim(), '');

  L.push('## Method', '');
  L.push('- Each case file in `cases/` defines `N` and `view(i)`; `run.js` builds `pragma + prelude.js + case + epilogue.js` into `.build/`.');
  L.push('- Every build starts with `/** @jsx React.createElement */` and `/** @jsxFrag React.Fragment */`, so the pragma path of the Porffor parser is exercised by all cases; `25-tsx-typed-props.tsx` also covers TSX type syntax.');
  L.push('- *create* is `N` calls of `view(i)` storing the trees; *render* is `N` calls of `renderNode` on those trees. Both are timed with `performance.now()` inside the program, best of 7 reps.');
  L.push('- Bun runs the source directly. Node runs the output of `bun build --no-bundle`, which is the same classic-runtime lowering, so V8 sees the same calls Porffor does.');
  L.push('- Porffor binaries come from `porf c` plus `gcc` and run on Linux; Node and Bun run on the host. The numbers compare engines on one machine, not a controlled lab setup, and small cases have noisy sub-microsecond timings.');
  L.push('- Output check: the first rendered html string and a length checksum over all `N` renders must match across the three engines.');
  L.push('');

  fs.writeFileSync(outPath, L.join('\n'));
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const data = JSON.parse(fs.readFileSync(path.join(here, 'results', 'results.json'), 'utf8'));
  writeReport(data, path.join(here, 'REPORT.md'), here);
}
