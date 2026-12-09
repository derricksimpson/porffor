// shared runtime for the hard cases: a small but real React-shaped server
// renderer. on top of the plain element factory it has
//   - stateful hooks (state, reducer, memo, callback, ref, id, effect, context)
//   - class components (state, setState, lifecycle, defaultProps, error boundaries)
//   - memo, forwardRef, context providers and consumers
//   - a re-render loop (setState during render passes or effects re-renders until stable)
//   - event simulation: function props named onX are collected during a render pass
//     and fired by the driver, then the tree is rendered again with the new state
//   - a trace log so cases can pin down evaluation order
// every case is one self-contained program that Porffor, Node and Bun all run.

const Fragment = 'react.fragment';

const createElement = (type, props, ...children) => {
  const p = props ? { ...props } : {};
  if (children.length === 1) p.children = children[0];
  else if (children.length > 1) p.children = children;
  return { type, props: p };
};

// ---- trace: only active during the one functional pass the driver records
let tracing = false;
const traceLog = [];
const trace = s => { if (tracing) traceLog.push(s); };

// ---- renderer state
let store = {}; // persistent per-root state, keyed by tree path
let events = null; // collected event handlers (only during the functional pass)
let fiber = null; // component currently rendering: { path, i }
let dirty = false; // a state update happened
let idCounter = 0;
const ctxStack = [];
const pendingEffects = [];

const sameValue = (x, y) => (x === y ? x !== 0 || 1 / x === 1 / y : x !== x && y !== y);

const depsChanged = (a, b) => {
  if (a === undefined || b === undefined) return true;
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i++) if (!sameValue(a[i], b[i])) return true;
  return false;
};

const slotKey = () => fiber.path + ':' + (fiber.i++);

// ---- hooks
const useState = init => {
  const k = slotKey();
  if (!(k in store)) store[k] = typeof init === 'function' ? init() : init;
  const set = v => {
    const next = typeof v === 'function' ? v(store[k]) : v;
    if (!sameValue(next, store[k])) { store[k] = next; dirty = true; }
  };
  return [store[k], set];
};

const useReducer = (reducer, init, initFn) => {
  const k = slotKey();
  if (!(k in store)) store[k] = initFn ? initFn(init) : init;
  const dispatch = action => {
    const next = reducer(store[k], action);
    if (!sameValue(next, store[k])) { store[k] = next; dirty = true; }
  };
  return [store[k], dispatch];
};

const useMemo = (fn, deps) => {
  const k = slotKey();
  const s = store[k];
  if (s !== undefined && !depsChanged(s.deps, deps)) return s.value;
  const value = fn();
  store[k] = { deps, value };
  return value;
};

const useCallback = (fn, deps) => useMemo(() => fn, deps);

const useRef = init => {
  const k = slotKey();
  if (store[k] === undefined) store[k] = { current: init };
  return store[k];
};

const useId = () => 'r' + idCounter++;

const useEffect = (fn, deps) => {
  const k = slotKey();
  const prev = store[k];
  if (prev === undefined || depsChanged(prev.deps, deps)) {
    pendingEffects.push({ k, fn });
    store[k] = { deps };
  }
};

const useContext = ctx => ctx.current;

const createContext = def => {
  const ctx = { kind: 'context', current: def, Provider: null, Consumer: null };
  ctx.Provider = { kind: 'provider', ctx };
  ctx.Consumer = { kind: 'consumer', ctx };
  return ctx;
};

const memo = (inner, eq) => ({ kind: 'memo', inner, eq });
const forwardRef = fn => ({ kind: 'forward', fn });

// ---- class components
class Component {
  constructor(props) {
    this.props = props;
    this.state = null;
  }
  setState(p) {
    const next = typeof p === 'function' ? p(this.state, this.props) : p;
    this.state = { ...this.state, ...next };
    dirty = true;
  }
}
Component.prototype.isComponent = true;

// ---- html text helpers
const VOID = { br: 1, hr: 1, img: 1, input: 1, meta: 1, link: 1 };
const UNITLESS = { opacity: 1, zIndex: 1, flex: 1, lineHeight: 1, fontWeight: 1, order: 1 };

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
    let v = style[keys[i]];
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'number' && v !== 0 && UNITLESS[keys[i]] !== 1) v = v + 'px';
    out += kebab(keys[i]) + ':' + v + ';';
  }
  return out;
};

// ---- renderer
const unwind = depth => {
  while (ctxStack.length > depth) {
    const prev = ctxStack.pop();
    const ctx = ctxStack.pop();
    ctx.current = prev;
  }
};

const withDefaults = (type, props) => {
  const d = type.defaultProps;
  if (!d) return props;
  const p = { ...props };
  const keys = Object.keys(d);
  for (let i = 0; i < keys.length; i++) if (p[keys[i]] === undefined) p[keys[i]] = d[keys[i]];
  return p;
};

const shallowEqual = (a, b) => {
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i++) if (!sameValue(a[ka[i]], b[ka[i]])) return false;
  return true;
};

const renderFn = (type, rawProps, path, ref) => {
  const props = withDefaults(type, rawProps);
  const prev = fiber;
  fiber = { path, i: 0 };
  const out = ref === undefined ? type(props) : type(props, ref);
  fiber = prev;
  return renderNode(out, path + '/0');
};

const renderClass = (type, rawProps, path) => {
  const props = withDefaults(type, rawProps);
  const key = path + ':inst';
  let inst = store[key];
  const first = inst === undefined;
  if (first) {
    inst = new type(props);
    store[key] = inst;
  }
  inst.props = props;
  if (typeof type.getDerivedStateFromProps === 'function') {
    const d = type.getDerivedStateFromProps(props, inst.state);
    if (d) inst.state = { ...inst.state, ...d };
  }
  const savedFiber = fiber;
  const depth = ctxStack.length;
  let html;
  if (typeof type.getDerivedStateFromError === 'function') {
    try {
      html = renderNode(inst.render(), path + '/0');
    } catch (e) {
      unwind(depth);
      fiber = savedFiber;
      inst.state = { ...inst.state, ...type.getDerivedStateFromError(e) };
      if (typeof inst.componentDidCatch === 'function') pendingEffects.push({ k: path + ':cdc', fn: () => inst.componentDidCatch(e) });
      html = renderNode(inst.render(), path + '/0');
    }
  } else {
    html = renderNode(inst.render(), path + '/0');
  }
  if (first) {
    if (typeof inst.componentDidMount === 'function') pendingEffects.push({ k: path + ':cdm', fn: () => inst.componentDidMount() });
  } else if (typeof inst.componentDidUpdate === 'function') {
    pendingEffects.push({ k: path + ':cdu', fn: () => inst.componentDidUpdate() });
  }
  return html;
};

const renderObjectType = (node, path) => {
  const type = node.type;
  const props = node.props;
  if (type.kind === 'provider') {
    const ctx = type.ctx;
    ctxStack.push(ctx);
    ctxStack.push(ctx.current);
    ctx.current = props.value;
    const html = renderNode(props.children, path + '/0');
    const prev = ctxStack.pop();
    ctxStack.pop();
    ctx.current = prev;
    return html;
  }
  if (type.kind === 'consumer') return renderNode(props.children(type.ctx.current), path + '/0');
  if (type.kind === 'forward') return renderFn(type.fn, props, path, props.ref === undefined ? null : props.ref);
  if (type.kind === 'memo') {
    const k = path + ':memo';
    const cached = store[k];
    const eq = type.eq || shallowEqual;
    if (cached !== undefined && eq(cached.props, props)) return cached.html;
    const inner = type.inner;
    const html = renderNode({ type: inner, props }, path);
    store[k] = { props, html };
    return html;
  }
  throw new Error('app: unknown element type object');
};

const renderElement = (node, path) => {
  const type = node.type;
  const props = node.props;
  const tt = typeof type;
  if (tt === 'function') {
    if (type.prototype && type.prototype.isComponent === true) return renderClass(type, props, path);
    return renderFn(type, props, path, undefined);
  }
  if (tt === 'object' && type !== null) return renderObjectType(node, path);
  if (tt !== 'string') throw new Error('app: invalid element type');
  if (type === Fragment) return renderNode(props.children, path);

  let out = '<' + type;
  const keys = Object.keys(props);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === 'children' || k === 'key' || k === 'ref' || k === 'dangerouslySetInnerHTML') continue;
    const v = props[k];
    if (typeof v === 'function') {
      if (events !== null && k.charCodeAt(0) === 111 && k.charCodeAt(1) === 110) events.push({ name: k, fn: v });
      continue;
    }
    if (v === null || v === undefined || v === false) continue;
    const name = k === 'className' ? 'class' : k === 'htmlFor' ? 'for' : k;
    if (v === true) out += ' ' + name;
    else if (k === 'style' && typeof v === 'object') out += ' style="' + escapeAttr(styleString(v)) + '"';
    else out += ' ' + name + '="' + escapeAttr('' + v) + '"';
  }
  out += '>';
  if (VOID[type] === 1) return out;
  const raw = props.dangerouslySetInnerHTML;
  if (raw !== undefined && raw !== null) return out + raw.__html + '</' + type + '>';
  return out + renderNode(props.children, path + '/0') + '</' + type + '>';
};

const renderNode = (node, path) => {
  if (node === null || node === undefined || node === true || node === false) return '';
  const t = typeof node;
  if (t === 'string') return escapeText(node);
  if (t === 'number' || t === 'bigint') return '' + node;
  if (t === 'function' || t === 'symbol') return '';
  if (Array.isArray(node)) {
    let out = '';
    for (let i = 0; i < node.length; i++) {
      const c = node[i];
      const k = c !== null && typeof c === 'object' && c.props !== undefined && c.props.key !== undefined ? 'k' + c.props.key : i;
      out += renderNode(c, path + '/' + k);
    }
    return out;
  }
  if (typeof node[Symbol.iterator] === 'function') return renderNode(Array.from(node), path);
  if (node.props === undefined) throw new Error('app: not a valid child');
  return renderElement(node, path);
};

const flushEffects = () => {
  // effects can queue more effects, so keep draining
  for (let n = 0; n < pendingEffects.length; n++) {
    const e = pendingEffects[n];
    const cleanup = store[e.k + ':c'];
    if (typeof cleanup === 'function') cleanup();
    const r = e.fn();
    store[e.k + ':c'] = typeof r === 'function' ? r : undefined;
  }
  pendingEffects.length = 0;
};

// render a root until no state update is pending (capped, like a runaway-loop guard)
const renderRoot = node => {
  let html = '';
  let passes = 0;
  do {
    dirty = false;
    idCounter = 0;
    html = renderNode(node, 'r');
    flushEffects();
    passes++;
  } while (dirty && passes < 8);
  return html;
};

const config = { rounds: 1 };

const React = { Fragment, createElement, Component, memo, forwardRef, createContext, useState, useReducer, useMemo, useCallback, useRef, useId, useEffect, useContext };
