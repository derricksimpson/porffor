// entity decoding: named, decimal, hex, astral, double-encoded, unknown, bare ampersands, case, in attributes
const N = 500;

const view = i => (
  <div title="a &amp; b &lt; c &gt; d &quot;q&quot; &apos;s&apos;" data-x='&#65;&#x42;' data-y="&euro;&nbsp;&hearts;">
    <p>&amp;amp; &amp;lt; &#38;amp;</p>
    <p>&#128512; &#x1F600; &#x1f600; &#10084;&#65039;</p>
    <p>&copy; &reg; &trade; &deg; &plusmn; &frac12; &times; &divide;</p>
    <p>&alpha;&beta;&gamma;&Omega; &larr;&rarr;&uarr;&darr; &hellip; &mdash; &ndash;</p>
    <p>&nosuchentity; &amp &lt &AMP; &Amp; &LT;</p>
    <p>AT&T Q&A fish&chips a & b && c</p>
    <p>&#0; &#1; &#x0; &#xD800;</p>
    <p>{'&amp; stays escaped: ' + i}</p>
    <p>&lt;script&gt;alert(1)&lt;/script&gt;</p>
    <p>&nbsp;&nbsp;&nbsp;</p>
    <p>&zwj;&zwnj;&shy;&ensp;&emsp;&thinsp;</p>
  </div>
);
