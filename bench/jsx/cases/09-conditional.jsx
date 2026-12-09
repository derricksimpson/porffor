// &&, ternary and early-return conditional rendering, with falsy children
const N = 10000;

const Status = ({ ok }) => (ok ? <b>ok</b> : <i>failed</i>);

const Notice = ({ count }) => {
  if (count === 0) return null;
  return <p className="notice">{count} new</p>;
};

const view = i => (
  <div>
    {i % 2 === 0 && <span>even</span>}
    {i % 3 === 0 && <span>three</span>}
    {i % 5 === 0 ? <em>five</em> : false}
    <Status ok={i % 7 !== 0} />
    <Notice count={i % 4} />
    {0}
    {null}
    {undefined}
  </div>
);
