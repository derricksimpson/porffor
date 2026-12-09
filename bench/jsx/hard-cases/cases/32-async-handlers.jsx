// async and generator functions as props and children producers; handlers are fired, their promises ignored
const N = 100;
config.rounds = 2;

const sleep = () => new Promise(r => r(1));

const App = () => {
  const [state, setState] = useState('idle');
  const load = async () => {
    setState('loading');
    await sleep();
    setState('done');
  };
  async function* stream() { yield 1; yield 2; }
  function* labels() { yield 'x'; yield 'y'; }
  return (
    <div>
      <button onClick={load}>load</button>
      <button onClick={async e => { await null; trace('late'); }}>late</button>
      <button onClick={async function () { return 1; }}>fn</button>
      <button onClick={() => stream()}>stream</button>
      <i>{state}</i>
      {[...labels()].map(l => <b key={l}>{l}</b>)}
      {typeof load}{typeof stream}
    </div>
  );
};

const view = i => <App />;
