// Validates every opening course line with chess.js (run: npm run check-content)
import { Chess } from 'chess.js';
import { COURSES, parseLine, promptFor, sideOf, summaryOf } from '../src/data/openingCourses.ts';

let bad = 0;
let total = 0;
for (const c of COURSES) {
  for (const l of c.lines) {
    total++;
    const { moves } = parseLine(l.pgn);
    const g = new Chess();
    for (let i = 0; i < moves.length; i++) {
      try {
        g.move(moves[i]);
      } catch {
        bad++;
        console.log(`✗ ${c.id}/${l.id}: illegal move #${i + 1} "${moves[i]}" after ${moves.slice(0, i).join(' ')}`);
        break;
      }
    }
    // trainer texts: every move of the trained side needs a short "why", every line closing words
    const { comments } = parseLine(l.pgn);
    const text = (msg) => {
      bad++;
      console.log(`✗ ${c.id}/${l.id}: ${msg}`);
    };
    moves.forEach((m, i) => {
      if ((i % 2 ? 'b' : 'w') !== sideOf(c, l)) return;
      const why = promptFor(c, moves, i);
      if (!why) text(`no text for move #${i + 1} ${m}`);
      else if (why.length + (comments[i - 1]?.length ?? 0) > 112) text(`too long before ${m}: ${why.length} + ${comments[i - 1]?.length ?? 0}`);
    });
    const end = moves.length - 1;
    if (!summaryOf({ moves, comments })) text('no closing words');
    else if ((end % 2 ? 'b' : 'w') === sideOf(c, l) && !comments[end].includes('|')) text('last move needs {why | closing words}');
    const last = moves[moves.length - 1];
    if (last?.endsWith('#') && !g.isCheckmate()) console.log(`✗ ${c.id}/${l.id}: ends with # but not mate`);
  }
}
console.log(`${total - bad}/${total} lines OK`);

// Perusteet: every task position is legal, every listed answer is a legal move, every token can be met
const { BASICS, answers } = await import('../src/data/basics.ts');
let bbad = 0;
for (const l of BASICS) {
  if (l.tasks.length !== 3) { bbad++; console.log(`✗ perusteet/${l.id}: ${l.tasks.length} tehtävää, pitää olla 3`); }
  for (const t of l.tasks) {
    let g;
    try { g = new Chess(t.fen); } catch (e) { bbad++; console.log(`✗ perusteet/${l.id}: laiton asema ${t.fen}`); continue; }
    const legal = g.moves();
    for (const o of t.ok) {
      const hit = ['#', '+', 'x'].includes(o) ? legal.some((m) => answers({ ...t, ok: [o] }, m)) : legal.includes(o);
      if (!hit) { bbad++; console.log(`✗ perusteet/${l.id}: "${o}" ei käy asemassa ${t.fen} (lailliset: ${legal.join(' ')})`); }
    }
  }
}
console.log(bbad ? `${bbad} perustevirhettä` : `Perusteet OK (${BASICS.length} oppituntia)`);
bad += bbad;

// Sanasto: every glossary position is legal
const { GLOSSARY } = await import('../src/data/glossary.ts');
let gbad = 0;
for (const t of GLOSSARY) try { new Chess(t.fen); } catch { gbad++; console.log(`✗ sanasto/${t.word}: laiton asema ${t.fen}`); }
console.log(gbad ? `${gbad} sanastovirhettä` : `Sanasto OK (${GLOSSARY.length} sanaa)`);
bad += gbad;

// Vocabulary (docs/sanasto.md): banned words in visible strings, and short buttons.
import('node:fs').then(({ readFileSync, readdirSync, statSync }) => {
  const BANNED = [/pulm/i, /arvioint/i, /katselmo/i, /muistikort/i, /blunderi/i];
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = `${d}/${f}`; if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) files.push(p); } };
  walk(new URL('../src', import.meta.url).pathname);
  let vbad = 0;
  for (const f of files) {
    const src = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    // visible text: string literals with a space or a capital letter, and JSX text
    const texts = [...src.matchAll(/'([^'\n]{3,})'|"([^"\n]{3,})"|`([^`\n]{3,})`|>([^<>{}\n]{3,})</g)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4]).filter((t) => /[A-ZÄÖ ]/.test(t) && !/^[\w./:-]+$/.test(t));
    for (const t of texts) for (const b of BANNED) if (b.test(t)) { vbad++; console.log(`✗ sanasto ${f.split('/src/')[1]}: "${t.trim().slice(0, 50)}" (${b.source})`); }
    for (const m of src.matchAll(/<(?:button|Go)\b(?:=>|[^>])*>([^<{]+)<\/(?:button|Go)>/g)) {
      const words = m[1].trim().split(/\s+/).filter(Boolean);
      if (words.length > 4) { vbad++; console.log(`✗ liian pitkä nappi ${f.split('/src/')[1]}: "${m[1].trim()}"`); }
    }
  }
  console.log(vbad ? `${vbad} sanastovirhettä (docs/sanasto.md)` : 'Sanasto OK');
  process.exit(bad || vbad ? 1 : 0);
});
