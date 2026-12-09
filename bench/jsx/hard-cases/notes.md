## Findings

Writing these cases and the differential fuzzer turned up the following. The first three are bugs in Porffor's JSX parser and were fixed as part of this work; the rest are runtime issues outside JSX that the cases expose, plus places where JSX compilers legitimately disagree.

**Fixed in `compiler/parser/index.js`**

- `<ui.Box>` was lowered to the string tag `'ui.Box'` when the first segment was lowercase. The object of a member expression is always a reference (`ui.Box`), only a bare lowercase name is an intrinsic tag. Case `01-tag-names`.
- `.tsx` generic arrows with a default, `<T = string,>(x?: T) => ...` (and `<const T,>`), were parsed as an element and failed with "expected a JSX identifier". Cases `42-tsx-ambiguity` and the fuzz-found variants.
- `<a / >` and a newline between `/` and `>` of a self-closing tag was rejected; the two are separate tokens, so whitespace between them is valid. Found by the fuzzer.

**Still open (runtime, not JSX)**

- `JSON.stringify` writes integer-like keys in insertion order, while `Object.keys` (correctly) puts them first. Case `12-prop-key-order`.
- `String.prototype.toUpperCase` / `toLowerCase` only map ASCII on Latin-1 strings and do not handle special casing: `é` stays `é`, `ß` does not become `SS`, `ǅ`, `ﬁ`, `ΑΣ` (final sigma) and `İ` are wrong. Case `45-unicode-case-mapping`.

**Where JSX compilers disagree (Porffor follows Babel or tsc, Bun/esbuild differs)**

- Tabs inside a line of JSX text: Babel turns them into spaces, tsc and esbuild keep them. Porffor follows Babel. Case `22-whitespace-tabs`.
- Newlines inside attribute strings: tsc keeps them, Babel replaces a newline plus following whitespace with one space, and esbuild/Bun keeps them for plain ASCII values but collapses them as soon as the value contains an entity or non-ASCII text. Porffor keeps them like tsc. Case `55-attribute-newlines`.
- A stray `>` or `}` in text is a syntax error in Babel and tsc (and in Porffor); Bun accepts it. A JSX element as an attribute value (`a=<b />`) is valid JSX and works in Porffor; Bun rejects it (case `43-element-as-attribute` is checked against a hand-written expectation). Malformed entities (`&#;`, `&#xZZ;`) stay literal text in Babel and Porffor; Bun rejects them (case `44-entity-garbage`). Out-of-range numeric entities decode to garbage in Bun, Babel throws and Porffor keeps them literal.

**Scale**

- Generated C grows by roughly 1 KB per literal JSX element, and gcc time is super-linear in the size of one function: 300 table rows (about 1500 elements, case `52-huge-static-markup`) is fine, but 1500 rows (about 7500 elements, 6.7 MB of C) took about 5 minutes in `gcc -O1`. The cost is in gcc, not in the Porffor parser (see the `porf c s` column).
- Everything else that was meant to hurt compiled and ran identically to Node and Bun: 400 nested literal elements, 150 nested expression containers, 300 levels of component recursion, 20000 siblings (including a 20000-argument spread call), 5000 props via spread, 800 KB text nodes with 25000 entities, 1 MB strings, Proxy props, class components with `super`, error boundaries with non-Error throws, context unwinding after exceptions, hooks with effects that re-render to a fixpoint, and 12000 random JSX snippets in the differential fuzzer.
