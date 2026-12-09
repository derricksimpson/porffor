// attribute values that are not plain strings: arrays, objects, custom toString/valueOf/Symbol.toPrimitive, boxed primitives, class instances, dates
const N = 200;

class Point { constructor(x, y) { this.x = x; this.y = y; } toString() { return `(${this.x},${this.y})`; } }
class Quiet {}

const prim = { [Symbol.toPrimitive](hint) { return 'prim:' + hint; } };
const valueOnly = { valueOf() { return 42; } };
const both = { valueOf() { return 'value'; }, toString() { return 'string'; } };

const view = i => (
  <div
    a1={[1, 2, 3]}
    a2={[]}
    a3={[null, undefined, 'x']}
    a4={[[1, 2], [3]]}
    o1={{}}
    o2={{ toString() { return 'custom'; } }}
    o3={new Point(1, 2)}
    o4={new Quiet()}
    o5={prim}
    o6={valueOnly}
    o7={both}
    b1={new String('boxed')}
    b2={new Number(7)}
    b3={new Boolean(false)}
    n1={10n}
    n2={-0}
    n3={0.1 + 0.2}
    t1={true}
    d1={new Date(0).getTime()}
    d2={new Date(86400000).toISOString()}
    e1={new Error('app: as value')}
    f1={function named() {}}
    r1={/re+gex/gi}
    m1={new Map([[1, 2]])}
    s1={new Set([1])}
    j1={JSON.stringify({ a: [1, { b: 2 }], c: 'x"y' })}
    j2={JSON.stringify([1, 'two', null, undefined, () => 1])}
    u1={String(undefined) + String(null)}
    sym={Symbol.iterator.description}
  >
    {[i, 'x', 2n]}
  </div>
);
