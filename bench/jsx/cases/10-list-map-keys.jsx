// array.map producing keyed <li> children
const N = 2000;

const items = ['apple', 'banana', 'cherry', 'date', 'elderberry', 'fig', 'grape', 'honeydew'];

const view = i => (
  <ul>
    {items.map((name, j) => (
      <li key={name} className={(i + j) % 2 === 0 ? 'even' : 'odd'}>
        {j + 1}. {name}
      </li>
    ))}
  </ul>
);
