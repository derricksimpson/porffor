// string case mapping and normalization on non-ASCII text that ends up in JSX
const N = 100;

const view = i => (
  <div>
    <p>{('héllo wörld ñ ' + i).toUpperCase()}</p>
    <p>{'ÉCOLE ÀÉÎÕÜ'.toLowerCase()}</p>
    <p>{'ǅ'.toLowerCase()} {'ß'.toUpperCase()} {'ﬁ'.toUpperCase()}</p>
    <p>{'İ'.toLowerCase().length} {'ΑΣ'.toLowerCase()} {'ΑΣ Σ'.toLowerCase()}</p>
    <p>{'日本語'.toUpperCase()} {'ÿ'.toUpperCase()} {'µ'.toUpperCase()}</p>
    <p>{'é'.normalize('NFD').length} {'e\u0301'.normalize('NFC').length}</p>
    <p>{'straße'.localeCompare('strasse') !== undefined}</p>
  </div>
);
