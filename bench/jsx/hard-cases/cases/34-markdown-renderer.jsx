// a markdown to JSX renderer: regex heavy inline parsing (named groups, lazy quantifiers, global exec loops, replace callbacks), recursive blocks
const N = 100;

const source = [
  '# Title with *emphasis* and `code`',
  '',
  'A paragraph with **bold**, _italic_, `inline <code>` and a [link](http://example.com/a?b=1&c=2 "T").',
  'Second line of the same paragraph & more <tags>.',
  '',
  '- item one',
  '- item **two**',
  '  - nested is not supported, plain text',
  '- item three',
  '',
  '1. first',
  '2. second',
  '',
  '> quoted *text*',
  '> continues',
  '',
  '```js',
  'const x = "<not parsed>" && *stars*;',
  '```',
  '',
  '---',
  '',
  '### Final heading',
].join('\n');

const inline = (text, keyBase) => {
  const out = [];
  const re = /(?<code>`[^`]+`)|(?<strong>\*\*[^*]+\*\*)|(?<em>[*_][^*_]+[*_])|\[(?<label>[^\]]+)\]\((?<href>[^)\s]+)(?:\s+"(?<title>[^"]*)")?\)/g;
  let last = 0, m, n = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const g = m.groups;
    const key = keyBase + '-' + n++;
    if (g.code) out.push(<code key={key}>{g.code.slice(1, -1)}</code>);
    else if (g.strong) out.push(<strong key={key}>{g.strong.slice(2, -2)}</strong>);
    else if (g.em) out.push(<em key={key}>{g.em.slice(1, -1)}</em>);
    else out.push(<a key={key} href={g.href} title={g.title}>{g.label}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const parseBlocks = md => {
  const lines = md.split('\n');
  const blocks = [];
  let k = 0;
  while (k < lines.length) {
    const line = lines[k];
    let m;
    if (line.trim() === '') { k++; continue; }
    if ((m = /^(#{1,6})\s+(.*)$/.exec(line))) { blocks.push({ t: 'h', level: m[1].length, text: m[2] }); k++; continue; }
    if (/^---+$/.test(line)) { blocks.push({ t: 'hr' }); k++; continue; }
    if (line.startsWith('```')) {
      const lang = line.slice(3); const body = [];
      k++;
      while (k < lines.length && !lines[k].startsWith('```')) body.push(lines[k++]);
      k++;
      blocks.push({ t: 'code', lang, text: body.join('\n') });
      continue;
    }
    if (/^[-*]\s/.test(line)) {
      const items = [];
      while (k < lines.length && /^\s*[-*]\s/.test(lines[k])) items.push(lines[k++].replace(/^\s*[-*]\s/, ''));
      blocks.push({ t: 'ul', items }); continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (k < lines.length && /^\d+\.\s/.test(lines[k])) items.push(lines[k++].replace(/^\d+\.\s/, ''));
      blocks.push({ t: 'ol', items }); continue;
    }
    if (line.startsWith('>')) {
      const body = [];
      while (k < lines.length && lines[k].startsWith('>')) body.push(lines[k++].replace(/^>\s?/, ''));
      blocks.push({ t: 'quote', text: body.join(' ') }); continue;
    }
    const para = [];
    while (k < lines.length && lines[k].trim() !== '' && !/^(#|---|```|[-*]\s|\d+\.\s|>)/.test(lines[k])) para.push(lines[k++]);
    blocks.push({ t: 'p', text: para.join(' ') });
  }
  return blocks;
};

const Block = ({ b, i }) => {
  switch (b.t) {
    case 'h': { const H = 'h' + b.level; return <H>{inline(b.text, 'h' + i)}</H>; }
    case 'p': return <p>{inline(b.text, 'p' + i)}</p>;
    case 'ul': return <ul>{b.items.map((it, n) => <li key={n}>{inline(it, 'u' + n)}</li>)}</ul>;
    case 'ol': return <ol>{b.items.map((it, n) => <li key={n}>{inline(it, 'o' + n)}</li>)}</ol>;
    case 'quote': return <blockquote>{inline(b.text, 'q' + i)}</blockquote>;
    case 'code': return <pre data-lang={b.lang}><code>{b.text}</code></pre>;
    default: return <hr />;
  }
};

const view = i => (
  <article>
    {parseBlocks(source).map((b, n) => <Block key={n} b={b} i={n} />)}
  </article>
);
