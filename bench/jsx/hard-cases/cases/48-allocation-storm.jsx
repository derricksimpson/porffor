// allocation pressure: thousands of short-lived elements, objects, closures and strings per view, repeated; checks memory reuse and GC safety in the native runtime
const N = 150;

const Cell = ({ v }) => <td data-v={v}>{v}</td>;

const view = i => {
  const rows = [];
  for (let r = 0; r < 40; r++) {
    const cells = [];
    for (let c = 0; c < 25; c++) cells.push(<Cell key={c} v={r * c + i} />);
    rows.push(<tr key={r} className={'row-' + r}>{cells}</tr>);
  }
  const junk = Array.from({ length: 500 }, (_, k) => ({ k, s: 'junk-' + k + '-' + i, f: () => k + i }));
  return <table data-junk={junk.reduce((a, j) => a + j.f() + j.s.length, 0)}><tbody>{rows}</tbody></table>;
};
