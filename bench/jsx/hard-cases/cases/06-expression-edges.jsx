// tricky JS inside {}: brace-like strings and regexes, templates with nested JSX, arrows, comparisons, ASI hazards
const N = 500;

let a = 3, b = 7;
const items = ['x', 'y'];
const cond = i => i % 2 === 0;

const view = i => (
  <div>
    <p>{'}'}</p>
    <p>{"{"}</p>
    <p>{'}{'}{'{}'}</p>
    <p>{`}${'{'}`}</p>
    <p>{`template ${i} with ${`nested ${i + 1} ${[<b key="1">jsx</b>]}`}`}</p>
    <p>{/[}>]/.test('}') ? 'regex-brace' : 'no'}</p>
    <p>{/>}/.source}</p>
    <p>{'a>b'.split('>').join('/>')}</p>
    <p>{a < b ? <i>lt</i> : <b>ge</b>}</p>
    <p>{a < b && b > a ? 'between' : 'outside'}</p>
    <p>{(a) / 2 / 1}</p>
    <p>{a /2/ 1}</p>
    <p>{a++ + ++a - a-- - --a}</p>
    <p>{(1, 2, 3)}</p>
    <p>{void 0}</p>
    <p>{typeof a}</p>
    <p>{a ** 2 ** 2}</p>
    <p>{'x' in { x: 1 } ? 'in' : 'out'}</p>
    <p>{[1, 2, 3].map(n => <i key={n}>{n}</i>)}</p>
    <p>{items.map((s, k) => k ? [', ', s] : s)}</p>
    <p>{(() => { const q = 5; return q * 2; })()}</p>
    <p>{((x) => x)(<u>iife-arg</u>)}</p>
    <p>{cond(i) ? cond(i + 1) ? 'a' : 'b' : cond(i + 2) ? 'c' : 'd'}</p>
    <p>{i ?? 'nullish'}{null ?? 'fallback'}{0 || 'or'}{0 ?? 'zero'}</p>
    <p>{items?.[0]}{items?.at?.(-1)}{undefined?.x}</p>
    <p>{{ k: 'obj-prop' }.k}</p>
    <p>{[...items, ...items].length}</p>
    <p>{String.raw`raw\n${i}`}</p>
    <p>{1_000_000}{0x1f}{0b101}{0o17}{.5}{5.}{1e3}</p>
    <p>{'tab\there'}{'nl\nhere'}{'quote"s'}{"apos's"}</p>
    <p>{/* a comment */ 'after comment'}</p>
    <p title={`attr ${a + b}`} data-obj={{ toString() { return 'custom-toString'; } }} />
    <p>{async () => {}}</p>
    <p>{function () {}}{class {}}</p>
  </div>
);
