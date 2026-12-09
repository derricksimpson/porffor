// JSX in unusual JS positions: default params, object/array literals, class fields and getters, switch, loops, generators, labels, nested templates
const N = 500;

const Frame = ({ icon = <i>default-icon</i>, children = <em>default-children</em>, extra = [<b key="1">e1</b>, <b key="2">e2</b>] }) => (
  <div>{icon}{children}{extra}</div>
);

const cfg = {
  title: <h1>obj title</h1>,
  list: [<li key="a">a</li>, <li key="b">b</li>],
  nested: { deep: { er: <span>deeper</span> } },
  get computed() { return <u>getter</u>; },
  ['comp' + 'uted']: <s>computed key</s>,
  method() { return <q>method</q>; },
};

class Widget {
  static label = <b>static field</b>;
  field = <i>instance field</i>;
  get view() { return <div>{this.field}{Widget.label}</div>; }
  #priv = <u>private field</u>;
  priv() { return this.#priv; }
}

const pick = k => {
  switch (k) {
    case 0: return <i>zero</i>;
    case 1: { const x = <b>one</b>; return x; }
    default: return <u>many</u>;
  }
};

function* gen() {
  yield <i key="g1">g1</i>;
  const x = yield <i key="g2">g2</i>;
  yield <i key="g3">{String(x)}</i>;
}

const loop = n => {
  const out = [];
  outer: for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (c > r) continue outer;
      out.push(<td key={r + '-' + c}>{r}{c}</td>);
    }
  }
  return out;
};

const view = i => (
  <main>
    <Frame />
    <Frame icon={null}>custom</Frame>
    <Frame icon={<s>given</s>} extra={undefined} />
    {cfg.title}{cfg.list}{cfg.nested.deep.er}{cfg.computed}{cfg.method()}
    {new Widget().view}{new Widget().priv()}
    {pick(0)}{pick(1)}{pick(i % 3 + 2)}
    {[...gen()]}
    <table><tbody><tr>{loop(4)}</tr></tbody></table>
    {i % 2 ? <p>odd</p> : i % 3 ? <p>even-not-3</p> : <p>even-3</p>}
    {[1, 2, 3].reduce((acc, n) => <div key={n}>{acc}{n}</div>, <hr />)}
    {`template ${(<span>a</span>).type} ${[<i key="k">x</i>].length}`}
  </main>
);
