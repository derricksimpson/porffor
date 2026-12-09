// one flat list of 500 items, the largest single child array
const N = 40;

const ids = [];
for (let i = 0; i < 500; i++) ids.push(i);

const Item = ({ id, base }) => (
  <li key={id} className={id % 2 ? 'odd' : 'even'}>
    item {id + base}
  </li>
);

const view = i => (
  <ul>
    {ids.map(id => (
      <Item id={id} base={i} />
    ))}
  </ul>
);
