// the lowered calls refer to `React` lexically: a parameter, a local or a block-scoped binding named React shadows the real one
const N = 100;

const fake = { createElement: (type, props, ...kids) => ({ type: 'fake-' + type, props: { ...props, children: kids.length === 1 ? kids[0] : kids } }), Fragment };

const withParam = React => <p>param</p>;
const withLocal = () => { const React = fake; return <p>local</p>; };
const withBlock = () => {
  let out;
  { const React = fake; out = <b>block</b>; }
  return [out, <b>outside</b>];
};
function withDestructure({ React }) { return <i>destructured</i>; }
const catcher = (() => { try { throw fake; } catch (React) { return <u>catch-param</u>; } })();
class K { static React = fake; render() { return <s>field-not-shadowing</s>; } }
const loop = [fake].map(React => <q>map-param</q>);

const view = i => (
  <div>
    {withParam(fake)}
    {withLocal()}
    {withBlock()}
    {withDestructure({ React: fake })}
    {catcher}
    {new K().render()}
    {loop}
    <p>real</p>
  </div>
);
