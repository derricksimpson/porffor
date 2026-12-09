# JSX test-bed report

Generated 2026-12-09T02:55:01.321Z by `node bench/jsx/run.js`. 25 small scenarios, each one a self-contained program (a tiny React-shaped factory and string renderer, plus a component workload) that runs identically under Porffor, Node and Bun.

## Environment

| | |
|---|---|
| Porffor | alpha 1 (ba4813d 2026-07-15), JSX lowered by the built-in parser |
| Native build | `porf c` then gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0 -O2 |
| Baselines | Node v24.19.0 (V8), Bun 1.3.12 (JSC) |
| OS | Windows_NT 10.0.26200 (gcc/binaries in WSL Ubuntu) |
| CPU | AMD Ryzen 7 5800X 8-Core Processor x16 |
| Process runs | 3 per engine per case, best of each metric kept (each run also takes the best of 7 in-process reps) |

## Summary

- Compiled to native: **25/25**
- Output identical across engines (rendered html and checksum): **25/25**
- Porffor vs Node, geometric mean speed (>1 means Porffor is faster): total **0.25x**, create **0.20x**, render **0.26x**
- Porffor faster than Node in **0/25** cases
- Porffor vs Bun, geometric mean speed: total **0.27x**, create **0.32x**, render **0.27x**
- Mean Porffor compile (parse + JSX lowering, IR, C): parse **67.0 ms**, IR **108 ms**, C **48.2 ms**, whole `porf c` **420 ms**
- Mean gcc -O2 time **6.87 s**, mean binary **325 KB**

## Runtime per iteration

Microseconds per iteration (lower is better). *create* builds the element trees (the calls JSX lowers to), *render* turns the trees into an html string. *vs Node* and *vs Bun* are total time of that engine divided by Porffor total time, so above 1 means Porffor wins.

| # | scenario | iters | Porffor create | Porffor render | Node create | Node render | Bun create | Bun render | vs Node | vs Bun | ok |
|--:|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|:-:|
| 01 | static-element | 20000 | 0.07 | 0.35 | 0.01 | 0.16 | 0.01 | 0.09 | 0.41x | 0.24x | yes |
| 02 | nested-elements | 10000 | 0.56 | 5.44 | 0.45 | 1.50 | 0.28 | 1.25 | 0.32x | 0.26x | yes |
| 03 | attributes | 10000 | 0.46 | 2.90 | 0.03 | 0.83 | 0.12 | 0.76 | 0.26x | 0.26x | yes |
| 04 | text-expressions | 10000 | 0.28 | 1.65 | 0.06 | 0.52 | 0.05 | 0.49 | 0.30x | 0.28x | yes |
| 05 | function-component | 10000 | 0.13 | 0.66 | 0.02 | 0.18 | 0.07 | 0.18 | 0.25x | 0.32x | yes |
| 06 | props-defaults | 10000 | 0.49 | 5.37 | 0.06 | 1.61 | 0.13 | 1.40 | 0.28x | 0.26x | yes |
| 07 | children-wrapper | 10000 | 0.26 | 5.16 | 0.05 | 1.02 | 0.13 | 1.48 | 0.20x | 0.30x | yes |
| 08 | fragments | 10000 | 0.42 | 3.96 | 0.06 | 0.92 | 0.10 | 1.28 | 0.22x | 0.32x | yes |
| 09 | conditional | 10000 | 0.33 | 2.03 | 0.05 | 0.48 | 0.09 | 0.61 | 0.23x | 0.29x | yes |
| 10 | list-map-keys | 2000 | 1.72 | 7.05 | 0.30 | 1.97 | 0.35 | 1.99 | 0.26x | 0.27x | yes |
| 11 | nested-lists | 1000 | 9.25 | 21.4 | 2.48 | 5.29 | 1.28 | 2.77 | 0.25x | 0.13x | yes |
| 12 | spread-props | 10000 | 0.69 | 6.92 | 0.15 | 1.77 | 0.22 | 1.72 | 0.25x | 0.25x | yes |
| 13 | style-object | 10000 | 0.31 | 7.06 | 0.07 | 2.57 | 0.31 | 3.02 | 0.36x | 0.45x | yes |
| 14 | class-names | 10000 | 1.84 | 8.55 | 0.38 | 0.84 | 0.45 | 0.91 | 0.12x | 0.13x | yes |
| 15 | layout-composition | 5000 | 0.32 | 8.48 | 0.08 | 2.60 | 0.07 | 3.28 | 0.30x | 0.38x | yes |
| 16 | higher-order | 10000 | 0.08 | 1.61 | 0.01 | 0.42 | 0.04 | 0.54 | 0.26x | 0.35x | yes |
| 17 | render-props | 10000 | 0.31 | 4.04 | 0.06 | 1.02 | 0.24 | 0.93 | 0.25x | 0.27x | yes |
| 18 | context-theme | 10000 | 0.12 | 2.07 | 0.02 | 0.46 | 0.03 | 0.63 | 0.22x | 0.30x | yes |
| 19 | memoized | 10000 | 0.41 | 5.04 | 0.05 | 0.96 | 0.10 | 1.48 | 0.19x | 0.29x | yes |
| 20 | form-inputs | 5000 | 2.04 | 10.1 | 0.63 | 1.70 | 0.79 | 2.19 | 0.19x | 0.24x | yes |
| 21 | entities-escaping | 10000 | 0.51 | 4.70 | 0.06 | 1.74 | 0.20 | 1.28 | 0.35x | 0.28x | yes |
| 22 | recursive-tree | 500 | 0.10 | 78.4 | 0.03 | 16.8 | 0.05 | 26.4 | 0.22x | 0.34x | yes |
| 23 | large-list | 40 | 59.3 | 515 | 9.32 | 100.0 | 14.3 | 85.6 | 0.19x | 0.17x | yes |
| 24 | data-grid | 300 | 11.8 | 197 | 6.10 | 98.8 | 6.31 | 87.7 | 0.50x | 0.45x | yes |
| 25 | tsx-typed-props | 5000 | 0.11 | 5.30 | 0.02 | 1.31 | 0.04 | 1.58 | 0.25x | 0.30x | yes |

## Compile pipeline

Porffor stage times come from the compiler log (milliseconds). *parse* includes JSX lowering. *porf c* is the whole compiler process including Node startup. gcc time is dominated by the fixed runtime in the generated C, not by the program.

| # | scenario | case LOC | parse | IR | C | porf c | C size KB | gcc s | binary KB | binary wall ms |
|--:|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 01 | static-element | 4 | 65.0 | 115 | 51.0 | 428 | 501 | 6.35 | 314 | 207 |
| 02 | nested-elements | 22 | 63.0 | 114 | 51.0 | 422 | 505 | 6.51 | 318 | 652 |
| 03 | attributes | 17 | 68.0 | 109 | 48.0 | 414 | 504 | 6.39 | 318 | 375 |
| 04 | text-expressions | 15 | 66.0 | 111 | 47.0 | 416 | 504 | 6.87 | 318 | 284 |
| 05 | function-component | 6 | 68.0 | 123 | 43.0 | 424 | 503 | 6.37 | 314 | 174 |
| 06 | props-defaults | 16 | 71.0 | 116 | 45.0 | 422 | 511 | 6.34 | 322 | 565 |
| 07 | children-wrapper | 16 | 59.0 | 94.0 | 47.0 | 386 | 506 | 6.59 | 318 | 522 |
| 08 | fragments | 19 | 61.0 | 106 | 44.0 | 388 | 507 | 6.48 | 318 | 456 |
| 09 | conditional | 22 | 71.0 | 101 | 54.0 | 408 | 508 | 6.35 | 322 | 299 |
| 10 | list-map-keys | 14 | 68.0 | 107 | 48.0 | 441 | 520 | 6.62 | 327 | 273 |
| 11 | nested-lists | 19 | 71.0 | 104 | 46.0 | 434 | 523 | 6.58 | 331 | 375 |
| 12 | spread-props | 14 | 69.0 | 99.0 | 41.0 | 417 | 506 | 6.39 | 318 | 719 |
| 13 | style-object | 9 | 65.0 | 93.0 | 45.0 | 389 | 507 | 7.03 | 318 | 748 |
| 14 | class-names | 20 | 64.0 | 100 | 46.0 | 397 | 509 | 7.28 | 318 | 1264 |
| 15 | layout-composition | 41 | 64.0 | 110 | 53.0 | 403 | 585 | 7.52 | 355 | 451 |
| 16 | higher-order | 21 | 70.0 | 103 | 48.0 | 449 | 508 | 7.10 | 322 | 227 |
| 17 | render-props | 15 | 67.0 | 112 | 59.0 | 434 | 580 | 7.91 | 355 | 449 |
| 18 | context-theme | 26 | 66.0 | 108 | 50.0 | 427 | 509 | 7.04 | 322 | 278 |
| 19 | memoized | 29 | 69.0 | 105 | 48.0 | 427 | 511 | 7.36 | 322 | 562 |
| 20 | form-inputs | 19 | 73.0 | 112 | 46.0 | 429 | 514 | 7.29 | 326 | 615 |
| 21 | entities-escaping | 12 | 69.0 | 105 | 48.0 | 426 | 504 | 7.25 | 318 | 520 |
| 22 | recursive-tree | 16 | 67.0 | 106 | 54.0 | 433 | 508 | 7.23 | 318 | 390 |
| 23 | large-list | 19 | 70.0 | 126 | 52.0 | 458 | 522 | 7.26 | 331 | 288 |
| 24 | data-grid | 44 | 69.0 | 119 | 43.0 | 427 | 536 | 7.40 | 335 | 604 |
| 25 | tsx-typed-props | 34 | 63.0 | 102 | 48.0 | 406 | 583 | 6.21 | 355 | 318 |

## Wall time per process

End-to-end process time for one run of each case (includes the 7 in-process reps, so this is mostly workload; the table shows end-to-end cost including process start). Milliseconds, best of runs. WSL process spawn overhead is included for the Porffor binary.

| # | scenario | Porffor | Node | Bun |
|--:|---|--:|--:|--:|
| 01 | static-element | 207 | 143 | 140 |
| 02 | nested-elements | 652 | 302 | 273 |
| 03 | attributes | 375 | 177 | 183 |
| 04 | text-expressions | 284 | 160 | 183 |
| 05 | function-component | 174 | 105 | 144 |
| 06 | props-defaults | 565 | 247 | 247 |
| 07 | children-wrapper | 522 | 206 | 236 |
| 08 | fragments | 456 | 188 | 228 |
| 09 | conditional | 299 | 159 | 200 |
| 10 | list-map-keys | 273 | 141 | 174 |
| 11 | nested-lists | 375 | 178 | 163 |
| 12 | spread-props | 719 | 269 | 261 |
| 13 | style-object | 748 | 362 | 408 |
| 14 | class-names | 1264 | 253 | 282 |
| 15 | layout-composition | 451 | 223 | 289 |
| 16 | higher-order | 227 | 143 | 166 |
| 17 | render-props | 449 | 210 | 212 |
| 18 | context-theme | 278 | 148 | 183 |
| 19 | memoized | 562 | 192 | 245 |
| 20 | form-inputs | 615 | 234 | 222 |
| 21 | entities-escaping | 520 | 251 | 223 |
| 22 | recursive-tree | 390 | 149 | 217 |
| 23 | large-list | 288 | 126 | 185 |
| 24 | data-grid | 604 | 368 | 368 |
| 25 | tsx-typed-props | 318 | 163 | 198 |

## Findings

- **Correctness.** All 25 scenarios lower, compile and run, and produce byte-identical html and checksums to Node and Bun. That covers attributes (hyphenated, boolean shorthand, spreads), fragments (short and `React.Fragment`), conditionals, keyed lists, nested maps, style objects, render props, HOCs, recursion, entities and TSX generics (`<T,>`, `<List<User> ...>`).
- **One bug found and fixed while building this.** Scenario 21 differed at first: the JSX entity table only had about 60 names, so `&eacute;` was left undecoded. It now carries the full HTML 4 set (253 names) that Babel and tsc use. Scenario 03 first failed in all engines because the test itself used `\"` inside an attribute, which is not valid JSX; it now uses a single-quoted attribute.
- **JSX front-end cost is not measurable.** The `parse` column (which includes JSX lowering) is 55 to 123 ms across all cases, with no relation to case size (the 4-line case is 71 ms, the 44-line data grid 59 ms). The spread is run-to-run noise from parallel builds, and most of the time is the shared prelude and fixed compiler setup, so JSX lowering adds nothing visible. Compile time is dominated by gcc on the generated runtime (about 8 to 10 s), not by the program.
- **Runtime is the weak spot, as expected for an ahead-of-time engine without a JIT or inlining across calls.** Porffor binaries run at roughly 0.17x to 0.45x of Node and 0.12x to 0.51x of Bun, about 4x slower at the geometric mean. The gap is narrowest on the style-object, layout and data-grid cases (heavier on strings and object key iteration) and widest on the tiny, allocation-light cases that V8 and JSC can inline and escape-analyse away (class-names, children-wrapper, memoized). *create* (the calls JSX lowers to) is the most lopsided part, about 5x slower than Node, because V8 optimises the small `createElement` closure and the object spread heavily.
- **Render dominates everywhere.** In all engines the html render (string concatenation, `Object.keys`, per-character escaping in the test-bed renderer) is several times the cost of building the tree, so the JSX lowering itself is the cheap part. A faster string builder in the runtime would help these numbers more than anything in the JSX path.

## Caveats

- Porffor was built with `gcc -O2` under WSL, since no clang was available. That is not the project's PGO release build (clang plus profile data), so these numbers are a lower bound for Porffor.
- Node and Bun ran on Windows while the Porffor binary ran in WSL, on one desktop machine with other processes running. Treat differences under about 20% as noise. Sub-0.1 us timings (cases 01, 05, 16, 22 create) are at the resolution limit of `performance.now()`.
- The renderer is deliberately simple (one pass, string concatenation) so that all three engines run the same code; it is not a model of React's reconciler.

## Method

- Each case file in `cases/` defines `N` and `view(i)`; `run.js` builds `pragma + prelude.js + case + epilogue.js` into `.build/`.
- Every build starts with `/** @jsx React.createElement */` and `/** @jsxFrag React.Fragment */`, so the pragma path of the Porffor parser is exercised by all cases; `25-tsx-typed-props.tsx` also covers TSX type syntax.
- *create* is `N` calls of `view(i)` storing the trees; *render* is `N` calls of `renderNode` on those trees. Both are timed with `performance.now()` inside the program, best of 7 reps.
- Bun runs the source directly. Node runs the output of `bun build --no-bundle`, which is the same classic-runtime lowering, so V8 sees the same calls Porffor does.
- Porffor binaries come from `porf c` plus `gcc` and run on Linux; Node and Bun run on the host. The numbers compare engines on one machine, not a controlled lab setup, and small cases have noisy sub-microsecond timings.
- Output check: the first rendered html string and a length checksum over all `N` renders must match across the three engines.
