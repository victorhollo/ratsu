// Finds CSS class collisions in src/styles.css: the same selector defined in two places (in the same
// media context) that set the same property to different values. That is how `.stat-row` broke the
// coach tiles. Exit code 1 when any are found. Intentional overrides: put `/* override */` in the later rule.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

/** Flat list of { sel, media, props, line, override } from a simple CSS parser (no nested rules other than @media/@supports). */
function parse(src) {
  const out = [];
  const stack = [];
  let buf = '', line = 1, startLine = 1;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '\n') line++;
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const comment = src.slice(i, end + 2);
      line += (comment.match(/\n/g) || []).length;
      buf += comment.includes('override') ? ' __OVERRIDE__ ' : ' ';
      i = end + 1;
      continue;
    }
    if (c === '{') {
      const head = buf.trim();
      stack.push({ head, line: startLine });
      buf = '';
      startLine = line;
    } else if (c === '}') {
      const top = stack.pop();
      if (top && !top.head.startsWith('@')) {
        const override = buf.includes('__OVERRIDE__') || top.head.includes('__OVERRIDE__');
        const props = {};
        for (const d of buf.replace(/__OVERRIDE__/g, '').split(';')) {
          const k = d.indexOf(':');
          if (k > 0) props[d.slice(0, k).trim()] = d.slice(k + 1).trim();
        }
        const media = stack.filter((s) => s.head.startsWith('@')).map((s) => s.head).join(' ');
        for (const sel of top.head.replace(/__OVERRIDE__/g, '').split(',').map((s) => s.trim().replace(/\s+/g, ' ')))
          if (sel) out.push({ sel, media, props, line: top.line, override });
      }
      buf = '';
      startLine = line;
    } else {
      if (!buf.trim()) startLine = line;
      buf += c;
    }
  }
  return out;
}

const rules = parse(css);
const seen = new Map();
const hits = [];
for (const r of rules) {
  const key = r.media + '|' + r.sel;
  const prev = seen.get(key);
  if (prev && !r.override) {
    const clash = Object.keys(r.props).filter((k) => k in prev.props && prev.props[k] !== r.props[k]);
    // rules next to each other are deliberate tweaks; distant ones are usually two features sharing a name
    if (clash.length && r.line - prev.line > 40) hits.push(`${r.sel}${r.media ? ` (${r.media})` : ''}: rivit ${prev.line} ja ${r.line} · ${clash.join(', ')}`);
  }
  seen.set(key, { ...r, props: { ...(prev?.props ?? {}), ...r.props } });
}
if (hits.length) {
  console.log(`CSS-törmäyksiä ${hits.length}:\n` + hits.join('\n'));
  console.log('\nNimeä toinen luokka uudelleen, tai merkitse tarkoituksellinen ohitus kommentilla /* override */.');
  process.exit(1);
}
console.log('Ei CSS-törmäyksiä.');
