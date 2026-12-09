// destructured props with default values, some supplied and some omitted
const N = 10000;

const Badge = ({ label, color = 'gray', size = 12, bold = false }) => (
  <span className={'badge badge-' + color} data-size={size}>
    {bold ? <b>{label}</b> : label}
  </span>
);

const view = i => (
  <div>
    <Badge label="a" />
    <Badge label="b" color="red" />
    <Badge label="c" color="blue" size={i % 20} bold />
  </div>
);
