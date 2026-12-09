// effects: ordering, cleanups, dependency arrays, setState inside effects (re-render loops), runaway guard
const N = 200;
config.rounds = 2;

const Child = ({ name }) => {
  trace('render-' + name);
  useEffect(() => { trace('effect-' + name); return () => trace('cleanup-' + name); });
  return <i>{name}</i>;
};

const Settler = () => {
  const [n, setN] = useState(0);
  trace('settler-render-' + n);
  useEffect(() => { if (n < 3) setN(n + 1); trace('settler-effect-' + n); }, [n]);
  return <b>{n}</b>;
};

const Runaway = () => {
  const [n, setN] = useState(0);
  useEffect(() => { setN(n + 1); });
  return <u>{n}</u>;
};

const OnceOnly = () => {
  const [t, setT] = useState(0);
  useEffect(() => { trace('once'); }, []);
  useEffect(() => { trace('on-t-' + t); }, [t]);
  return <s onClick={() => setT(t + 1)}>{t}</s>;
};

const view = i => (
  <div>
    <Child name="a" />
    <Child name="b" />
    <Settler />
    <OnceOnly />
    <Runaway />
  </div>
);
