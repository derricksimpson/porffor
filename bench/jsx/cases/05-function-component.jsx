// a plain function component called by the renderer with a props object
const N = 10000;

const Greeting = props => <h2>Hello, {props.name}!</h2>;

const view = i => <Greeting name={'user' + i} />;
