// useState: stale closures vs functional updates, batched updates, lazy init, handler rounds
const N = 500;
config.rounds = 3;

const Counter = ({ step }) => {
  const [count, setCount] = useState(0);
  const [log] = useState(() => 'init');
  return (
    <div>
      <span>{log}:{count}</span>
      {/* stale: three plain increments from the same closure collapse into one */}
      <button onClick={() => { setCount(count + step); setCount(count + step); setCount(count + step); }}>stale</button>
      {/* functional: three increments all apply */}
      <button onClick={() => { setCount(c => c + step); setCount(c => c + step); setCount(c => c + step); }}>fn</button>
    </div>
  );
};

const Toggle = () => {
  const [on, setOn] = useState(false);
  return <i onClick={() => setOn(!on)}>{on ? 'on' : 'off'}</i>;
};

const view = i => (
  <section>
    <Counter step={1} />
    <Counter step={10} />
    <Toggle />
    <Toggle />
  </section>
);
