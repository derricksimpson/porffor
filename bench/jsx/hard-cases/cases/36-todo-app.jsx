// a complete little app: reducer state, derived lists, filters, edit mode, nested components, context, many handlers fired over several rounds
const N = 50;
config.rounds = 4;

const FilterCtx = createContext('all');

const initial = {
  nextId: 4,
  filter: 'all',
  todos: [
    { id: 1, text: 'write <tests> & more', done: true },
    { id: 2, text: 'compile everything', done: false },
    { id: 3, text: 'ship it 🚀', done: false },
  ],
};

const reducer = (s, a) => {
  switch (a.type) {
    case 'toggle': return { ...s, todos: s.todos.map(t => (t.id === a.id ? { ...t, done: !t.done } : t)) };
    case 'add': return { ...s, nextId: s.nextId + 1, todos: [...s.todos, { id: s.nextId, text: a.text, done: false }] };
    case 'remove': return { ...s, todos: s.todos.filter(t => t.id !== a.id) };
    case 'filter': return { ...s, filter: a.filter };
    case 'clear': return { ...s, todos: s.todos.filter(t => !t.done) };
    default: return s;
  }
};

const Todo = ({ todo, dispatch }) => {
  const [editing, setEditing] = useState(false);
  return (
    <li className={[todo.done ? 'done' : 'open', editing ? 'editing' : ''].filter(Boolean).join(' ')} data-id={todo.id}>
      {editing ? <input value={todo.text} onInput={() => setEditing(false)} /> : <label onDoubleClick={() => setEditing(true)}>{todo.text}</label>}
      <input type="checkbox" checked={todo.done} onChange={() => dispatch({ type: 'toggle', id: todo.id })} />
      <button onClick={() => dispatch({ type: 'remove', id: todo.id })}>x</button>
    </li>
  );
};

const Filters = ({ dispatch }) => {
  const current = useContext(FilterCtx);
  return (
    <nav>
      {['all', 'open', 'done'].map(f => (
        <a key={f} className={f === current ? 'sel' : undefined} onClick={() => dispatch({ type: 'filter', filter: f })}>{f}</a>
      ))}
    </nav>
  );
};

const App = () => {
  const [state, dispatch] = useReducer(reducer, initial);
  const visible = useMemo(() => state.todos.filter(t => state.filter === 'all' || (state.filter === 'done') === t.done), [state.todos, state.filter]);
  const left = state.todos.filter(t => !t.done).length;
  return (
    <FilterCtx.Provider value={state.filter}>
      <h1>todos ({left} left)</h1>
      <Filters dispatch={dispatch} />
      <ul>{visible.map(t => <Todo key={t.id} todo={t} dispatch={dispatch} />)}</ul>
      {visible.length === 0 && <p className="empty">nothing here</p>}
      <button onClick={() => dispatch({ type: 'add', text: 'new item #' + state.nextId })}>add</button>
      <button onClick={() => dispatch({ type: 'clear' })}>clear done</button>
    </FilterCtx.Provider>
  );
};

const view = i => <App />;
