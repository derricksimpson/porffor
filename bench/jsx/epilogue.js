
// workload driver, appended after the case. a case defines `view(i)` and
// optionally `N` (iterations per rep). create = build the element trees (what
// the lowered JSX calls do), render = turn those trees into an html string.

const iterations = N;
const reps = 7;

let bestCreate = 1e12;
let bestRender = 1e12;
let checksum = 0;
let firstHtml = '';

for (let r = 0; r < reps; r++) {
  const trees = [];

  const t0 = performance.now();
  for (let i = 0; i < iterations; i++) trees.push(view(i));
  const t1 = performance.now();

  let sum = 0;
  for (let i = 0; i < iterations; i++) {
    const html = renderNode(trees[i]);
    sum = (sum + html.length) % 1000003;
    if (r === 0 && i === 0) firstHtml = html;
  }
  const t2 = performance.now();

  checksum = sum;
  if (t1 - t0 < bestCreate) bestCreate = t1 - t0;
  if (t2 - t1 < bestRender) bestRender = t2 - t1;
}

console.log('HTML ' + firstHtml);
console.log('RESULT ' + iterations + ' ' + bestCreate + ' ' + bestRender + ' ' + checksum);
