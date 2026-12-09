// a classNames() helper over conditional entries, used on many elements
const N = 10000;

const cx = (...parts) => {
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p) continue;
    out += out ? ' ' + p : p;
  }
  return out;
};

const view = i => (
  <ul className={cx('list', i % 2 && 'odd', i % 3 === 0 && 'tri')}>
    <li className={cx('item', i % 2 === 0 && 'active', false, null)}>a</li>
    <li className={cx('item', i % 4 === 0 && 'active', 'last')}>b</li>
    <li className={cx()}>c</li>
  </ul>
);
