#!/usr/bin/env node
// differential parser fuzzer: generates random JSX and compares Porffor's parser with Bun's transpiler.
//
//   node bench/jsx/hard-cases/fuzz.js [--seed=1] [--count=1500] [--mutate=0.4] [--tabs]
//
// Every snippet is `const r = (<jsx>);`. Bun lowers it to React.createElement calls, which are evaluated
// with a stub that records (type, props, children). Porffor's parser produces the same calls as an AST, which
// a tiny evaluator (literals, identifiers, member chains, objects, arrays, spreads, calls) runs against the
// same stub. The two element trees must be identical (whitespace trimming, entity decoding, spreads, key order,
// tag classification). A share of the snippets is mutated by one random character edit to also compare which
// inputs are accepted or rejected. Results go to results/fuzz.md and results/fuzz.json.
//
// Known, deliberate differences: tabs inside text (Babel vs esbuild, enable with --tabs), and out-of-range or
// malformed numeric entities. The generator avoids both.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import parse from '../../../compiler/parser/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [ m[1], m[2] ?? true ] : [ a, true ];
}));
const seed = parseInt(args.seed ?? 1);
const count = parseInt(args.count ?? 1500);
const mutateRate = parseFloat(args.mutate ?? 0.4);
const tabs = !!args.tabs;
const attrNewlines = !!args['attr-newlines']; // newlines inside attribute strings: Babel, esbuild and tsc all differ

// ---- deterministic random
let state = seed >>> 0;
const rng = () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rng() * a.length)];
const chance = p => rng() < p;
const range = (a, b) => a + Math.floor(rng() * (b - a + 1));

// ---- generator
const tags = [ 'div', 'span', 'p', 'my-el', 'a1', 'Comp', 'ns1.Inner', 'ns1.deep.Leaf', 'svg:rect', 'ul', 'li' ];
const attrNames = [ 'id', 'className', 'data-x', 'aria-label', 'xlink:href', 'on', 'class', 'key', 'ref', 'children', 'a-b-c', 'x1' ];
const words = [ 'hello', 'a', 'B2', 'é', '日本', '🎉', "it's", 'x=1', '//', '/*', '*/', '\\n', '$', '#', '...', 'a.b', '(call)', '[i]', 'x', '1' ];
const entities = [ '&amp;', '&lt;', '&gt;', '&#65;', '&#x41;', '&#x1F600;', '&nbsp;', '&copy;', '&quot;', '&hellip;', '&eacute;', '&mdash;' ];
const seps = tabs ? [ ' ', ' ', '  ', '\n', '\n  ', '\n\n', ' \n ', '\t', '\n\t' ] : [ ' ', ' ', '  ', '\n', '\n  ', '\n\n', ' \n ' ];
const exprs = [ 'x', 'y', '1', '-2', '0.5', '"str"', "'s'", 'null', 'true', 'false', 'undefined', '[1, 2]', '[x, [y]]', '({ a: 1 })', '({ a: x, ...obj1 })', 'Comp', 'obj1.q', 'ns1.deep' ];

const textRun = () => {
  let out = '';
  const n = range(1, 4);
  for (let i = 0; i < n; i++) {
    if (i > 0 || chance(0.3)) out += pick(seps);
    out += chance(0.25) ? pick(entities) : pick(words);
  }
  if (chance(0.3)) out += pick(seps);
  return out;
};

const attrString = () => {
  const q = chance(0.7) ? '"' : "'";
  let out = '';
  const n = range(0, 3);
  for (let i = 0; i < n; i++) {
    let piece = chance(0.3) ? pick(entities) : pick(words);
    // the other quote may appear inside, entities supply the same quote
    piece = piece.replaceAll(q, '');
    out += (i ? pick(attrNewlines ? [ ' ', ' ', '  ', '\n', '\n  ' ] : [ ' ', ' ', '  ' ]) : '') + piece;
  }
  return q + out + q;
};

const attr = () => {
  const r = rng();
  if (r < 0.12) return `{...${pick([ 'obj1', '({ k: x })', '({ ...obj1, z: 1 })', 'null', '({})' ])}}`;
  const name = pick(attrNames);
  if (r < 0.25) return name;
  if (r < 0.65) return `${name}=${attrString()}`;
  return `${name}={${pick(exprs)}}`;
};

const element = depth => {
  if (chance(0.12)) return `<>${children(depth)}</>`;
  const tag = pick(tags);
  const attrs = Array.from({ length: range(0, 3) }, () => attr()).join(pick([ ' ', ' ', '\n  ', '  ' ]));
  const open = `<${tag}${attrs ? ' ' + attrs : ''}`;
  if (chance(0.2)) return open + (chance(0.5) ? ' />' : '/>');
  return `${open}>${children(depth)}</${tag}>`;
};

const children = depth => {
  let out = '';
  const n = depth > 3 ? range(0, 1) : range(0, 4);
  for (let i = 0; i < n; i++) {
    const r = rng();
    if (r < 0.35) out += textRun();
    else if (r < 0.65 && depth <= 3) out += (chance(0.3) ? pick(seps) : '') + element(depth + 1) + (chance(0.3) ? pick(seps) : '');
    else if (r < 0.9) out += `{${pick(exprs)}}`;
    else out += pick([ '{/* c */}', '{}', '{ }', '{/**/}', '{// line\n}' ]);
  }
  return out;
};

const mutationAlphabet = [ ...'<>{}/="\'&;:.-_ \n#!$aZ9é🎉\\' ];
const mutate = s => {
  const chars = [ ...s ];
  const k = range(0, chars.length - 1);
  const op = range(0, 2);
  if (op === 0) chars.splice(k, 1);
  else if (op === 1) chars.splice(k, 0, pick(mutationAlphabet));
  else chars[k] = pick(mutationAlphabet);
  return chars.join('');
};

// ---- build the corpus
const header = '/** @jsx React.createElement */\n/** @jsxFrag React.Fragment */\n';
const corpus = [];
for (let i = 0; i < count; i++) {
  const jsx = element(0);
  const mutated = chance(mutateRate);
  corpus.push({ id: i, jsx: mutated ? mutate(jsx) : jsx, mutated });
}
for (const c of corpus) c.src = header + `const r = (${c.jsx});\n`;

// ---- shared evaluation environment
const h = (type, props, ...kids) => ({ type, props: props === null ? null : { ...props }, kids });
const makeEnv = () => ({
  React: { createElement: h, Fragment: 'FRAG' },
  Comp: 'COMP', x: 'X', y: 'Y',
  obj1: { p: 1, q: 'Q' },
  ns1: { Inner: 'INNER', deep: { Leaf: 'LEAF' } },
});

// ---- Bun side: lower and evaluate in one bun process
const bunScript = `
const t = new Bun.Transpiler({ loader: 'jsx', tsconfig: { compilerOptions: { jsx: 'react', jsxFactory: 'React.createElement', jsxFragmentFactory: 'React.Fragment' } } });
const h = (type, props, ...kids) => ({ type, props: props === null ? null : { ...props }, kids });
const input = JSON.parse(await Bun.file(process.argv[2]).text());
const out = input.map(src => {
  try {
    const code = t.transformSync(src);
    const env = { React: { createElement: h, Fragment: 'FRAG' }, Comp: 'COMP', x: 'X', y: 'Y', obj1: { p: 1, q: 'Q' }, ns1: { Inner: 'INNER', deep: { Leaf: 'LEAF' } } };
    const fn = new Function(...Object.keys(env), code.replace(/^export .*$/gm, '') + '\\nreturn r;');
    return { ok: true, value: JSON.stringify(fn(...Object.values(env)), (k, v) => v === undefined ? '__undefined__' : v) };
  } catch (e) {
    return { ok: false, error: String(e && e.message || e).slice(0, 120) };
  }
});
console.log(JSON.stringify(out));
`;
fs.mkdirSync(path.join(here, '.build'), { recursive: true });
fs.mkdirSync(path.join(here, 'results'), { recursive: true });
const inFile = path.join(here, '.build', 'fuzz-input.json');
const bunFile = path.join(here, '.build', 'fuzz-bun.mjs');
fs.writeFileSync(bunFile, bunScript);
// bun itself can crash on some malformed inputs, so a failing batch is split until the culprit is isolated
const runBun = srcs => {
  fs.writeFileSync(inFile, JSON.stringify(srcs));
  const p = spawnSync('bun', [ 'run', bunFile, inFile ], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (p.status === 0) {
    try { return JSON.parse(p.stdout.trim().split('\n').at(-1)); } catch {}
  }
  if (srcs.length === 1) return [ { ok: false, error: 'bun crashed', crashed: true } ];
  const mid = srcs.length >> 1;
  return [ ...runBun(srcs.slice(0, mid)), ...runBun(srcs.slice(mid)) ];
};
const bunOut = [];
for (let i = 0; i < corpus.length; i += 250) bunOut.push(...runBun(corpus.slice(i, i + 250).map(c => c.src)));

// ---- Porffor side: parse and evaluate the AST
const evalNode = (n, env) => {
  switch (n.type) {
    case 'Literal': return n.value;
    case 'Identifier':
      if (n.name === 'undefined') return undefined;
      if (!(n.name in env)) throw new ReferenceError(n.name + ' is not defined');
      return env[n.name];
    case 'MemberExpression': {
      const o = evalNode(n.object, env);
      return o[n.computed ? evalNode(n.property, env) : n.property.name];
    }
    case 'UnaryExpression': {
      const v = evalNode(n.argument, env);
      if (n.operator === '-') return -v;
      if (n.operator === '!') return !v;
      throw new Error('eval: unary ' + n.operator);
    }
    case 'ArrayExpression': return n.elements.flatMap(e => e.type === 'SpreadElement' ? [ ...evalNode(e.argument, env) ] : [ evalNode(e, env) ]);
    case 'ObjectExpression': {
      const o = {};
      for (const p of n.properties) {
        if (p.type === 'SpreadElement') Object.assign(o, evalNode(p.argument, env));
        else o[p.computed ? evalNode(p.key, env) : p.key.type === 'Identifier' ? p.key.name : p.key.value] = evalNode(p.value, env);
      }
      return o;
    }
    case 'CallExpression': {
      const args = n.arguments.flatMap(a => a.type === 'SpreadElement' ? [ ...evalNode(a.argument, env) ] : [ evalNode(a, env) ]);
      if (n.callee.type === 'MemberExpression') {
        const obj = evalNode(n.callee.object, env);
        return obj[n.callee.computed ? evalNode(n.callee.property, env) : n.callee.property.name](...args);
      }
      return evalNode(n.callee, env)(...args);
    }
    case 'ParenthesizedExpression': return evalNode(n.expression, env);
    default: throw new Error('eval: unsupported node ' + n.type);
  }
};

const results = corpus.map((c, i) => {
  const bun = bunOut[i];
  let porf, ast;
  try {
    ast = parse(c.src, { module: true, jsx: true });
  } catch (e) {
    porf = { ok: false, error: String(e?.message ?? e).slice(0, 120), syntax: e instanceof SyntaxError, parse: true };
  }
  if (ast) {
    try {
      const init = ast.body[0].declarations[0].init;
      porf = { ok: true, value: JSON.stringify(evalNode(init, makeEnv()), (k, v) => v === undefined ? '__undefined__' : v) };
    } catch (e) {
      porf = { ok: false, error: String(e?.message ?? e).slice(0, 120), syntax: false, parse: false, unsupported: /^eval:/.test(e?.message) };
    }
  }
  let cat;
  if (porf.unsupported) cat = 'skipped';
  else if (porf.ok && bun.ok) {
    // newlines inside attribute strings are normalised differently by Babel, esbuild and tsc
    const flat = v => v.replace(/ *\\n */g, ' ');
    cat = porf.value === bun.value ? 'same' : !attrNewlines && flat(porf.value) === flat(bun.value) ? 'attr-newline' : 'different-tree';
  }
  else if (!porf.ok && !bun.ok) cat = porf.parse && !porf.syntax ? 'porffor-crash' : 'both-reject';
  else if (porf.ok) cat = /prop ignored/.test(bun.error) ? 'bun-picky' : 'porffor-accepts-only';
  else if (!porf.parse) cat = 'porffor-accepts-only'; // parses fine, only the evaluation differs
  else if (!porf.syntax) cat = 'porffor-crash';
  else cat = /Did you mean|expected a JSX identifier/.test(porf.error) ? 'strict-text' : 'bun-accepts-only';
  return { id: c.id, jsx: c.jsx, mutated: c.mutated, cat, porf, bun };
});

const cats = {};
for (const r of results) cats[r.cat] = (cats[r.cat] ?? 0) + 1;

// ---- report
const L = [];
L.push('# JSX differential fuzz report', '');
L.push(`Generated ${new Date().toISOString()} by \`node bench/jsx/hard-cases/fuzz.js --seed=${seed} --count=${count} --mutate=${mutateRate}${tabs ? ' --tabs' : ''}\`. Random JSX (about ${Math.round((1 - mutateRate) * 100)}% valid by construction, the rest with one random character edit) is lowered by Porffor's parser and by Bun, and the resulting element trees are compared.`, '');
L.push('| outcome | count |', '|---|--:|');
for (const [ k, v ] of Object.entries(cats).sort()) L.push(`| ${k} | ${v} |`);
L.push('');
const code = s => '`' + String(s).replaceAll('`', "'").replaceAll('\n', '\\n').replaceAll('|', '\\|') + '`';
const show = (title, cat, extra) => {
  const rs = results.filter(r => r.cat === cat).sort((a, b) => a.jsx.length - b.jsx.length).slice(0, 8);
  if (!rs.length) return;
  L.push(`## ${title} (${cats[cat]})`, '');
  for (const r of rs) {
    L.push(`- ${code(r.jsx)}${r.mutated ? ' (mutated)' : ''}`);
    extra(r).forEach(l => L.push(`  - ${l}`));
  }
  L.push('');
};
show('Different element trees', 'different-tree', r => [ `Porffor: ${code(r.porf.value.slice(0, 300))}`, `Bun: ${code(r.bun.value.slice(0, 300))}` ]);
show('Stray `>` or `}` in text (Porffor rejects like Babel and tsc, Bun accepts)', 'strict-text', r => [ `Porffor: ${code(r.porf.error)}` ]);
show('Porffor accepts, Bun rejects', 'porffor-accepts-only', r => [ `Bun: ${code(r.bun.error)}` ]);
show('Bun accepts, Porffor rejects', 'bun-accepts-only', r => [ `Porffor: ${code(r.porf.error)}` ]);
show('Porffor crashes (not a SyntaxError)', 'porffor-crash', r => [ `Porffor: ${code(r.porf.error)}`, `Bun: ${r.bun.ok ? 'accepted' : code(r.bun.error)}` ]);
fs.writeFileSync(path.join(here, 'results', 'fuzz.md'), L.join('\n'));
fs.writeFileSync(path.join(here, 'results', 'fuzz.json'), JSON.stringify({ seed, count, mutateRate, cats, results: results.filter(r => ![ 'same', 'both-reject', 'skipped', 'bun-picky' ].includes(r.cat)) }, null, 1));
console.log(Object.entries(cats).sort().map(([ k, v ]) => `${k}: ${v}`).join('  '));
console.log('wrote ' + path.join(here, 'results', 'fuzz.md'));
