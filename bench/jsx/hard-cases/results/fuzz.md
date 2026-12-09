# JSX differential fuzz report

Generated 2026-12-09T02:55:19.476Z by `node bench/jsx/hard-cases/fuzz.js --seed=1 --count=5000 --mutate=0.4`. Random JSX (about 60% valid by construction, the rest with one random character edit) is lowered by Porffor's parser and by Bun, and the resulting element trees are compared.

| outcome | count |
|---|--:|
| attr-newline | 3 |
| both-reject | 1169 |
| bun-accepts-only | 2 |
| bun-picky | 97 |
| different-tree | 1 |
| porffor-accepts-only | 16 |
| same | 3666 |
| skipped | 8 |
| strict-text | 38 |

## Different element trees (1)

- `<>{x}[i] it's &#65;\n&#x1F6a00;</>` (mutated)
  - Porffor: `{"type":"FRAG","props":null,"kids":["X","[i] it's A &#x1F6a00;"]}`
  - Bun: `{"type":"FRAG","props":null,"kids":["X","[i] it's A 󶨀"]}`

## Stray `>` or `}` in text (Porffor rejects like Babel and tsc, Bun accepts) (38)

- `<>}{y}</>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:13)`
- `<>"'s'}</>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:17)`
- `<>{0.5} \n}1</>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (4:0)`
- `<div>>'s'}</div>` (mutated)
  - Porffor: `Unexpected token '>'. Did you mean '{'>'}' or '&gt;'? (3:16)`
- `<p data-x>/**/}</p>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:25)`
- `<ul children>/**/}{x}{null}</ul>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:28)`
- `<ul aria-label="*/  it's">}</ul>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:37)`
- `<>{}bj1.q}1\n\n[i]{false}// a \n</>` (mutated)
  - Porffor: `Unexpected token '}'. Did you mean '{'}'}' or '&rbrace;'? (3:20)`

## Porffor accepts, Bun rejects (16)

- `<>{x}{[, 2]}{}</>` (mutated)
  - Bun: `undefined`
- `<>&#65';\n  it's\n...</>` (mutated)
  - Bun: `Invalid JSX entity escape: #65'`
- `<Comp>&nbsp; \n &#65";{true}</Comp>` (mutated)
  - Bun: `Invalid JSX entity escape: #65"`
- `<>{y}&#x1#600;\n  (call) &copy;\n\na.b</>` (mutated)
  - Bun: `Invalid JSX entity escape: #x1#600`
- `<li ref='\n &#65;'>it's \n &#x1F600=;</li>` (mutated)
  - Bun: `Invalid JSX entity escape: #x1F600=`
- `<my-el>é\n$\n\n[i]\n...  &am&; &lt; \n */ \n x </my-el>` (mutated)
  - Bun: `bun crashed`
- `<li {...({ k: x })}\n  ref="a.b &#x1F6{0;"\n  ref={"str"}/>` (mutated)
  - Bun: `Invalid JSX entity escape: #x1F6{0`
- `<span children="&#x1&600;  a"  ref>  */  /* {0.5}{x}</span>` (mutated)
  - Bun: `Invalid JSX entity escape: #x1&600`

## Bun accepts, Porffor rejects (2)

- `<p class{obj1.q} aria-label="&lt;  //" ref></p>` (mutated)
  - Porffor: `Unexpected token 'obj1' (3:20)`
- `<p data-x={true} {...obj1}><svg:rect class {undefined}  aria-label='&copy;'><div ref="a.b x=1  é"></div>\n\n&nbsp;\n日本 \n </svg:rect>\n\n[i]</p>` (mutated)
  - Porffor: `Unexpected token 'undefined' (3:55)`
