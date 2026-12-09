// own-property semantics through spread: integer-like key order, symbols, non-enumerables, inherited props, getters, deleted/readded keys
const N = 300;

const Show = props => <pre>{Object.keys(props).join(',')}|{JSON.stringify(props)}</pre>;

const sym = Symbol('s');
const proto = { inherited: 'no' };
const child = Object.create(proto);
child.own = 'yes';

const hidden = { visible: 1 };
Object.defineProperty(hidden, 'secret', { value: 2, enumerable: false });
Object.defineProperty(hidden, 'late', { get() { return 'getter-value'; }, enumerable: true });

const churn = { a: 1, b: 2, c: 3 };
delete churn.a;
churn.a = 4;

const frozen = Object.freeze({ f: 1, g: 2 });

const view = i => (
  <div>
    <Show {...{ b: 1, 2: 'two', a: 2, 1: 'one', 10: 'ten', '01': 'str' }} />
    <Show {...{ [sym]: 'symbol', plain: 1 }} />
    <Show {...child} />
    <Show {...hidden} />
    <Show {...churn} />
    <Show {...frozen} extra="x" />
    <Show {...[7, 8, 9]} />
    <Show {...'abc'} />
    <Show {...new Map([[1, 2]])} />
    <Show {...{ get g() { return i; } }} />
    <Show {...{ a: 1, ...{ a: 2, b: 3 }, b: 4 }} />
    <Show {...Object.fromEntries([['z', 1], ['y', 2], ['0', 3]])} />
    <Show {...Object.assign({}, { q: 1 }, null, { r: 2 })} />
    <Show {...{ __proto__: { viaProto: 1 }, own: 1 }} />
    <Show {...{ ['__proto__']: 'computed-own' }} />
  </div>
);
