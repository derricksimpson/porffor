// number to string in text, attributes and styles: exponents, precision, negative zero, bases, toFixed
const N = 500;

const vals = [0, -0, 1, -1, 0.1, 0.1 + 0.2, 1 / 3, 100, 1e21, 1e-7, 123456789012345680000, 2 ** 53, 2 ** 53 + 2, 5e-324, 1.7976931348623157e308, -1e-7, 0.000001, 1e300 * 1e10, 255, 4294967296, 0.5, 1.005, 123.456];

const view = i => (
  <div>
    <p>{vals}</p>
    <p>{vals.map(v => <i key={String(v)} data-v={v}>{v}</i>)}</p>
    <p>{(255).toString(16)} {(255).toString(2)} {(0.5).toString(2)} {(-255).toString(36)}</p>
    <p>{(1.005).toFixed(2)} {(1234.5678).toFixed(1)} {(0).toFixed(3)} {(1e21).toFixed(2)} {(-1.5).toFixed(0)}</p>
    <p>{(1234.5678).toPrecision(6)} {(0.00001234).toPrecision(2)} {(1234.5678).toExponential(2)}</p>
    <p>{parseInt('42px')} {parseFloat('3.14abc')} {Number('0x10')} {Number('')} {Number(' 12 ')} {+'1e3'}</p>
    <p>{Math.round(2.5)} {Math.round(-2.5)} {Math.round(0.49999999999999994)} {Math.max()} {Math.min()}</p>
    <p>{i / 7} {i * 1.1} {i % 3.5} {-i}</p>
    <div style={{ width: 10, height: 0, opacity: 0.5, zIndex: 3, lineHeight: 1.5, margin: -4, flex: 1, padding: 1.5 }} />
    <div style={{ width: NaN, top: Infinity, left: -0 }} />
  </div>
);
