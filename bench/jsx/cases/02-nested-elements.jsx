// static nesting, no props: element depth and child array handling
const N = 10000;

const view = () => (
  <div>
    <header>
      <h1>Title</h1>
      <nav>
        <a>Home</a>
        <a>About</a>
        <a>Contact</a>
      </nav>
    </header>
    <main>
      <section>
        <p>First</p>
        <p>Second</p>
      </section>
    </main>
    <footer>fin</footer>
  </div>
);
