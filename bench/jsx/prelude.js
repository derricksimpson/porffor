// shared runtime for the jsx test-bed: a tiny React-shaped factory and a
// string renderer. the runner prepends a `@jsx` pragma and this file to every
// case, and appends epilogue.js, so each case is a single self-contained
// program that Porffor, Node and Bun can all run.

const Fragment = 'react.fragment';

const createElement = (type, props, ...children) => {
  const p = props ? { ...props } : {};
  if (children.length === 1) p.children = children[0];
  else if (children.length > 1) p.children = children;
  return { type, props: p };
};

const React = { Fragment, createElement };

const VOID = { br: 1, hr: 1, img: 1, input: 1, meta: 1, link: 1 };

const escapeText = s => {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 38) out += '&amp;';
    else if (c === 60) out += '&lt;';
    else if (c === 62) out += '&gt;';
    else out += s[i];
  }
  return out;
};

const escapeAttr = s => {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 38) out += '&amp;';
    else if (c === 34) out += '&quot;';
    else if (c === 60) out += '&lt;';
    else out += s[i];
  }
  return out;
};

const kebab = s => {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 65 && c <= 90) out += '-' + String.fromCharCode(c + 32);
    else out += s[i];
  }
  return out;
};

const styleString = style => {
  let out = '';
  const keys = Object.keys(style);
  for (let i = 0; i < keys.length; i++) {
    const v = style[keys[i]];
    if (v === null || v === undefined || v === false) continue;
    out += kebab(keys[i]) + ':' + v + ';';
  }
  return out;
};

const renderNode = node => {
  if (node === null || node === undefined || node === true || node === false) return '';
  const t = typeof node;
  if (t === 'string') return escapeText(node);
  if (t === 'number') return '' + node;
  if (Array.isArray(node)) {
    let out = '';
    for (let i = 0; i < node.length; i++) out += renderNode(node[i]);
    return out;
  }

  const type = node.type;
  const props = node.props;
  if (typeof type === 'function') return renderNode(type(props));
  if (type === Fragment) return renderNode(props.children);

  let out = '<' + type;
  const keys = Object.keys(props);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === 'children' || k === 'key') continue;
    const v = props[k];
    if (v === null || v === undefined || v === false || typeof v === 'function') continue;
    const name = k === 'className' ? 'class' : k === 'htmlFor' ? 'for' : k;
    if (v === true) out += ' ' + name;
    else if (k === 'style') out += ' style="' + escapeAttr(styleString(v)) + '"';
    else out += ' ' + name + '="' + escapeAttr('' + v) + '"';
  }
  out += '>';
  if (VOID[type] === 1) return out;
  return out + renderNode(props.children) + '</' + type + '>';
};
