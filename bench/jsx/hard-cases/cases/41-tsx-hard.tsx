// tsx torture: generics with constraints/defaults, nested type args with >>, satisfies/as/non-null in JSX, enums, abstract classes, overloads, optional chaining, type-only imports
const N = 200;

type Id = string | number;
interface Base { id: Id; label?: string }
interface Item<T = unknown> extends Base { payload: T; tags: readonly string[] }
type Renderer<T> = (item: Item<T>, index: number) => React.ReactNode | null;
type Props<T extends Base = Base> = { items: Array<Item<T>>; render?: Renderer<T>; empty?: any };

enum Level { Low = 1, Mid, High }
const enum Flag { A = 'a', B = 'b' }
declare function neverCalled(): void;

abstract class Shape {
  abstract area(): number;
  describe(): string { return `${this.constructor.name}:${this.area().toFixed(1)}`; }
}
class Circle extends Shape {
  constructor(private r: number) { super(); }
  area(): number { return Math.PI * this.r ** 2; }
}

function pick(x: string): string;
function pick(x: number): number;
function pick(x: any): any { return typeof x === 'string' ? x.toUpperCase() : x * 2; }

function List<T extends Base = Base>({ items, render, empty }: Props<T>): any {
  if (!items.length) return empty ?? null;
  return <ul>{items.map((it, n) => <li key={it.id}>{render ? render(it, n) : it.label!}</li>)}</ul>;
}

const Identity = <T,>(x: T): T => x;
const Pair = <A, B extends A = A>(p: { a: A; b: B }) => <span>{String(p.a)}/{String(p.b)}</span>;
const Gen = <T extends object>(props: { value: T; children?: (v: T) => any }) => <div>{props.children ? props.children(props.value) : JSON.stringify(props.value)}</div>;

const items: Item<{ n: number }>[] = [
  { id: 1, label: 'one', payload: { n: 1 }, tags: ['x'] },
  { id: 'two', label: 'two', payload: { n: 2 }, tags: [] as const },
];

const lookup: Record<string, Map<string, Array<Set<number>>>> = { k: new Map([['m', [new Set([1, 2])]]]) };
const deep = lookup['k']?.get('m')?.[0]?.size ?? -1;

const view = (i: number) => (
  <div>
    <List<{ n: number } & Base> items={items} render={(it, n) => <b>{n}:{it.payload.n}</b>} />
    <List items={[]} empty={<em>none</em>} />
    <Pair<number> a={1} b={2} />
    <Pair<string, 'x'> a="s" b="x" />
    <Gen<{ k: Map<string, Array<number>> }> value={{ k: new Map() }}>{v => <i>{v.k.size}</i>}</Gen>
    <p data-level={Level[Level.Mid]} data-flag={Flag.B} data-n={Level.High as number}>{pick('abc')}{pick(21)}</p>
    <p>{new Circle(2).describe()}</p>
    <p>{(Identity<number>(i) satisfies number) + (i as unknown as number)}</p>
    <p>{deep}{(lookup as any).k!.size}{('cast' as string)}</p>
    <p title={(i > 5 ? 'big' : 'small') as 'big' | 'small'}>{i < 5 && i > 1 ? 'mid' : 'edge'}</p>
  </div>
);
