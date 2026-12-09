// deep trees: a recursive component 300 levels deep and 600 nested host elements built by a loop (native stack depth)
const N = 10;

const Down = ({ n }) => (n === 0 ? <b>bottom</b> : <div className={'d' + (n % 10)}><Down n={n - 1} /></div>);

const nest = depth => {
  let el = <i>core</i>;
  for (let d = 0; d < depth; d++) el = <span key={d}>{el}</span>;
  return el;
};

const nestArrays = depth => {
  let v = 'leaf';
  for (let d = 0; d < depth; d++) v = [v];
  return v;
};

const view = i => (
  <section>
    <Down n={300} />
    {nest(600)}
    {nestArrays(500)}
  </section>
);
