// text that looks like code: JS punctuation, comments, quotes, backslashes and template syntax inside JSX text, plus dangerouslySetInnerHTML passthrough
const N = 200;

const view = i => (
  <div>
    <p>it's "quoted" and `ticked` and 'single'</p>
    <p>back\slash \n \t \u0041 \\ \</p>
    <p>${'{'}not a template{'}'} ${i}</p>
    <p>a = b ? c : d; e && f || g ?? h</p>
    <p>semi; colons: commas, dots. (parens) [brackets] ~tilde ^caret |pipe</p>
    <p>#hash @at !bang %percent *star +plus =equals -dash _under</p>
    <p>// not a comment</p>
    <p>/* not a comment */ and * / and /* unterminated</p>
    <p>if (x) return; else throw;</p>
    <p>{'<'}div{'>'} {"</div>"}</p>
    <p>&lt;div&gt; &amp;&amp; 5 &gt; 3 &#38;&#38;</p>
    <p>regex-like /abc/g.test(x) / 2</p>
    <p>0.1 + 0.2 === 0.3 ? 1_000 : 0xFF</p>
    <p>import x from 'y'; export default class {}</p>
    <p>{'back\\slash'} {'new\nline'} {"tab\tchar"} {'null\0char'}</p>
    <div dangerouslySetInnerHTML={{ __html: '<b>raw</b> & <i>unescaped</i> </div><script>1<2</script>' }} />
    <div dangerouslySetInnerHTML={{ __html: '' }} />
    <div dangerouslySetInnerHTML={{ __html: 'ünï 🎉' + i }}>ignored children</div>
    <textarea>{'  leading\n  lines  '}</textarea>
    <pre>{'\n\n  preformatted\n\n'}</pre>
  </div>
);
