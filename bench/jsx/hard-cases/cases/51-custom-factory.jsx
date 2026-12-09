// @pragma /** @jsxRuntime classic */
// @pragma /** @jsx R.make */
// @pragma /** @jsxFrag R.Frag */
// custom factory through a member path: `this` must still be R when called, argument evaluation order inner-to-outer
const N = 100;

const R = {
  count: 0,
  Frag: Fragment,
  make(type, props, ...kids) {
    this.count++;
    trace('make:' + (typeof type === 'string' ? type : typeof type));
    return createElement(type, props, ...kids);
  },
};

const Comp = ({ children }) => <section>{children}</section>;

const view = i => (
  <Comp>
    <>
      <b>{i}</b>
      <i>x</i>
    </>
    <p>{R.count > 0 ? 'counted' : 'none'}</p>
  </Comp>
);
