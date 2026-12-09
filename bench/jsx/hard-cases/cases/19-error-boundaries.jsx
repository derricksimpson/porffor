// exceptions through components: boundaries, nested boundaries, non-Error throws, rethrow from fallback, context unwinding, state after errors
const N = 200;
config.rounds = 2;

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(e) {
    return { error: e };
  }
  componentDidCatch(e) { trace('caught-' + this.props.name); }
  render() {
    if (this.state.error !== null) {
      const e = this.state.error;
      const text = e instanceof Error ? 'Error:' + e.message : typeof e + ':' + String(e);
      if (this.props.rethrow) throw new Error('app: from-fallback-' + this.props.name);
      return <p className="fallback">{this.props.name}/{text}</p>;
    }
    return this.props.children;
  }
}

const Bomb = ({ what }) => {
  trace('bomb-' + what);
  if (what === 'error') throw new Error('app: boom');
  if (what === 'string') throw 'just a string';
  if (what === 'number') throw 42;
  if (what === 'null') throw null;
  if (what === 'object') throw { code: 7 };
  if (what === 'type') throw new TypeError('app: typed');
  return <b>safe-{what}</b>;
};

const ThemeCtx = createContext('base');
const ReadTheme = () => <i>{useContext(ThemeCtx)}</i>;

const Clicky = () => {
  const [armed, setArmed] = useState(false);
  if (armed) throw new Error('app: after-click');
  return <button onClick={() => setArmed(true)}>arm</button>;
};

const view = i => (
  <div>
    <Boundary name="e"><Bomb what="error" /></Boundary>
    <Boundary name="s"><Bomb what="string" /></Boundary>
    <Boundary name="n"><Bomb what="number" /></Boundary>
    <Boundary name="null"><Bomb what="null" /></Boundary>
    <Boundary name="o"><Bomb what="object" /></Boundary>
    <Boundary name="t"><Bomb what="type" /></Boundary>
    <Boundary name="ok"><Bomb what="fine" /></Boundary>
    <Boundary name="outer">
      <p>before</p>
      <Boundary name="inner" rethrow><Bomb what="error" /></Boundary>
      <p>after</p>
    </Boundary>
    <ThemeCtx.Provider value="outside"><ReadTheme /></ThemeCtx.Provider>
    <Boundary name="ctx">
      <ThemeCtx.Provider value="leaked?"><Bomb what="error" /></ThemeCtx.Provider>
    </Boundary>
    <ReadTheme />
    <Boundary name="click"><Clicky /></Boundary>
    <Boundary name="deep"><div><ul><li><Boundary name="deeper"><Bomb what="error" /></Boundary></li></ul></div></Boundary>
  </div>
);
