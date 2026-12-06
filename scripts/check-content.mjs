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
process.exit(bad ? 1 : 0);
