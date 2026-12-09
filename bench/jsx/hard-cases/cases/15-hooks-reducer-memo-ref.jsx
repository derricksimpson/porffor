// useReducer with action objects, useMemo dependency tracking, useCallback identity, useRef persistence, useId
const N = 300;
config.rounds = 3;

const reducer = (s, a) => {
  switch (a.type) {
    case 'inc': return { ...s, n: s.n + (a.by ?? 1) };
    case 'push': return { ...s, items: [...s.items, a.item] };
    case 'reset': return { n: 0, items: [] };
    default: throw new Error('app: bad action ' + a.type);
  }
};

let memoRuns = 0;
const Panel = ({ seed }) => {
  const [s, dispatch] = useReducer(reducer, { n: seed, items: [] });
  const ref = useRef(0);
  ref.current += 1;
  const prevCb = useRef(null);

  const doubled = useMemo(() => { memoRuns++; return s.n * 2; }, [s.n]);
  const fixed = useMemo(() => { memoRuns++; return 'fixed'; }, []);
  const noDeps = useMemo(() => { memoRuns++; return 'always'; });
  const cb = useCallback(() => dispatch({ type: 'inc' }), []);
  const sameCb = prevCb.current === cb;
  prevCb.current = cb;
  const id = useId();

  return (
    <div id={id}>
      <b>{s.n}</b> <i>{doubled}</i> <u>{fixed}{noDeps}</u> renders={ref.current} sameCb={String(sameCb)} memoRuns={memoRuns}
      <ul>{s.items.map((x, k) => <li key={k}>{x}</li>)}</ul>
      <button onClick={cb}>inc</button>
      <button onClick={() => dispatch({ type: 'inc', by: 5 })}>inc5</button>
      <button onClick={() => dispatch({ type: 'push', item: 'item' + s.n })}>push</button>
      <button onClick={() => dispatch({ type: 'inc', by: 0 })}>noop</button>
    </div>
  );
};

const view = i => (
  <section>
    <Panel seed={1} />
    <Panel seed={100} />
  </section>
);
