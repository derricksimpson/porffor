// comments everywhere, empty expressions, empty fragments, nested empties
const N = 500;

const Empty = () => <></>;
const Nothing = () => null;
const Zilch = () => undefined === 1 ? <i /> : false;

const view = i => (
  <div /* before attr */ a="1" // line comment inside the tag
    b="2" /* between */ c /* after c */ >
    {/* simple comment */}
    {/* multi
        line
        comment with <b>fake tags</b> and {braces} */}
    {
      // a line comment inside an expression container
    }
    {}
    {/**/}
    text {/* inline */} more {/* more */}
    <p>{/* only a comment */}</p>
    <p>{}</p>
    <p>{ }</p>
    <p>{
    }</p>
    <Empty />
    <Nothing />
    <Zilch />
    <></>
    <><></></>
    <><>{}</><>{/* c */}</></>
    <span>{i /* trailing comment in expression */}</span>
    <span>{/* leading */ i}</span>
    <span>{i // line comment ends the expression? no: it ends at the newline
    }</span>
    <b>{'/* not a comment */'}</b>
    <b>{"// not a comment"}</b>
    <b>/* text that looks like a comment */</b>
    <b>// text that looks like a line comment</b>
    <b>http://example.com/path</b>
  </div>
);
