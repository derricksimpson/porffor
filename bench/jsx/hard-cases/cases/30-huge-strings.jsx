// big string handling: 1 MB text node, 300 KB attribute, repeated escaping, string building in a loop, join of many pieces
const N = 5;

const chunk = 'lorem <ipsum> & "dolor" sit amet, consectetur ünïcödé adipiscing 🎉 elit. ';
const bigText = chunk.repeat(14000);
const bigAttr = 'a&b"c<d '.repeat(40000);

let built = '';
for (let k = 0; k < 20000; k++) built += k % 7 === 0 ? '<' + k + '>' : k + ',';

const view = i => (
  <article title={bigAttr} data-len={bigText.length}>
    <p>{bigText}</p>
    <p>{built}</p>
    <p>{Array.from({ length: 20000 }, (_, k) => 'w' + k).join(' ')}</p>
    <p>{'x'.repeat(100000) + i}</p>
    <p>{'é'.repeat(100000)}</p>
    <p>{'日'.repeat(50000)}</p>
    <p>{('é' + '日').repeat(20000)}</p>
  </article>
);
