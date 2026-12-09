// components written in every function form: hoisted declarations, arguments, name/length, rest/default params, bind/call, this in strict mode, named expressions, destructuring
const N = 200;

const Names = () => (
  <ul>
    <li>{Hoisted.name}:{Hoisted.length}</li>
    <li>{Arrow.name}:{Arrow.length}</li>
    <li>{Anon.name === '' ? 'empty' : Anon.name}:{Anon.length}</li>
    <li>{NamedExpr.name}</li>
    <li>{Destructured.length}:{WithDefaults.length}:{WithRest.length}</li>
  </ul>
);

function Hoisted({ a }, ignored) { return <i>hoisted {a}</i>; }
const Arrow = props => <i>arrow {props.a}</i>;
const Anon = (function (props, second, third) { return <i>anon</i>; });
const NamedExpr = function Inner({ n }) { return n > 0 ? <u>{n}{Inner({ n: n - 1 })}</u> : <u>0</u>; };

function Args() { return <i>args={arguments.length}:{typeof arguments[0]}:{JSON.stringify(arguments[0])}</i>; }
function Strict() { return <i>this={String(this)}</i>; }

const Destructured = ({ a: { b: [first, , third = 'dflt'] = [], ...restObj } = {}, ['comp' + 'uted']: comp = 'none', c: renamed = 'ren' }) => (
  <p>{first}|{third}|{JSON.stringify(restObj)}|{comp}|{renamed}</p>
);
const WithDefaults = (props = { a: 'from-default' }, extra = props.a + '!') => <p>{props.a}{extra}</p>;
const WithRest = ({ a, ...rest }, ...more) => <p>{a}|{Object.keys(rest).join()}|{more.length}</p>;

const Bound = Hoisted.bind(null, { a: 'bound-first' });
const Partial = function (preset, props) { return <b>{preset}-{props.x}</b>; }.bind(null, 'preset');

const viaCall = props => Hoisted.call({ ignored: true }, props, 'extra');
const viaApply = props => Hoisted.apply(null, [props, 'extra']);

const view = i => (
  <div>
    <Names />
    <Hoisted a={i} />
    <Arrow a={i} />
    <Anon />
    <NamedExpr n={2} />
    <Args x={1} y={[2]} />
    <Strict />
    <Destructured a={{ b: [1, 2], z: 9, w: 8 }} computed="C" />
    <Destructured />
    <WithDefaults />
    <WithDefaults a="given" />
    <WithRest a="A" b="B" c="C" />
    <Bound a="ignored" />
    <Partial x="px" />
    {viaCall({ a: 'call' })}
    {viaApply({ a: 'apply' })}
  </div>
);
