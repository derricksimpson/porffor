// higher-order components: functions that take and return components
const N = 10000;

const withBorder = Inner => props => (
  <div className="border">
    <Inner {...props} />
  </div>
);

const withLabel = (label, Inner) => props => (
  <label>
    {label}
    <Inner {...props} />
  </label>
);

const Value = ({ v }) => <output>{v}</output>;

const Framed = withBorder(withLabel('value: ', Value));

const view = i => <Framed v={i} />;
