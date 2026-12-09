// React.Children style helpers written in userland: map/count/toArray with flattening, cloneElement, inspecting child.type, render props
const N = 200;

const toArray = children => {
  const out = [];
  const walk = c => {
    if (c === null || c === undefined || typeof c === 'boolean') return;
    if (Array.isArray(c)) { for (let i = 0; i < c.length; i++) walk(c[i]); return; }
    out.push(c);
  };
  walk(children);
  return out;
};

const cloneElement = (el, extra, ...kids) => {
  const props = { ...el.props, ...extra };
  if (kids.length === 1) props.children = kids[0];
  else if (kids.length > 1) props.children = kids;
  return { type: el.type, props };
};

const Tab = ({ title, children }) => <section data-title={title}>{children}</section>;
const Spacer = () => <hr />;

const Tabs = ({ children, active }) => {
  const kids = toArray(children).filter(c => c.type === Tab);
  return (
    <div>
      <nav>{kids.map((k, n) => <a key={n} className={n === active ? 'on' : 'off'}>{k.props.title}</a>)}</nav>
      {kids.map((k, n) => cloneElement(k, { key: n, 'data-index': n, hidden: n !== active }))}
      <footer>{toArray(children).length} children, {kids.length} tabs</footer>
    </div>
  );
};

const List = ({ children, wrap = c => <li>{c}</li> }) => <ul>{toArray(children).map((c, n) => <React.Fragment key={n}>{wrap(c, n)}</React.Fragment>)}</ul>;

const Mouse = ({ render }) => render({ x: 1, y: 2 });

const view = i => (
  <div>
    <Tabs active={i % 2}>
      <Tab title="one">first</Tab>
      {false}
      <Spacer />
      {[<Tab key="a" title="two">second</Tab>, [<Tab key="b" title="three">third</Tab>]]}
      {null}
      text is not a tab
    </Tabs>
    <List>
      {['a', 'b']}
      {[['c'], [['d']]]}
      <b>e</b>
      {0}
    </List>
    <List wrap={(c, n) => <li data-n={n}>{c}!</li>}>{[1, 2, 3]}</List>
    <Mouse render={({ x, y }) => <p>{x},{y}</p>} />
    {cloneElement(<p className="old" id="keep">orig</p>, { className: 'new' }, 'replaced ', <b>kids</b>)}
  </div>
);
