// evaluation order and single evaluation: attributes, spreads (getters!), children, nested calls, default params
const N = 100;

const t = (label, value) => { trace(label); return value; };
const Leaf = ({ id }) => { trace('render-' + id); return <i>{id}</i>; };

const withGetters = {
  get a() { trace('get-a'); return 'A'; },
  get b() { trace('get-b'); return 'B'; },
};

const tagPick = () => { trace('tag'); return 'section'; };
const Inner = ({ x = t('default-x', 'dx'), y = t('default-y', x + 'dy') }) => <u>{x}{y}</u>;

const view = i => {
  trace('view-start');
  const tree = (
    <div
      p1={t('attr-1', 1)}
      {...t('spread-1', { s1: 1 })}
      p2={t('attr-2', 2)}
      {...withGetters}
      p3={t('attr-3', 3)}
      {...t('spread-2', { s2: 2 })}
    >
      {t('child-1', 'one')}
      <Leaf id={t('leaf-attr', 'L1')} />
      {t('child-2', [t('inner-a', 'a'), t('inner-b', 'b')])}
      <Leaf id="L2" />
      {(trace('iife'), 'iife-value')}
      <Inner />
      <Inner x="given" />
    </div>
  );
  trace('view-end');
  return tree;
};
