// fragments: short and long forms, keyed fragments, nested, empty, aliased, fragments as only child, fragments in lists and conditionals
const N = 200;

const F = React.Fragment;
const { Fragment: Frag } = React;

const Pair = ({ a, b }) => <><dt>{a}</dt><dd>{b}</dd></>;
const Wrapper = ({ children }) => <>{children}</>;
const Empty = () => <></>;
const Cond = ({ on }) => <>{on && <i>on</i>}{!on && <b>off</b>}</>;

const items = [['x', 1], ['y', 2], ['z', 3]];

const view = i => (
  <dl>
    <Pair a="k" b="v" />
    <Wrapper><Wrapper><Wrapper>deep</Wrapper></Wrapper></Wrapper>
    <Empty /><Empty />
    <F><F><F /></F></F>
    <Frag key="named"><p>named</p></Frag>
    <React.Fragment><p>qualified</p></React.Fragment>
    {items.map(([k, v]) => <Frag key={k}><dt>{k}</dt><dd>{v}</dd></Frag>)}
    {items.map(([k, v]) => <><dt>{k}</dt><dd>{v}</dd></>)}
    <Cond on={i % 2 === 0} />
    <Cond on={i % 2 !== 0} />
    <>text only</>
    <>{[<b key="1">a</b>, <b key="2">b</b>]}</>
    <>{'a'}{'b'}{1}{2}</>
    <><>{[]}</></>
    <Wrapper>{null}{undefined}{false}</Wrapper>
    <Wrapper>{[]}</Wrapper>
  </dl>
);
