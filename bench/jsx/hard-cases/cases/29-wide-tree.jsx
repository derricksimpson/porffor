// very wide: 20000 siblings as an array child, a spread call with 20000 arguments, and a 5000 key props object
const N = 5;

const many = Array.from({ length: 20000 }, (_, k) => <i key={k}>{k}</i>);
const wideProps = {};
for (let k = 0; k < 5000; k++) wideProps['data-k' + k] = k;

const view = i => (
  <div>
    <ul>{many}</ul>
    {React.createElement('ol', null, ...many)}
    <p {...wideProps} />
    <section>{Array.from({ length: 3000 }, (_, k) => <b key={k}>{k + i}</b>)}</section>
  </div>
);
