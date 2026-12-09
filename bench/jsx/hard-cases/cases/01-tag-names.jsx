// tag name forms: member chains, this.X, lowercase identifiers (intrinsic!), _/$ names, unicode names, hyphens, namespaces
const N = 500;

const Box = ({ children }) => <div className="box">{children}</div>;
const Deep = { a: { b: { c: { Leaf: ({ n }) => <b>leaf-{n}</b> } } } };
const ui = { Box, Card: ({ title, children }) => <article><h2>{title}</h2>{children}</article> };
const _Private = () => <u>private</u>;
const $Money = ({ v }) => <s>${v}</s>;
const Ünï = () => <em>unicode name</em>;
const Ωmega = () => <var>omega</var>;
const 日本語 = () => <q>cjk name</q>;

// a lowercase identifier is an intrinsic element, even when a binding of that name exists
const widget = () => <p>never called</p>;

class Shelf {
  Item = ({ label }) => <li>{label}</li>;
  render() {
    return (
      <ul>
        <this.Item label="one" />
        <this.Item label="two" />
      </ul>
    );
  }
}

const obj = {
  Row: ({ children }) => <tr>{children}</tr>,
  make() {
    return <this.Row><td>from method</td></this.Row>;
  },
};

const view = i => (
  <ui.Box>
    <ui.Card title={'card ' + i}>
      <Deep.a.b.c.Leaf n={i} />
    </ui.Card>
    <_Private />
    <$Money v={i} />
    <Ünï />
    <Ωmega />
    <日本語 />
    <widget id="intrinsic" />
    <foo-bar baz-qux="1" />
    <svg:rect x="1" xlink:href="#a" />
    
    {new Shelf().render()}
    <table><tbody>{obj.make()}</tbody></table>
  </ui.Box>
);
