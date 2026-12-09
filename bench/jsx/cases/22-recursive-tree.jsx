// a recursive component rendering a depth-5 binary tree (63 nodes)
const N = 500;

const Tree = ({ depth, id }) => (
  <div className={'node d' + depth}>
    <span>{id}</span>
    {depth > 0 && (
      <>
        <Tree depth={depth - 1} id={id * 2} />
        <Tree depth={depth - 1} id={id * 2 + 1} />
      </>
    )}
  </div>
);

const view = i => <Tree depth={5} id={i + 1} />;
