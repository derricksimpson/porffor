// style objects and class helpers: camelCase to kebab, vendor prefixes, custom properties, numeric units, nullish values, tagged templates in attributes
const N = 200;

const cx = (...args) => args.flatMap(a => (Array.isArray(a) ? cx(...a) : typeof a === 'object' && a !== null ? Object.keys(a).filter(k => a[k]) : [a])).filter(Boolean).join(' ');
const css = (strings, ...vals) => strings.raw.map((s, k) => s + (vals[k] ?? '')).join('').replace(/\s+/g, ' ').trim();

const base = { color: 'red', fontSize: 12 };

const view = i => (
  <div>
    <p style={{ backgroundColor: 'blue', WebkitTransition: 'all', MozAppearance: 'none', msFlex: 1, '--custom-Prop': 'x', '--n': i }} />
    <p style={{ width: 10, height: '10', margin: 0, padding: -1, flex: 2, opacity: 0, order: 3, fontWeight: 700, lineHeight: 1.2, zIndex: 9 }} />
    <p style={{ color: null, top: undefined, left: false, right: 0, bottom: '' }} />
    <p style={{ ...base, fontSize: 14, ['font' + 'Family']: 'serif' }} />
    <p style={{}} />
    <p style={undefined} />
    <p style="color: red; background: url('a b.png')" />
    <p className={cx('a', ['b', ['c']], { d: true, e: false }, null, 0, 'f')} />
    <p className={cx()} />
    <p className={css`
      display: grid;
      gap: ${i}px;
      content: "\n";
    `} />
    <p className={`x-${i % 2 ? 'odd' : 'even'} y-${[1, 2].map(n => n * 2).join('-')}`} />
    <p style={{ content: '"quoted"', fontFamily: "'a', \"b\"", background: 'url(a&b<c>)' }} />
  </div>
);
