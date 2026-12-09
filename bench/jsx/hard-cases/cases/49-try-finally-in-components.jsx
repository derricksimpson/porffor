// control flow inside components and attribute expressions: try/catch/finally ordering, early returns, return-in-finally, loops with break/continue, labeled blocks
const N = 200;

const A = ({ mode }) => {
  trace('A-enter-' + mode);
  try {
    trace('A-try');
    if (mode === 'throw') throw new Error('app: thrown');
    if (mode === 'return') return <i>early-return</i>;
    return <b>normal</b>;
  } catch (e) {
    trace('A-catch');
    return <u>caught:{e.message}</u>;
  } finally {
    trace('A-finally-' + mode);
  }
};

const B = () => {
  try { return <i>from-try</i>; } finally { trace('B-finally'); }
};

const C = () => {
  for (const x of [1, 2, 3]) {
    try {
      if (x === 2) continue;
      trace('C-body-' + x);
      if (x === 3) return <s>C-returned-{x}</s>;
    } finally {
      trace('C-finally-' + x);
    }
  }
  return <s>never</s>;
};

const D = () => {
  outer: {
    trace('D-in-block');
    if (trace('D-check') === undefined) break outer;
    return <i>unreachable</i>;
  }
  return <i>after-label</i>;
};

const view = i => (
  <div>
    <A mode="plain" />
    <A mode="throw" />
    <A mode="return" />
    <B />
    <C />
    <D />
    <p>{(() => { try { throw new Error('app: iife'); } catch (e) { return e.message; } finally { trace('iife-finally'); } })()}</p>
    <p>{(() => { try { return 'try'; } finally { trace('f1'); } })()}</p>
    <p>{(() => { for (let k = 0; ; k++) { if (k > 3) return 'k=' + k; } })()}</p>
  </div>
);
