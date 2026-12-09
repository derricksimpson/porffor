// map inside map: a table built from rows of cells
const N = 1000;

const rows = [0, 1, 2, 3, 4, 5];
const cols = [0, 1, 2, 3, 4, 5, 6, 7];

const view = i => (
  <table>
    <tbody>
      {rows.map(r => (
        <tr key={r}>
          {cols.map(c => (
            <td key={c}>{(r * cols.length + c + i) % 100}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
