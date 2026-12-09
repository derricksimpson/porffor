// @expect-html <div><pre>b:bold</pre><pre>i:x0</pre><pre>s:</pre></div>
// a JSX element directly as an attribute value (valid JSX, Babel and tsc accept it, Bun does not)
const N = 100;

const Show = ({ el }) => <pre>{el.type}:{el.props.children}</pre>;

const view = i => (
  <div>
    <Show el=<b>bold</b> />
    <Show el=<i className="c">x{i}</i> />
    <Show el=<s /> />
  </div>
);
