// embedded expressions in text: arithmetic, template strings, calls, mixed children
const N = 10000;

const double = x => x * 2;
const label = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const view = i => (
  <div>
    Count: {i} doubled: {double(i)}{' '}
    <span>{label(i % 5, 'item')}</span>
    {' / '}
    <b>{i % 2 === 0 ? 'even' : 'odd'}</b>
    {i > 100 ? ' (big)' : null}
  </div>
);
