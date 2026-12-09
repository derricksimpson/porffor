// what renders and what does not: falsy values, nested arrays, holes, sparse arrays, bigint, NaN, -0, Infinity
const N = 500;

const Show = ({ v }) => <span>[{v}]</span>;
const sparse = [1, , 3];
const holes = new Array(3);

const view = i => (
  <div>
    <Show v={0} />
    <Show v={-0} />
    <Show v={NaN} />
    <Show v={Infinity} />
    <Show v={-Infinity} />
    <Show v={''} />
    <Show v={null} />
    <Show v={undefined} />
    <Show v={false} />
    <Show v={true} />
    <Show v={[]} />
    <Show v={[[], [[]], [[[]]]]} />
    <Show v={[0, '', null, undefined, false, true, NaN]} />
    <Show v={[[1, [2, [3, [4]]]], 5]} />
    <Show v={sparse} />
    <Show v={holes} />
    <Show v={10n} />
    <Show v={-(2n ** 64n)} />
    <Show v={[1n, 2n]} />
    <Show v={'0'} />
    <Show v={' '} />
    <p>{0 && <b>zero-and</b>}</p>
    <p>{'' && <b>empty-and</b>}</p>
    <p>{null && <b>null-and</b>}</p>
    <p>{1 && <b>one-and</b>}</p>
    <p>{[] && <b>array-is-truthy</b>}</p>
    <p>{i % 2 === 0 ? <b>even</b> : null}</p>
    <p>{i % 2 === 0 || <b>odd</b>}</p>
    <p>{typeof i === 'number' && i}</p>
    <p>{Array.from({ length: 3 }, (_, k) => k && <b key={k}>{k}</b>)}</p>
  </div>
);
