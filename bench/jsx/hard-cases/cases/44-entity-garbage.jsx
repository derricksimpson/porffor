// @expect-html <div><p>&amp;#; &amp;#x; &amp;#xZZ; &amp;# 65; &amp;#65 ;</p><p>&amp;nosuchentity; &amp;amp &amp;lt &amp;AMP; &amp;Amp;</p><p title="&amp;#; &amp;nope;">&amp;&amp;&amp;</p></div>
// malformed and unknown entities stay literal text (Babel and tsc); esbuild/Bun reject them
const N = 100;

const view = i => (
  <div>
    <p>&#; &#x; &#xZZ; &# 65; &#65 ;</p>
    <p>&nosuchentity; &amp &lt &AMP; &Amp;</p>
    <p title="&#; &nope;">&&&</p>
  </div>
);
