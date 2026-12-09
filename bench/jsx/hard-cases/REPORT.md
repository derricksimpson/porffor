# JSX hard cases report

Generated 2026-12-09T02:59:49.296Z by `node bench/jsx/hard-cases/run.js`. Correctness comes first here: each case is a program that is meant to break a JSX implementation, and Porffor's native output is compared line by line against Node (running Bun's JSX lowering) and Bun.

## Environment

| | |
|---|---|
| Native build | `porf c` then gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0 -O1 |
| Oracles | Node v24.19.0 on Bun's lowering, Bun 1.3.12 |
| OS | Windows_NT 10.0.26200 (gcc/binaries in WSL Ubuntu) |

## Summary

- Hard cases: **55**. pass **51**, mismatch **2**, known **2**
- Invalid-JSX cases cleanly rejected by Porffor: **28/28**

## Cases

| # | case | what it attacks | Porffor | create us/iter | render us/iter | Node render us/iter | porf c s | gcc s |
|--:|---|---|:-:|--:|--:|--:|--:|--:|
| 01 | tag-names | tag name forms: member chains, this.X, lowercase identifiers (intrinsic!), _/$ names, unic | pass | 3.87 | 13.5 | 4.10 | 0.59 | 5.82 |
| 02 | whitespace-rules | JSX whitespace: multi-line text, blank lines, tabs, trailing/leading space, {' '}, nbsp, a | pass | 2.53 | 17.5 | 4.75 | 0.59 | 5.36 |
| 03 | entities | entity decoding: named, decimal, hex, astral, double-encoded, unknown, bare ampersands, ca | pass | 0.95 | 12.5 | 5.63 | 0.60 | 5.37 |
| 04 | comments-and-empties | comments everywhere, empty expressions, empty fragments, nested empties | pass | 1.29 | 11.4 | 2.89 | 0.64 | 5.69 |
| 05 | attribute-edges | attribute edge cases: weird string contents, prototype-ish names, duplicates, spread order | pass | 7.15 | 46.5 | 13.6 | 0.61 | 5.59 |
| 06 | expression-edges | tricky JS inside {}: brace-like strings and regexes, templates with nested JSX, arrows, co | pass | 5.40 | 31.0 | 9.40 | 0.69 | 8.59 |
| 07 | jsx-everywhere | JSX in unusual JS positions: default params, object/array literals, class fields and gette | pass | 5.61 | 34.3 | 10.3 | 0.62 | 6.55 |
| 08 | falsy-and-children | what renders and what does not: falsy values, nested arrays, holes, sparse arrays, bigint, | pass | 5.20 | 40.1 | 8.63 | 0.63 | 7.08 |
| 09 | evaluation-order | evaluation order and single evaluation: attributes, spreads (getters!), children, nested c | pass | 0.84 | 6.11 | 3.77 | 0.64 | 5.90 |
| 10 | number-formatting | number to string in text, attributes and styles: exponents, precision, negative zero, base | pass | 20.2 | 89.4 | 18.6 | 0.64 | 5.95 |
| 11 | unicode-text | unicode: emoji, ZWJ sequences, combining marks, RTL, line separators, lone surrogates, lat | pass | 4.57 | 19.3 | 11.7 | 1.04 | 14.3 |
| 12 | prop-key-order | own-property semantics through spread: integer-like key order, symbols, non-enumerables, i | **MISMATCH** | 4.63 | 37.1 | 13.7 | 0.60 | 7.27 |
| 13 | iterables-as-children | non-array children: Set, Map, generators, custom iterators, iterator helpers, strings, arr | pass | 6.05 | 33.7 | 14.0 | 0.62 | 7.49 |
| 14 | hooks-state | useState: stale closures vs functional updates, batched updates, lazy init, handler rounds | pass | 0.66 | 9.35 | 4.18 | 0.60 | 6.73 |
| 15 | hooks-reducer-memo-ref | useReducer with action objects, useMemo dependency tracking, useCallback identity, useRef  | pass | 0.22 | 18.2 | 7.52 | 0.63 | 6.86 |
| 16 | effects-order | effects: ordering, cleanups, dependency arrays, setState inside effects (re-render loops), | pass | 0.35 | 47.4 | 26.3 | 0.61 | 6.68 |
| 17 | context-nesting | context: defaults, nested providers shadowing, siblings, consumers vs hooks, providers ins | pass | 2.68 | 23.9 | 6.86 | 0.56 | 6.91 |
| 18 | class-components | class components: state, setState (object and functional), lifecycle order, defaultProps,  | pass | 0.53 | 24.7 | 11.2 | 0.66 | 7.28 |
| 19 | error-boundaries | exceptions through components: boundaries, nested boundaries, non-Error throws, rethrow fr | pass | 0.00 | 0.00 | 0.00 | 0.64 | 6.77 |
| 20 | memo-forwardref | memo with and without custom comparison, forwardRef, memo(forwardRef), skipped renders see | pass | 0.06 | 14.1 | 9.18 | 0.65 | 6.56 |
| 21 | keyed-reorder | keyed state: state follows the key when the list is reordered, grows or shrinks; odd keys | pass | 0.15 | 28.5 | 22.3 | 0.66 | 6.82 |
| 22 | whitespace-tabs | tabs inside JSX text lines | known difference | 0.25 | 1.91 | 1.19 | 0.56 | 6.91 |
| 23 | children-utils-and-clone | React.Children style helpers written in userland: map/count/toArray with flattening, clone | pass | 1.52 | 27.0 | 12.7 | 0.53 | 7.28 |
| 24 | element-reuse | the same element object in many places (a DAG, not a tree), elements in Maps/closures, ele | pass | 1.29 | 60.6 | 17.4 | 0.65 | 6.91 |
| 25 | dynamic-tags | dynamic element types: computed tag names, components picked from tables, objects and call | pass | 1.68 | 15.2 | 66.6 | 0.66 | 6.73 |
| 26 | weird-prop-values | attribute values that are not plain strings: arrays, objects, custom toString/valueOf/Symb | pass | 7.17 | 20.5 | 9.14 | 0.78 | 9.47 |
| 27 | fragments-and-keys | fragments: short and long forms, keyed fragments, nested, empty, aliased, fragments as onl | pass | 4.47 | 17.4 | 5.10 | 0.70 | 6.66 |
| 28 | deep-recursion | deep trees: a recursive component 300 levels deep and 600 nested host elements built by a  | pass | 80.3 | 2091 | 191 | 0.59 | 6.23 |
| 29 | wide-tree | very wide: 20000 siblings as an array child, a spread call with 20000 arguments, and a 500 | pass | 1419 | 24858 | 6362 | 0.61 | 6.04 |
| 30 | huge-strings | big string handling: 1 MB text node, 300 KB attribute, repeated escaping, string building  | pass | 3319 | 45705 | 90477 | 0.61 | 5.78 |
| 31 | closures-in-loops | closure capture around JSX: let vs var in loops, handlers created in map, stale props, sha | pass | 0.15 | 13.5 | 7.85 | 0.64 | 5.88 |
| 32 | async-handlers | async and generator functions as props and children producers; handlers are fired, their p | pass | 0.08 | 5.71 | 6.14 | 0.67 | 6.09 |
| 33 | proxy-props | props that are Proxies and exotic objects: spread must call ownKeys, getOwnPropertyDescrip | pass | 4.64 | 6.86 | 2.36 | 0.66 | 6.01 |
| 34 | markdown-renderer | a markdown to JSX renderer: regex heavy inline parsing (named groups, lazy quantifiers, gl | pass | 8.90 | 44.8 | 17.0 | 0.63 | 8.09 |
| 35 | json-tree-view | recursive JSON viewer: JSON.parse of a document with odd values, Object.entries, typeof di | pass | 0.18 | 120 | 46.5 | 0.64 | 6.33 |
| 36 | todo-app | a complete little app: reducer state, derived lists, filters, edit mode, nested components | pass | 0.09 | 27.5 | 20.5 | 0.57 | 5.91 |
| 37 | data-grid-pipeline | data grid: sort (stable, multi-key, comparator edge cases), filter, group, paginate, aggre | pass | 167 | 113 | 42.9 | 0.60 | 6.60 |
| 38 | style-and-class-helpers | style objects and class helpers: camelCase to kebab, vendor prefixes, custom properties, n | pass | 5.27 | 26.2 | 14.4 | 0.65 | 7.77 |
| 39 | uncaught-throw | an exception escapes a deeply nested component during the first render: it must unwind cle | pass | 0.00 | 0.00 | 0.00 | 0.56 | 5.48 |
| 40 | raw-html-and-text-tokens | text that looks like code: JS punctuation, comments, quotes, backslashes and template synt | pass | 1.58 | 22.0 | 11.4 | 0.56 | 5.66 |
| 41 | tsx-hard | tsx torture: generics with constraints/defaults, nested type args with >>, satisfies/as/no | pass | 2.34 | 13.6 | 6.44 | 0.55 | 6.54 |
| 42 | tsx-ambiguity | tsx ambiguities: `<` as comparison vs generic call vs JSX, arrow generics vs elements, `>> | pass | 2.19 | 9.53 | 5.06 | 0.55 | 5.53 |
| 43 | element-as-attribute | a JSX element directly as an attribute value (valid JSX, Babel and tsc accept it, Bun does | pass | 0.48 | 3.79 | - | 0.54 | 5.25 |
| 44 | entity-garbage | malformed and unknown entities stay literal text (Babel and tsc); esbuild/Bun reject them | pass | 0.28 | 2.96 | - | 0.50 | 5.32 |
| 45 | unicode-case-mapping | string case mapping and normalization on non-ASCII text that ends up in JSX | **MISMATCH** | 5.79 | 6.77 | 4.74 | 0.86 | 12.5 |
| 46 | function-forms | components written in every function form: hoisted declarations, arguments, name/length, r | pass | 1.46 | 31.2 | 14.8 | 0.54 | 6.55 |
| 47 | reserved-word-tags | intrinsic tags whose names are JS keywords or look like identifiers with special meaning,  | pass | 1.49 | 12.7 | 6.92 | 0.55 | 5.66 |
| 48 | allocation-storm | allocation pressure: thousands of short-lived elements, objects, closures and strings per  | pass | 490 | 1474 | 306 | 0.58 | 5.68 |
| 49 | try-finally-in-components | control flow inside components and attribute expressions: try/catch/finally ordering, earl | pass | 0.81 | 7.64 | 28.7 | 0.57 | 5.61 |
| 50 | shadowed-factory | the lowered calls refer to `React` lexically: a parameter, a local or a block-scoped bindi | pass | 0.79 | 5.43 | 3.91 | 0.53 | 6.02 |
| 51 | custom-factory | custom factory through a member path: `this` must still be R when called, argument evaluat | pass | 0.60 | 2.16 | 1.01 | 0.55 | 5.79 |
| 52 | huge-static-markup | generated by gen.js: 300 literal table rows (about 1500 elements) in one JSX expression | pass | 246 | 1573 | 511 | 0.95 | 26.8 |
| 53 | deep-static-nesting | generated by gen.js: 400 literal nesting levels and 150 levels of element-in-expression-co | pass | 60.7 | 1548 | 112 | 0.73 | 13.0 |
| 54 | long-literal-text | generated by gen.js: a 808 KB literal text node with 25000 entities and a 220 KB attribute | pass | 2.85 | 28485 | 15624 | 0.76 | 5.58 |
| 55 | attribute-newlines | attribute string values that span lines | known difference | 0.53 | 2.46 | 2.22 | 0.56 | 5.46 |

## Failures

### 12-prop-key-order (mismatch)

_own-property semantics through spread: integer-like key order, symbols, non-enumerables, inherited props, getters, deleted/readded keys_

Difference from the oracle in `HTML 0`:

- Porffor: `<pre>1,2,10,b,a,01\|{"b":1,"2":"two","a":2,"1":"one","10":"ten","01":"str"}`
- Oracle:  `<pre>1,2,10,b,a,01\|{"1":"one","2":"two","10":"ten","b":1,"a":2,"01":"str"}`

- Porffor: `<pre>0,z,y\|{"z":1,"y":2,"0":3}`
- Oracle:  `<pre>0,z,y\|{"0":3,"z":1,"y":2}`

### 45-unicode-case-mapping (mismatch)

_string case mapping and normalization on non-ASCII text that ends up in JSX_

Difference from the oracle in `HTML 0`:

- Porffor: `<p>H\u00e9LLO W\u00f6RLD \u00f1 0`
- Oracle:  `<p>H\u00c9LLO W\u00d6RLD \u00d1 0`

- Porffor: `<p>\u00c9cole \u00c0\u00c9\u00ce\u00d5\u00dc`
- Oracle:  `<p>\u00e9cole \u00e0\u00e9\u00ee\u00f5\u00fc`

- Porffor: `<p>\u01c5 \u00df \ufb01`
- Oracle:  `<p>\u01c6 SS FI`

- Porffor: `<p>1 \u0391\u03a3 \u0391\u03a3 \u03a3`
- Oracle:  `<p>2 \u03b1\u03c2 \u03b1\u03c2 \u03c3`

- Porffor: `<p>\u65e5\u672c\u8a9e \u00ff \u00b5`
- Oracle:  `<p>\u65e5\u672c\u8a9e \u0178 \u039c`

## Known differences between JSX compilers

### 22-whitespace-tabs

tabs inside a text line: Babel turns them into spaces, esbuild/Bun and tsc keep them (Porffor follows Babel)

Difference from the oracle in `HTML 0`:

- Porffor: `<p>tabbed text here`
- Oracle:  `<p>tabbed\u0009text\u0009here`

- Porffor: `<p>a b`
- Oracle:  `<p>a\u0009b`

- Porffor: `<p> lead and trail `
- Oracle:  `<p>\u0009lead and trail\u0009`

### 55-attribute-newlines

newlines inside attribute strings: tsc keeps them (Porffor does too), Babel replaces a newline plus following whitespace with one space, esbuild/Bun collapses them only when the value contains an entity or non-ASCII text

Difference from the oracle in `HTML 0`:

- Porffor: `<div title="first line\u000a      second &amp; line" data-x="\u00fcn\u00ef\u000anext" data-y="plain ascii  \u0...`
- Oracle:  `<div title="first line second &amp; line" data-x="\u00fcn\u00ef next" data-y="plain ascii  \u000a  both">`

## Invalid JSX

Each file in `bad/` is not valid JSX/TSX. A good implementation rejects it with a clean syntax error. *internal-error* means the compiler failed but not with a SyntaxError (a crash or a bug in the parser); *accepted* means invalid input was compiled.

| file | Porffor | Bun | Porffor message |
|---|:-:|:-:|---|
| 01-mismatched-close.jsx | rejected | rejected | `SyntaxError: Expected corresponding JSX closing tag for <b> (1:18)` |
| 02-wrong-close-name.jsx | rejected | rejected | `SyntaxError: Expected corresponding JSX closing tag for <div> (1:21)` |
| 03-unclosed-element.jsx | rejected | rejected | `SyntaxError: Expected corresponding JSX closing tag for <p> (1:25)` |
| 04-unclosed-self.jsx | rejected | rejected | `SyntaxError: Unterminated JSX contents (1:10)` |
| 05-adjacent-roots.jsx | rejected | rejected | `SyntaxError: Unexpected token '>' (1:19)` |
| 06-unterminated-string-attr.jsx | rejected | rejected | `SyntaxError: Unterminated string constant (1:19)` |
| 07-unclosed-expression.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected a JSX identifier (1:19)` |
| 08-raw-gt-in-text.jsx | rejected | accepted | `SyntaxError: Unexpected token '>'. Did you mean '{'>'}' or '&gt;'? (1:15)` |
| 09-raw-brace-in-text.jsx | rejected | accepted | `SyntaxError: Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (1:15)` |
| 10-unquoted-attr.jsx | rejected | rejected | `SyntaxError: JSX value should be either an expression or a quoted JSX text (1:18)` |
| 11-bad-spread.jsx | rejected | rejected | `SyntaxError: Unexpected token '.' (1:14)` |
| 13-empty-name.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected a JSX identifier (1:11)` |
| 14-fragment-mismatch.jsx | rejected | rejected | `SyntaxError: Expected corresponding JSX closing tag for <> (1:14)` |
| 15-element-closed-by-fragment.jsx | rejected | rejected | `SyntaxError: Expected corresponding JSX closing tag for <div> (1:17)` |
| 16-empty-attr-expression.jsx | rejected | rejected | `SyntaxError: JSX attributes must only be assigned a non-empty expression (1:16)` |
| 17-namespace-member-mix.jsx | rejected | accepted | `SyntaxError: Unexpected token, expected a JSX identifier (1:14)` |
| 18-double-namespace.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected a JSX identifier (1:14)` |
| 19-attr-after-slash.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected ">" (1:15)` |
| 20-lone-lt.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected a JSX identifier (1:11)` |
| 21-tsx-angle-cast.tsx | rejected | rejected | `SyntaxError: Unterminated JSX contents (1:10)` |
| 22-tsx-arrow-generic-no-comma.tsx | rejected | rejected | `SyntaxError: Unexpected token '>'. Did you mean '{'>'}' or '&gt;'? (1:21)` |
| 23-text-after-root.jsx | rejected | rejected | `SyntaxError: Unexpected token 'b' (1:15)` |
| 24-comment-unterminated.jsx | rejected | rejected | `SyntaxError: Unterminated comment (1:13)` |
| 25-entity-attr-unterminated.jsx | rejected | rejected | `SyntaxError: Unterminated string constant (1:15)` |
| 26-jsx-in-js-file.js | rejected | accepted | `SyntaxError: Unexpected token '<' (1:10)` |
| 27-number-tag.jsx | rejected | rejected | `SyntaxError: Unexpected token, expected a JSX identifier (1:11)` |
| 28-spread-child-no-expr.jsx | rejected | accepted | `SyntaxError: Unexpected token '}' (1:17)` |
| 29-duplicate-expression-attr-value.jsx | rejected | rejected | `SyntaxError: Unexpected token '2' (1:19)` |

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

## Method

- Each file in `cases/` defines `N` and `view(i)` (and sometimes `config.rounds`); `run.js` builds `pragma + prelude.js + case + epilogue.js`. The prelude is a small server renderer with real hooks, context, class components, error boundaries, memo and an event simulation (handlers named `onX` are collected, fired and the tree is rendered again).
- The comparison covers the rendered html of every round (escaped to ascii, so surrogates and control characters are visible), the trace of calls made while building and rendering (evaluation order), whether an exception escaped, and a length checksum over `N` renders.
- Node runs `bun build --no-bundle` output, Bun runs the source; if those two disagree the case is marked *no-oracle* rather than blamed on Porffor.
- Timings are a by-product (best of 5 in-process reps, one process run) and not the point of this suite; see `bench/jsx/REPORT.md` for the performance bed.
