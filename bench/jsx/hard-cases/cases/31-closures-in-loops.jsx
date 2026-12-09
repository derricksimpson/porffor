// closure capture around JSX: let vs var in loops, handlers created in map, stale props, shared mutable counters, factories
const N = 100;
config.rounds = 2;

const Log = ({ entries }) => <ol>{entries.map((e, k) => <li key={k}>{e}</li>)}</ol>;

const Buttons = () => {
  const [log, setLog] = useState([]);
  const handlers = [];
  for (var v = 0; v < 3; v++) handlers.push(() => setLog(l => [...l, 'var-' + v]));
  for (let l = 0; l < 3; l++) handlers.push(() => setLog(cur => [...cur, 'let-' + l]));
  let shared = 0;
  const bump = () => { shared += 1; return shared; };
  return (
    <div>
      {handlers.map((h, k) => <button key={k} onClick={h}>{k}</button>)}
      {[1, 2, 3].map(n => <button key={'m' + n} onClick={() => setLog(cur => [...cur, 'map-' + n + '/' + bump()])}>m{n}</button>)}
      <Log entries={log} />
    </div>
  );
};

const makeCounter = start => {
  let n = start;
  return { next: () => ++n, peek: () => n };
};

const Stale = () => {
  const [n, setN] = useState(0);
  const c = useMemo(() => makeCounter(100), []);
  return (
    <p onClick={() => { setN(n + 1); c.next(); }}>
      n={n} c={c.peek()} <button onClick={() => setN(n + 100)}>stale-add</button>
    </p>
  );
};

const view = i => <div><Buttons /><Stale /></div>;
