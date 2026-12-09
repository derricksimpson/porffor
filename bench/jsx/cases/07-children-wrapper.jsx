// components that receive and place props.children (single and multiple)
const N = 10000;

const Card = ({ title, children }) => (
  <section className="card">
    <h3>{title}</h3>
    <div className="body">{children}</div>
  </section>
);

const view = i => (
  <Card title={'Card ' + i}>
    <p>One child</p>
    <Card title="inner">just text</Card>
  </Card>
);
