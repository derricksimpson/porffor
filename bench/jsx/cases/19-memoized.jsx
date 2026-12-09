// a memo() wrapper that caches the element for repeated props
const N = 10000;

const memo = Component => {
  const cache = {};
  return props => {
    const key = '' + props.id;
    if (cache[key] === undefined) cache[key] = <Component {...props} />;
    return cache[key];
  };
};

const Row = ({ id }) => (
  <tr>
    <td>{id}</td>
    <td>{id * 2}</td>
  </tr>
);
const MemoRow = memo(Row);

const view = i => (
  <table>
    <tbody>
      <MemoRow id={i % 8} />
      <MemoRow id={(i + 3) % 8} />
      <MemoRow id={(i + 5) % 8} />
    </tbody>
  </table>
);
