// JSX entity decoding in text and attributes, plus escaping of dynamic text
const N = 10000;

const dangerous = i => '<script>alert(' + i + ')</script> & "quotes"';

const view = i => (
  <div title="fish &amp; chips">
    <p>&copy; 2026 &mdash; caf&eacute; &lt;tag&gt; &#169; &#x263A;&nbsp;done</p>
    <p>{dangerous(i)}</p>
    <input value={dangerous(i)} />
  </div>
);
