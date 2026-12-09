// Builds public/data/openings.json and public/data/puzzles.json from data-raw/
import fs from 'node:fs';
import path from 'node:path';
import { Chess } from 'chess.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const raw = (f) => path.join(root, 'data-raw', f);
const out = (f) => path.join(root, 'public', 'data', f);
const epd = (fen) => fen.split(' ').slice(0, 4).join(' ');

// --- Openings: EPD -> [eco, name]; longest line wins for same position
const openings = {};
for (const f of ['a', 'b', 'c', 'd', 'e']) {
  const lines = fs.readFileSync(raw(f + '.tsv'), 'utf8').trim().split('\n').slice(1);
  for (const line of lines) {
    const [eco, name, pgn] = line.split('\t');
    const c = new Chess();
    c.loadPgn(pgn);
    openings[epd(c.fen())] = [eco, name];
  }
}
fs.writeFileSync(out('openings.json'), JSON.stringify(openings));
console.log('openings', Object.keys(openings).length);

// --- Puzzles
const THEMES = ['fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'backRankMate', 'mateIn1', 'mateIn2',
  'mateIn3', 'hangingPiece', 'trappedPiece', 'deflection', 'attraction', 'sacrifice', 'clearance', 'interference',
  'intermezzo', 'xRayAttack', 'zugzwang', 'capturingDefender', 'smotheredMate', 'promotion', 'advancedPawn',
  'endgame', 'rookEndgame', 'pawnEndgame', 'quietMove', 'defensiveMove', 'exposedKing', 'kingsideAttack',
  'opening', 'middlegame', 'equality', 'crushing', 'short', 'long', 'oneMove', 'anastasiaMate', 'arabianMate',
  'hookMate', 'bodenMate', 'doubleBishopMate', 'dovetailMate', 'enPassant', 'underPromotion', 'castling',
  'queenEndgame', 'bishopEndgame', 'knightEndgame', 'queenRookEndgame', 'attackingF2F7', 'operaMate', 'killBoxMate', 'vukovicMate'];
const PER_BUCKET = 14, MIN = 400, MAX = 2800, STEP = 200;
const counts = {}; // theme|bucket -> n
const chosen = new Map();
const rows = fs.readFileSync(raw('puzzles_head.csv'), 'utf8').split('\n').slice(1);
for (const row of rows) {
  const p = row.split(',');
  if (p.length < 8) continue;
  const [id, fen, moves, rating, rd, pop, plays, themes] = p;
  const r = +rating;
  if (+pop < 85 || +plays < 300 || +rd > 85 || r < MIN || r >= MAX) continue;
  const bucket = Math.floor((r - MIN) / STEP);
  const ts = themes.split(' ');
  let take = false;
  for (const t of ts) {
    if (!THEMES.includes(t)) continue;
    const k = t + '|' + bucket;
    if ((counts[k] || 0) < PER_BUCKET) take = true;
  }
  if (!take) continue;
  for (const t of ts) { const k = t + '|' + bucket; counts[k] = (counts[k] || 0) + 1; }
  chosen.set(id, [id, fen, moves, r, ts.filter((t) => THEMES.includes(t)).join(' ')]);
}
const list = [...chosen.values()].sort((a, b) => a[3] - b[3]);
fs.writeFileSync(out('puzzles.json'), JSON.stringify(list));
const per = {};
for (const p of list) for (const t of p[4].split(' ')) per[t] = (per[t] || 0) + 1;
console.log('puzzles', list.length, JSON.stringify(per));
