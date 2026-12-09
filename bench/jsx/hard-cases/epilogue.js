// driver appended after each hard case. a case defines `view(i)` and `N`, and
// can set `config.rounds` (how many fire-the-handlers-then-render-again rounds
// the functional pass runs).
//
// output is line based so the runner can compare engines exactly:
//   HTML <round> <html>     escaped to printable ascii, one line per round
//   CTRACE <...>            trace() calls made while building the tree (view)
//   RTRACE <...>            trace() calls made while rendering (all rounds)
//   ERROR <...>             an exception escaped the functional pass
//   RESULT n create render checksum

const HEX = '0123456789abcdef';
const encode = s => {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 32 && c < 127 && c !== 92) out += s[i];
    else out += '\\u' + HEX[(c >> 12) & 15] + HEX[(c >> 8) & 15] + HEX[(c >> 4) & 15] + HEX[c & 15];
  }
  return out;
};

const describeError = e => {
  if (e !== null && typeof e === 'object' && typeof e.message === 'string') {
    return e.name + (e.message.startsWith('app:') ? ' ' + e.message : '');
  }
  return 'thrown ' + typeof e + ' ' + String(e);
};

// ---- functional pass: build, render, fire events, render again
let failed = false;
try {
  tracing = true;
  const tree = view(0);
  console.log('CTRACE ' + encode(traceLog.join('>')));
  traceLog.length = 0;

  store = {};
  events = [];
  console.log('HTML 0 ' + encode(renderRoot(tree)));
  for (let round = 1; round <= config.rounds; round++) {
    const fired = events;
    events = [];
    for (let k = 0; k < fired.length; k++) fired[k].fn({ type: fired[k].name, target: { value: 'v' + k } });
    console.log('HTML ' + round + ' ' + encode(renderRoot(tree)));
  }
  events = null;
  console.log('RTRACE ' + encode(traceLog.join('>')));
} catch (e) {
  failed = true;
  events = null;
  console.log('ERROR ' + encode(describeError(e)));
}
tracing = false;

// ---- timing pass (skipped when the functional pass threw)
const iterations = N;
const reps = 5;
let bestCreate = 0;
let bestRender = 0;
let checksum = 0;

if (!failed) {
  bestCreate = 1e12;
  bestRender = 1e12;
  for (let r = 0; r < reps; r++) {
    const trees = [];

    const t0 = performance.now();
    for (let i = 0; i < iterations; i++) trees.push(view(i));
    const t1 = performance.now();

    let sum = 0;
    for (let i = 0; i < iterations; i++) {
      store = {};
      const html = renderRoot(trees[i]);
      sum = (sum + html.length) % 1000003;
    }
    const t2 = performance.now();

    checksum = sum;
    if (t1 - t0 < bestCreate) bestCreate = t1 - t0;
    if (t2 - t1 < bestRender) bestRender = t2 - t1;
  }
}

console.log('RESULT ' + iterations + ' ' + bestCreate + ' ' + bestRender + ' ' + checksum);
