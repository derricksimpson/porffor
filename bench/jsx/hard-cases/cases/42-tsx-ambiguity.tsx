// tsx ambiguities: `<` as comparison vs generic call vs JSX, arrow generics vs elements, `>>` in type arguments next to JSX, `as` after elements
const N = 200;

const id = <T,>(x: T) => x;
const wrap = <T extends { v: number }>(x: T) => <b>{x.v}</b>;
const defaulted = <T = string,>(x?: T) => <i>{String(x)}</i>;
const nested = <A, B>(a: A, b: B) => [a, b] as [A, B];

function make<T>(n: number) { return Array.from({ length: n }, (_, k) => k as unknown as T); }

const a = 3, b = 9, c = 2;

const view = (i: number) => (
  <div>
    <p>{a < b}{a > b}{a < b && b > c}</p>
    <p>{id<number>(1) < id<number>(2) ? 'lt' : 'ge'}</p>
    <p>{make<number>(3).length > 2 ? 'gt' : 'le'}</p>
    <p>{wrap({ v: 7 })}</p>
    <p>{defaulted<number>(5)}{defaulted()}</p>
    <p>{nested<Array<number>, Map<string, Array<number>>>([1], new Map()).length}</p>
    <p>{(i as number) << 2 >> 1 >>> 0}</p>
    <p>{[1, 2, 3].map((x): number => x * 2).join('<')}</p>
    <p>{(<span>a</span>) as unknown as string === undefined ? 'x' : 'elem'}</p>
    <p>{i < 3 ? <u>small</u> : <s>large</s>}</p>
    <p>{id<JSX.Element | null>(<em>typed</em>)}</p>
    <p>{[<b key="1">1</b>] as Array<JSX.Element>}</p>
    <p>{typeof id<string>}</p>
  </div>
);
