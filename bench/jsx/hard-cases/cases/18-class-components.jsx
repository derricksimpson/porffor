// class components: state, setState (object and functional), lifecycle order, defaultProps, inheritance, super calls, this binding, getDerivedStateFromProps
const N = 200;
config.rounds = 3;

class Counter extends Component {
  static defaultProps = { start: 10, label: 'count' };
  constructor(props) {
    super(props);
    this.state = { n: props.start };
    this.bumpBound = this.bump.bind(this);
  }
  bump() { this.setState(s => ({ n: s.n + 1 })); }
  bumpArrow = () => this.setState({ n: this.state.n + 10 });
  componentDidMount() { trace('mount-' + this.props.label); }
  componentDidUpdate() { trace('update-' + this.props.label + '-' + this.state.n); }
  render() {
    return (
      <p>
        {this.props.label}={this.state.n}
        <button onClick={this.bumpBound}>bound</button>
        <button onClick={this.bumpArrow}>arrow</button>
        <button onClick={() => this.bump()}>wrapped</button>
      </p>
    );
  }
}

class Base extends Component {
  tag() { return 'base'; }
  get title() { return 'Base:' + this.tag(); }
  render() { return <header>{this.title}</header>; }
}
class Mid extends Base {
  tag() { return 'mid+' + super.tag(); }
}
class Leaf extends Mid {
  tag() { return 'leaf+' + super.tag(); }
  render() { return <div>{super.render()}<footer>{this.props.note}</footer></div>; }
}

class Derived extends Component {
  state = { seen: 0, last: null };
  static getDerivedStateFromProps(props, state) {
    return { seen: state.seen + 1, last: props.v };
  }
  render() { return <code>{this.state.seen}:{this.state.last}</code>; }
}

class Child extends Component { render() { return <em>child:{this.props.children}</em>; } }
class Parent extends Component {
  render() { return <section><Child>{this.props.a}</Child><Child>{this.props.b}</Child></section>; }
}

const view = i => (
  <div>
    <Counter />
    <Counter start={0} label="zero" />
    <Leaf note="n" />
    <Derived v={i} />
    <Parent a="A" b={<b>B</b>} />
  </div>
);
