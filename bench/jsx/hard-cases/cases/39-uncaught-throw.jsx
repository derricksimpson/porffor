// an exception escapes a deeply nested component during the first render: it must unwind cleanly through several frames of lowered JSX, with partial trace intact
const N = 10;

const Bad = ({ depth }) => {
  trace('bad-' + depth);
  if (depth === 0) throw new RangeError('app: bottom reached');
  return <div><Bad depth={depth - 1} /></div>;
};

const Ctx = createContext('outer');

const view = i => (
  <main>
    <Ctx.Provider value="inner">
      <section>
        <Bad depth={6} />
      </section>
    </Ctx.Provider>
  </main>
);
