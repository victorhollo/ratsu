// Validates every opening course line with chess.js (run: npm run check-content)
import { Chess } from 'chess.js';
import { COURSES, parseLine } from '../src/data/openingCourses.ts';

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
    const last = moves[moves.length - 1];
    if (last?.endsWith('#') && !g.isCheckmate()) console.log(`✗ ${c.id}/${l.id}: ends with # but not mate`);
  }
}
console.log(`${total - bad}/${total} lines OK`);
process.exit(bad ? 1 : 0);
