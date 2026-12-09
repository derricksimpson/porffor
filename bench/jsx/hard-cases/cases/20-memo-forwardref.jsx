// memo with and without custom comparison, forwardRef, memo(forwardRef), skipped renders seen through trace
const N = 200;
config.rounds = 3;

const Row = memo(({ label, onPick }) => { trace('row-' + label); return <li onClick={onPick}>{label}</li>; });
const Always = memo(({ v }) => { trace('always-' + v); return <i>{v}</i>; }, () => true);
const Never = memo(({ v }) => { trace('never-' + v); return <b>{v}</b>; }, () => false);

const Input = forwardRef(({ name }, ref) => {
  trace('input-' + name + '-ref:' + (ref === null ? 'null' : typeof ref));
  return <input name={name} data-has-ref={String(ref !== null)} />;
});
const MemoInput = memo(forwardRef(({ name }, ref) => <input name={'memo-' + name} data-ref={typeof ref} />));

const App = () => {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState('none');
  return (
    <div>
      <button onClick={() => setN(n + 1)}>tick {n}</button>
      <em>{picked}</em>
      <ul>
        <Row label="stable" onPick={() => setPicked('stable')} />
        <Row label="same-fn" />
        <Row label={'changes-' + n} />
      </ul>
      <Always v={n} />
      <Never v={n} />
      <Input name="plain" />
      <Input name="with-ref" ref={{ current: null }} />
      <MemoInput name="m" ref={() => {}} />
      <MemoInput name="m2" />
    </div>
  );
};

const view = i => <App />;
