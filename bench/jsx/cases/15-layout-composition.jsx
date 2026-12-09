// a page assembled from several small components
const N = 5000;

const Header = ({ user }) => (
  <header>
    <h1>App</h1>
    <span>{user}</span>
  </header>
);

const Sidebar = ({ links }) => (
  <aside>
    <ul>
      {links.map(l => (
        <li key={l}>
          <a href={'/' + l}>{l}</a>
        </li>
      ))}
    </ul>
  </aside>
);

const Footer = () => <footer>&copy; 2026</footer>;

const Layout = ({ user, links, children }) => (
  <div className="layout">
    <Header user={user} />
    <Sidebar links={links} />
    <main>{children}</main>
    <Footer />
  </div>
);

const links = ['home', 'docs', 'blog'];

const view = i => (
  <Layout user={'user' + (i % 10)} links={links}>
    <h2>Page {i}</h2>
    <p>Body text</p>
  </Layout>
);
