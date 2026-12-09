// @known newlines inside attribute strings: tsc keeps them (Porffor does too), Babel replaces a newline plus following whitespace with one space, esbuild/Bun collapses them only when the value contains an entity or non-ASCII text
// attribute string values that span lines
const N = 100;

const view = i => (
  <div
    title="first line
      second &amp; line"
    data-x='ünï
next'
    data-y="plain ascii  
  both"
  >
    <p className="a
b" />
  </div>
);
