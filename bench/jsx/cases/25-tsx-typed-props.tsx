// tsx: typed props, interfaces, a generic component and generic arrows
const N = 5000;

interface User {
  id: number;
  name: string;
  admin?: boolean;
}

type Props = { user: User; index: number };

function UserRow({ user, index }: Props) {
  return (
    <li data-index={index} className={user.admin ? 'admin' : 'user'}>
      {user.name} (#{user.id})
    </li>
  );
}

function List<T,>({ items, render }: { items: T[]; render: (item: T, i: number) => any }) {
  return <ul>{items.map(render)}</ul>;
}

const identity = <T,>(x: T): T => x;

const users: User[] = [
  { id: 1, name: 'ada', admin: true },
  { id: 2, name: 'grace' },
  { id: 3, name: 'linus' },
];

const view = (i: number) => (
  <List<User> items={users} render={(u, j) => <UserRow key={u.id} user={u} index={identity<number>(i + j)} />} />
);
