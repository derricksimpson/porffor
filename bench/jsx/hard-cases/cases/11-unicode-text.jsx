// unicode: emoji, ZWJ sequences, combining marks, RTL, line separators, lone surrogates, latin1 vs wide strings mixing
const N = 500;

const mixed = (i) => 'latin1 é ñ ' + i + ' then wide 日本 🎉 and back é';

const view = i => (
  <div lang="日本語" title="ünïcödé 🎉" data-日本="値" データ="x">
    <p>héllo wörld — “quotes” ‘single’ … © ® ™</p>
    <p>🎉 🚀 👨‍👩‍👧‍👦 🏳️‍🌈 🇯🇵 👍🏽</p>
    <p>日本語のテキスト 한국어 中文 العربية עברית ไทย</p>
    <p>e&#769; é e{'\u0301'} Å Å</p>
    <p>{'line\u2028sep \u2029para \u0085nel \u00a0nbsp \u200bzwsp \ufeffbom'}</p>
    <p>{'lone high \ud800 lone low \udc00 pair \ud83d\ude00 swapped \ude00\ud83d'}</p>
    <p>{mixed(i)}</p>
    <p>{mixed(i).length} {mixed(i).slice(-12)}</p>
    <p>{'🎉'.length} {[...'🎉🚀'].length} {'🎉'.charCodeAt(0)} {'🎉'.codePointAt(0)} {String.fromCodePoint(0x1F680)}</p>
    <p>{'a'.localeCompare('b')} {['é', 'e', 'z', 'a'].sort().join('')}</p>
    <p>{'\0nul\0byte'}</p>
    <p>{'tab\tcr\rlf\nend'}</p>
    <input value={'ü' + i + '🎉'} placeholder="日本" />
  </div>
);
