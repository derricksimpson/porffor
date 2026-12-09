// attribute edge cases: weird string contents, prototype-ish names, duplicates, spread order, reserved words, children attr
const N = 500;

const base = { a: 'base-a', b: 'base-b' };
const over = { b: 'over-b', c: 'over-c' };
const Show = props => <pre>{Object.keys(props).map(k => k + '=' + String(props[k])).join(';')}</pre>;

const view = i => (
  <div>
    <a title="contains > and /> and < inside" href='single "quoted" value' data-q="it's" />
    <a title="braces { and } stay literal" data-t="{not an expression}" />
    <a title="backslash \n stays literal \u0041 \ \x41" />
    <a title="multi
line
value" />
    <a title="" data-empty='' hidden />
    <a title="日本語 🎉 ü" lang="ja" />
    <Show a="1" a="2" />
    <Show {...base} b="mine" />
    <Show b="mine" {...base} />
    <Show {...base} {...over} />
    <Show {...base} {...over} b="final" {...{ d: 'late' }} />
    <Show {...{}} {...null} {...undefined} {...false} {...0} {...''} x="x" />
    <Show class="cls" for="f" default="d" new="n" if="i" var="v" let="l" function="fn" return="r" typeof="t" await="a" yield="y" />
    <Show constructor="c" toString="s" hasOwnProperty="h" valueOf="v" length="3" prototype="p" name="n" />
    <Show __proto__="pp" />
    <Show data-foo-bar="1" aria-label="l" data-1="x" data-="trailing" xml:lang="en" />
    <Show children="from-attr">body-wins</Show>
    <Show children="from-attr" />
    <Show key="k" ref="r" id="shown" />
    <Show a={1} b={true} c={false} d={null} e={undefined} f={0} g={''} h={NaN} />
    <Show a b c />
    <Show on-click="x" onclick="y" onClick={undefined} />
    <Show style="color:red" />
  </div>
);
