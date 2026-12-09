// controlled inputs, boolean attributes, selects and ignored event handlers
const N = 5000;

const noop = () => {};

const view = i => (
  <form action="/submit" method="post" onSubmit={noop}>
    <label htmlFor="name">Name</label>
    <input id="name" type="text" value={'user' + i} onChange={noop} required />
    <input type="checkbox" checked={i % 2 === 0} disabled={i % 3 === 0} onChange={noop} />
    <select value={i % 3}>
      <option value={0}>zero</option>
      <option value={1} selected={i % 3 === 1}>one</option>
      <option value={2}>two</option>
    </select>
    <textarea rows={3}>{'note ' + i}</textarea>
    <button type="submit" disabled={i % 5 === 0}>Send</button>
  </form>
);
