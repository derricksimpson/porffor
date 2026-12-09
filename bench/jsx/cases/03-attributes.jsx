// string, expression, numeric, boolean-shorthand and hyphenated attributes
const N = 10000;

const view = i => (
  <a
    id={'link-' + i}
    href="https://example.com/a?b=1&c=2"
    title='a "quoted" title'
    tabIndex={i % 3}
    data-index={i}
    aria-label={'item ' + i}
    hidden={i % 2 === 0}
    draggable
  >
    link
  </a>
);
