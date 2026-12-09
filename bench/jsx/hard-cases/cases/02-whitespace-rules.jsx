// JSX whitespace: multi-line text, blank lines, tabs, trailing/leading space, {' '}, nbsp, adjacent expressions
const N = 500;

const view = i => (
  <div>
    <p>
      line one
      line two

      after a blank line
    </p>
    <p>   padded   on   one   line   </p>
    <p>
      {i}
      {i}
    </p>
    <p>
      {i} {i}
    </p>
    <p>a{' '}b</p>
    <p>a {' '} b</p>
    <p>
      text then expr {i}
      expr then text
    </p>
    <p>&nbsp;lead nbsp</p>
    <p>trail nbsp&nbsp;</p>
    <p> literal-nbsp next </p>
    <p>
      <b>bold</b>
      <i>italic</i>
    </p>
    <p>
      <b>bold</b> <i>italic</i>
    </p>
    <p>
      <b>bold</b>{' '}
      <i>italic</i>
    </p>
    <p>x{/* comment */}y</p>
    <p>{'  keep  spaces  '}</p>
    <p>{"line\nbreak"}</p>
    <p>{}</p>
    <pre>

    </pre>
    <span>   </span>
    <span>
    </span>
  </div>
);
