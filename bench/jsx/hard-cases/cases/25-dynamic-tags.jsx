// dynamic element types: computed tag names, components picked from tables, objects and calls, invalid types caught by a boundary
const N = 200;

class Guard extends Component {
  state = { msg: null };
  static getDerivedStateFromError(e) { return { msg: e.message }; }
  render() { return this.state.msg ? <i className="guard">{this.state.msg}</i> : this.props.children; }
}

const A = () => <b>A</b>;
const B = () => <i>B</i>;
const table = { a: A, b: B, section: 'section', 'x-y': 'x-y' };
const pick = k => table[k];
const levels = ['h1', 'h2', 'h3'];

const Heading = ({ level, children }) => {
  const Tag = levels[level - 1] ?? 'h6';
  return <Tag>{children}</Tag>;
};

const make = tag => ({ children }) => <div data-made={typeof tag}>{children}</div>;

const view = i => {
  const Tag = i % 2 ? 'ul' : 'ol';
  const Dyn = pick(i % 2 ? 'a' : 'b');
  const Missing = pick('nope');
  const NotAType = 42;
  const Wrapper = make('w');
  const Str = 'article';
  return (
    <div>
      <Tag><li>item</li></Tag>
      <Dyn />
      <Heading level={1}>one</Heading>
      <Heading level={3}>three</Heading>
      <Heading level={9}>nine</Heading>
      <Wrapper>wrapped</Wrapper>
      <Str>string tag</Str>
      {['a', 'b', 'section', 'x-y'].map(k => { const C = pick(k); return <C key={k}>{k}</C>; })}
      <Guard><Missing /></Guard>
      <Guard><NotAType /></Guard>
      <Guard>{null}<A /></Guard>
    </div>
  );
};
