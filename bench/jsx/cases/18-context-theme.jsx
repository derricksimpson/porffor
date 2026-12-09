// a context-style provider: it sets a module-level value while rendering and
// deep consumers read it back
const N = 10000;

const ThemeContext = { current: 'light' };

const ThemeProvider = ({ value, children }) => {
  ThemeContext.current = value;
  return children;
};
const useTheme = () => ThemeContext.current;

const Button = ({ text }) => <button className={'btn-' + useTheme()}>{text}</button>;

const Toolbar = () => (
  <div>
    <Button text="a" />
    <Button text="b" />
  </div>
);

const view = i => (
  <ThemeProvider value={i % 2 ? 'dark' : 'light'}>
    <Toolbar />
  </ThemeProvider>
);
