// function-as-children and render-prop callbacks
const N = 10000;

const Each = ({ items, children }) => <ul>{items.map(children)}</ul>;

const Mouse = ({ x, y, render }) => <div>{render(x, y)}</div>;

const items = [1, 2, 3, 4];

const view = i => (
  <section>
    <Each items={items}>{(n, j) => <li key={j}>{n * i}</li>}</Each>
    <Mouse x={i} y={i + 1} render={(x, y) => <span>{x},{y}</span>} />
  </section>
);
