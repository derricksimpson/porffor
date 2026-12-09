// recursive JSON viewer: JSON.parse of a document with odd values, Object.entries, typeof dispatch, JSON.stringify for leaves, escaping
const N = 100;

const doc = JSON.parse(`{
  "name": "porffor",
  "version": 1.5e2,
  "tags": ["a", "b\\n\\"quoted\\"", "\\u00e9\\ud83c\\udf89"],
  "nested": { "deep": { "deeper": { "deepest": [1, [2, [3, [4]]]] } }, "empty": {}, "list": [] },
  "nothing": null,
  "flags": [true, false],
  "big": 12345678901234567890,
  "neg": -0.0,
  "__proto__": { "polluted": true },
  "constructor": "not a function",
  "0": "zero", "10": "ten", "2": "two",
  "<script>": "</script>"
}`);

const Leaf = ({ v }) => <code className={v === null ? 'null' : typeof v}>{JSON.stringify(v)}</code>;

const Node = ({ name, value, depth }) => {
  if (value !== null && typeof value === 'object') {
    const entries = Array.isArray(value) ? value.map((v, k) => [k, v]) : Object.entries(value);
    return (
      <details open={depth < 3} data-depth={depth}>
        <summary>{name} {Array.isArray(value) ? '[' + entries.length + ']' : '{' + entries.length + '}'}</summary>
        <ul>{entries.map(([k, v]) => <li key={k}><Node name={k} value={v} depth={depth + 1} /></li>)}</ul>
      </details>
    );
  }
  return <span>{name}: <Leaf v={value} /></span>;
};

const view = i => <Node name="root" value={doc} depth={0} />;
