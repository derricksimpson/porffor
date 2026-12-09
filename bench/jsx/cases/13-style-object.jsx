// style objects with camelCase keys, numbers and computed values
const N = 10000;

const view = i => (
  <div style={{ backgroundColor: 'tomato', marginTop: 4, opacity: (i % 10) / 10 }}>
    <span style={{ fontWeight: 'bold', color: i % 2 ? 'red' : 'blue' }}>styled</span>
    <span style={{ display: i % 3 ? 'inline' : null }}>maybe</span>
  </div>
);
