// context: defaults, nested providers shadowing, siblings, consumers vs hooks, providers inside lists, object values
const N = 300;

const Theme = createContext('light');
const User = createContext({ name: 'anon' });
const Depth = createContext(0);

const Label = ({ text }) => <i className={useContext(Theme)}>{text}</i>;
const Who = () => <User.Consumer>{u => <b>{u.name}</b>}</User.Consumer>;

const Nest = ({ n }) => {
  const d = useContext(Depth);
  if (n === 0) return <u>depth={d}</u>;
  return <Depth.Provider value={d + 1}><Nest n={n - 1} /></Depth.Provider>;
};

const view = i => (
  <div>
    <Label text="default" />
    <Theme.Provider value="dark">
      <Label text="dark" />
      <Theme.Provider value="solarized">
        <Label text="solarized" />
        <User.Provider value={{ name: 'grace' + i }}><Who /></User.Provider>
      </Theme.Provider>
      <Label text="dark-again" />
      <Who />
    </Theme.Provider>
    <Label text="default-again" />
    <Nest n={5} />
    <ul>
      {['a', 'b', 'c'].map((t, k) => (
        <Theme.Provider key={t} value={t + k}><li><Label text={t} /></li></Theme.Provider>
      ))}
    </ul>
    <Theme.Provider value={undefined}><Label text="undefined-value" /></Theme.Provider>
    <Theme.Provider value={null}><Label text="null-value" /></Theme.Provider>
    <Theme.Provider><Label text="no-value-attr" /></Theme.Provider>
  </div>
);
