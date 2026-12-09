// short and long fragments, including a fragment returned from a component
const N = 10000;

const Pair = ({ k, v }) => (
  <>
    <dt>{k}</dt>
    <dd>{v}</dd>
  </>
);

const view = i => (
  <dl>
    <Pair k="id" v={i} />
    <React.Fragment>
      <Pair k="square" v={i * i} />
      <Pair k="parity" v={i % 2 ? 'odd' : 'even'} />
    </React.Fragment>
  </dl>
);
