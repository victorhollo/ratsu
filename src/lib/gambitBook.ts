// Gambit sparring and own-game stats: the bot answers from the gambit's course lines (both sides),
// weighted by how many lines go on with each move, and the engine takes over when the book ends.
import { courseById, parseLine } from '../data/openingCourses';
import { GAMBITS, gambitById, type Gambit } from '../data/gambits';
import type { StoredGame } from './storage';

const books = new Map<string, Map<string, Map<string, number>>>();

function bookOf(g: Gambit) {
  let b = books.get(g.id);
  if (b) return b;
  b = new Map();
  for (const id of [g.play, g.refute]) {
    for (const l of courseById(id)?.lines ?? []) {
      const { moves } = parseLine(l.pgn);
      moves.forEach((san, i) => {
        const k = moves.slice(0, i).join(' ');
        const next = b!.get(k) ?? new Map<string, number>();
        next.set(san, (next.get(san) ?? 0) + 1);
        b!.set(k, next);
      });
    }
  }
  books.set(g.id, b);
  return b;
}

/** A book move after `sans` (from the start position), or null when the lines end. */
export function gambitBookMove(id: string, sans: string[]): string | null {
  const g = gambitById(id);
  if (!g) return null;
  const next = bookOf(g).get(sans.join(' '));
  if (!next?.size) return null;
  const all = [...next.entries()];
  let r = Math.random() * all.reduce((n, [, c]) => n + c, 0);
  for (const [san, c] of all) if ((r -= c) < 0) return san;
  return all[0][0];
}

export interface GambitStat {
  /** games where you were the gambit side */
  played: number;
  faced: number;
  w: number;
  d: number;
  l: number;
  /** your average win chance after move 15, % (games that got that far) */
  wp15?: number;
}

const res = (result: string, me: 'w' | 'b') => (result === '1/2-1/2' ? 'd' : result === (me === 'w' ? '1-0' : '0-1') ? 'w' : result === '1-0' || result === '0-1' ? 'l' : null);

/** Your games that started with each gambit. */
export function gambitStats(games: StoredGame[]): Map<string, GambitStat> {
  const out = new Map<string, GambitStat>();
  const wp: Record<string, number[]> = {};
  for (const sg of games) {
    const me = sg.summary.userColor;
    const a = sg.analysis;
    if (!me || !a.plies.length || !a.startFen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')) continue;
    const sans = a.plies.map((p) => p.san).join(' ') + ' ';
    for (const g of GAMBITS) {
      if (!sans.startsWith(g.start + ' ')) continue;
      const s = out.get(g.id) ?? { played: 0, faced: 0, w: 0, d: 0, l: 0 };
      if (me === g.side) s.played++;
      else s.faced++;
      const r = res(sg.summary.result, me);
      if (r) s[r]++;
      const p = a.plies[29];
      if (p) (wp[g.id] ??= []).push(p.color === me ? p.wpAfter : 100 - p.wpAfter);
      out.set(g.id, s);
    }
  }
  for (const [id, s] of out) if (wp[id]?.length) s.wp15 = Math.round(wp[id].reduce((x, y) => x + y, 0) / wp[id].length);
  return out;
}
