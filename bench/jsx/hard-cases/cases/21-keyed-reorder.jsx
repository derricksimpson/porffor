// keyed state: state follows the key when the list is reordered, grows or shrinks; odd keys
const N = 100;
config.rounds = 4;

const Item = ({ id }) => {
  const [hits, setHits] = useState(0);
  return <li onClick={() => { setHits(hits + 1); }}>{id}:{hits}</li>;
};

const List = () => {
  const [order, setOrder] = useState(['a', 'b', 'c', 'd']);
  return (
    <div>
      <button onClick={() => setOrder(o => [...o].reverse())}>reverse</button>
      <button onClick={() => setOrder(o => [...o.slice(1), 'n' + o.length])}>rotate</button>
      <button onClick={() => setOrder(o => o.slice(0, -1))}>pop</button>
      <ul>{order.map(id => <Item key={id} id={id} />)}</ul>
    </div>
  );
};

const Odd = () => (
  <ul>
    {[0, '0', 1, '1', '', ' ', 'a/b', 'a:b', 'k0', true, null].map((k, n) => <Item key={k} id={'odd' + n} />)}
  </ul>
);

const view = i => <div><List /><Odd /></div>;
