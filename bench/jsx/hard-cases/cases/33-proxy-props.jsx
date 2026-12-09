// props that are Proxies and exotic objects: spread must call ownKeys, getOwnPropertyDescriptor and get in the right order, once each
const N = 50;

const logged = target => new Proxy(target, {
  ownKeys(t) { trace('ownKeys'); return Reflect.ownKeys(t); },
  getOwnPropertyDescriptor(t, k) { trace('gopd:' + String(k)); return Reflect.getOwnPropertyDescriptor(t, k); },
  get(t, k, r) { trace('get:' + String(k)); return Reflect.get(t, k, r); },
  has(t, k) { trace('has:' + String(k)); return Reflect.has(t, k); },
});

const Show = props => <pre>{Object.keys(props).map(k => k + '=' + props[k]).join(';')}</pre>;

const defaults = new Proxy({}, { get: (t, k) => (typeof k === 'string' ? 'dyn-' + k : undefined), has: () => true });

const view = i => (
  <div>
    <Show {...logged({ a: 1, b: 2 })} c="3" />
    <Show {...new Proxy({ x: 1 }, {})} />
    <Show {...new Proxy([1, 2], {})} />
    <Show {...defaults} z="own" />
    <Show a={defaults.anything} b={defaults.else} />
  </div>
);
