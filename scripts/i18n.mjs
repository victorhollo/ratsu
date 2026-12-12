// Translation check. Collects every T('…') and T`…` text in src and every prose string in the data modules
// wrapped in tr(), and compares them with src/i18n/en.json.
// Usage: node scripts/i18n.mjs            counts; exit 1 if en.json has keys nothing uses
//        node scripts/i18n.mjs --missing  also writes the untranslated texts to .tmp/i18n-missing.json
//        node scripts/i18n.mjs --find     lists Finnish-looking strings that are not wrapped yet
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { keyOf, lex } from './i18n-lex.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const args = new Set(process.argv.slice(2));
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) files.push(p); } };
walk(join(ROOT, 'src'));

const FI = /[äöÄÖ]|\b(ja|on|ei|tai|kun|jos|että|sinun|siirto|peli|pelit|tehtävä|nappula|kuningas|torni|sotilas|musta|valkea|oikein|väärin|valmis|seuraava|aloita|näytä|avaa)\b/i;
const keys = new Map(); // key → first file
const found = [];
for (const f of files) {
  if (f.includes('/i18n/') || f.endsWith('lib/i18n.ts')) continue;
  const src = readFileSync(f, 'utf8');
  for (const tok of lex(src)) {
    if (tok.tagged) { const k = keyOf(tok); if (!keys.has(k)) keys.set(k, f.slice(ROOT.length)); continue; }
    if (!args.has('--find')) continue;
    const text = tok.kind === 'str' ? tok.raw : tok.parts.join(' ');
    if (!FI.test(text) || !/[a-zäö]{2}/i.test(text)) continue;
    const line = src.slice(0, tok.start).split('\n').length;
    const ctx = src.slice(src.lastIndexOf('\n', tok.start) + 1, tok.start);
    if (/^\s*import |console\.|throw new|\bkey=|className=/.test(ctx)) continue;
    found.push(`${f.slice(ROOT.length)}:${line}  ${text.slice(0, 90)}`);
  }
}

// data modules: prose strings inside tr(...) exports (collected by running the module)
const DATA = JSON.parse(readFileSync(join(ROOT, 'scripts/i18n-data.json'), 'utf8'));
const prose = (s) => /[a-zäö]{2}/i.test(s) && /\s/.test(s.trim()) || /[äö]/i.test(s);
for (const [mod, names] of Object.entries(DATA)) {
  const m = await import(join(ROOT, mod));
  const seen = new Set();
  const w = (x) => { if (typeof x === 'string') { if (prose(x) && !keys.has(x)) keys.set(x, mod); } else if (x && typeof x === 'object' && !seen.has(x)) { seen.add(x); Object.values(x).forEach(w); } };
  for (const n of names) w(m[n]);
}

const en = JSON.parse(readFileSync(join(ROOT, 'src/i18n/en.json'), 'utf8'));
const missing = [...keys.keys()].filter((k) => !(k in en));
const unused = Object.keys(en).filter((k) => !keys.has(k));
console.log(`Käännettäviä ${keys.size} · käännetty ${keys.size - missing.length} · puuttuu ${missing.length} · turhia ${unused.length}`);
if (unused.length) console.log('Turhia (ei käytössä):\n  ' + unused.slice(0, 20).join('\n  '));
if (args.has('--missing')) {
  mkdirSync(join(ROOT, '.tmp'), { recursive: true });
  const byFile = {};
  for (const k of missing) (byFile[keys.get(k)] ??= {})[k] = '';
  writeFileSync(join(ROOT, '.tmp/i18n-missing.json'), JSON.stringify(byFile, null, 1));
  console.log('→ .tmp/i18n-missing.json');
}
if (args.has('--find')) console.log(`Käärimättömiä ${found.length}:\n` + found.join('\n'));
process.exitCode = unused.length ? 1 : 0;
