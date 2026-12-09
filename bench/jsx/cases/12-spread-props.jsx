// attribute spreads on host elements and components, with overrides
const N = 10000;

const base = { className: 'btn', role: 'button', 'data-kind': 'primary' };

const Button = props => <button {...base} {...props} />;

const view = i => (
  <div>
    <Button type="submit">go {i}</Button>
    <Button {...{ disabled: true, className: 'btn off' }}>stop</Button>
    <input {...base} value={i} />
  </div>
);
