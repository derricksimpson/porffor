# JSX and TSX support

**Date/Time:** 2026-12-08 20:33 (UTC-05:00)

## Summary

Added JSX support to Porffor's own parser, for `.jsx` and `.tsx` files (or any file with `--jsx`). JSX is lowered to factory calls while parsing, so TypeScript annotations stay on the AST and `typedInput` optimization still applies. No external transform or intermediate file is involved.

## Change

- `compiler/parser/index.js`: new `jsx` parser option (plus `jsxFactory` / `jsxFragment`). A hand-written scanner handles tags, attributes, text, entities and comments; only `{expressions}` go back through the JS parser. Lowers to classic-runtime calls: `React.createElement(tag, props, ...children)`, fragments to `React.Fragment`. Lowercase tags become strings, `a:b` names become string keys, attribute spreads and child spreads are kept, React whitespace rules are applied to text, HTML entities are decoded. In tsx mode `<T,>(x) => x` and `<T extends U>(x) => x` stay generic arrows, `<Foo<string> />` type arguments are parsed and dropped. `/** @jsx h */` and `/** @jsxFrag F */` pragmas are honored.
- `compiler/parse.js`: entry files ending `.tsx` / `.jsx` (and `.mts` / `.cts`, previously not treated as TS) get `ts` / `jsx`; `--jsx`, `--jsx-factory=h` and `--jsx-fragment=F` prefs are passed through.
- `compiler/modules.js`: `.jsx` added to resolved extensions; per-module `jsx` for linked builds; the esm sniffing parse is tsx-aware.

Verified in WSL (Ubuntu, gcc): parser checks for elements, attributes, spreads, fragments, entities, whitespace, nested and conditional JSX, generic arrows in tsx and error cases; `porf c` to gcc binaries for a `.tsx` entry, a multi-module `.tsx` + `.jsx` + `.ts` program with pragmas and fragments, and `--jsx` on a `.js` file all print the expected output. The selfhost compile (`porf c --compress-data runtime/index.js`) still succeeds with the new parser code. The native selfhost build (clang and libuv) was not run.

## Decisions

- Lowered at parse time instead of keeping `JSXElement` nodes, so no later pass (module linking, TS lowering, codegen) needs to know about JSX.
- Classic runtime only for now. The automatic runtime (`react/jsx-runtime`) needs import injection and is a later step.
- `.js` files are not parsed as JSX unless `--jsx` is passed, matching tsc and Babel defaults.
- Module resolution is POSIX-only (existing behavior), so multi-module tests ran in WSL rather than on Windows paths.
