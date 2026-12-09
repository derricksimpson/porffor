// @known tabs inside a text line: Babel turns them into spaces, esbuild/Bun and tsc keep them (Porffor follows Babel)
// tabs inside JSX text lines
const N = 200;

const view = i => (
  <div>
    <p>
	tabbed	text	here
	</p>
    <p>a	b</p>
    <p>	lead and trail	</p>
  </div>
);
