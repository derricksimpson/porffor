// a table with a header, computed cells and a summary row
const N = 300;

const columns = ['id', 'name', 'qty', 'price', 'total'];
const rows = [];
for (let r = 0; r < 20; r++) rows.push({ id: r, name: 'row' + r, qty: (r * 7) % 11, price: 5 + (r % 4) });

const Cell = ({ children, align }) => <td style={{ textAlign: align }}>{children}</td>;

const view = i => {
  let sum = 0;
  return (
    <table className="grid">
      <thead>
        <tr>
          {columns.map(c => (
            <th key={c}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const total = (row.qty + (i % 3)) * row.price;
          sum += total;
          return (
            <tr key={row.id}>
              <Cell align="left">{row.id}</Cell>
              <Cell align="left">{row.name}</Cell>
              <Cell align="right">{row.qty + (i % 3)}</Cell>
              <Cell align="right">{row.price}</Cell>
              <Cell align="right">{total}</Cell>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={4}>sum</td>
          <td>{sum}</td>
        </tr>
      </tfoot>
    </table>
  );
};
