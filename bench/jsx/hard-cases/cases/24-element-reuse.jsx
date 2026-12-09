// the same element object in many places (a DAG, not a tree), elements in Maps/closures, elements built once and rendered many times
const N = 200;
config.rounds = 2;

const shared = <b className="shared">S</b>;
const Counter = () => { const [n, setN] = useState(0); return <i onClick={() => setN(n + 1)}>{n}</i>; };
const counter = <Counter />;

const cache = new Map();
const memoEl = k => { if (!cache.has(k)) cache.set(k, <u>{k}</u>); return cache.get(k); };

const bigShared = Array.from({ length: 50 }, (_, k) => <span key={k}>{k}</span>);

const view = i => (
  <div>
    {shared}{shared}{shared}
    <p>{shared}</p>
    <ul>{[shared, shared].map((el, k) => <li key={k}>{el}</li>)}</ul>
    {counter}{counter}{counter}
    {memoEl('a')}{memoEl('b')}{memoEl('a')}
    <div>{bigShared}</div>
    <div>{bigShared}</div>
    {[bigShared, bigShared].map((l, k) => <section key={k}>{l.length}</section>)}
  </div>
);
