// non-array children: Set, Map, generators, custom iterators, iterator helpers, strings, array-likes
const N = 300;
config.rounds = 0; // iterators are single use, so only render once

const set = new Set(['s1', 's2', 's1']);
const map = new Map([['k1', 'v1'], ['k2', 'v2']]);

function* range(n) { for (let k = 0; k < n; k++) yield <i key={k}>{k}</i>; }

const custom = {
  from: 1,
  to: 3,
  [Symbol.iterator]() {
    let c = this.from; const to = this.to;
    return { next: () => c <= to ? { value: <b key={c}>{c++}</b>, done: false } : { value: undefined, done: true } };
  },
};

const view = i => (
  <div>
    <p>{set}</p>
    <p>{map.values()}</p>
    <p>{map.keys()}</p>
    <p>{[...map].map(([k, v]) => <i key={k}>{k}={v}</i>)}</p>
    <p>{range(3)}</p>
    <p>{custom}</p>
    <p>{new Set([<u key="a">a</u>, <u key="b">b</u>])}</p>
    <p>{Array.from({ length: 3 }, (_, k) => <s key={k}>{k * i}</s>)}</p>
    <p>{Array.from(new Set([3, 1, 3, 2]).values()).sort()}</p>
    <p>{Object.entries({ x: 1, y: 2 }).map(([k, v]) => <li key={k}>{k}:{v}</li>)}</p>
    <p>{Object.values({ x: <b>vx</b>, y: <i>vy</i> })}</p>
    <p>{[..."héllo"].map((c, k) => <span key={k}>{c}</span>)}</p>
    <p>{new Set()}</p>
    <p>{new Map().values()}</p>
    <p>{[range(2), range(2)]}</p>
    <p>{[set, [map.keys(), 'x']]}</p>
  </div>
);
