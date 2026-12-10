// Calculation drills: blindfold puzzles, "count to the end", candidate moves, and "no tactic here" positions.
import { Chess, type Square } from 'chess.js';
import type { Puzzle } from './puzzles';
import { createLocalStore } from './storage';

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** White's material minus Black's, in pawns. */
export function materialOf(fen: string): number {
  let m = 0;
  for (const ch of fen.split(' ')[0]) {
    const v = VAL[ch.toLowerCase()];
    if (v) m += ch === ch.toUpperCase() ? v : -v;
  }
  return m;
}

/** What the side to move can win by capturing on `sq` (static exchange, can always stop). */
export function see(fen: string, sq: string, depth = 0): number {
  if (depth > 8) return 0;
  const c = new Chess(fen);
  const target = c.get(sq as Square);
  if (!target) return 0;
  const caps = c.moves({ verbose: true }).filter((m) => m.to === sq && m.captured);
  if (!caps.length) return 0;
  // capture with the least valuable piece first
  caps.sort((a, b) => VAL[a.piece] - VAL[b.piece]);
  const m = caps[0];
  c.move(m);
  const gain = VAL[target.type] + (m.promotion ? VAL[m.promotion] - 1 : 0) - see(c.fen(), sq, depth + 1);
  return Math.max(0, gain);
}

/** Positions of a puzzle: [start, after the opponent's first move, …, end]. */
export function puzzleFens(p: Puzzle): string[] {
  const out = [p.fen];
  const c = new Chess(p.fen);
  for (const u of p.moves) {
    c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    out.push(c.fen());
  }
  return out;
}

export type EndBucket = 'mate' | 'q' | 'r' | 'm' | 'p' | '0';
export const BUCKETS: { id: EndBucket; label: string }[] = [
  { id: 'mate', label: 'Matti' },
  { id: 'q', label: 'Voitat kuningattaren verran (8+)' },
  { id: 'r', label: 'Voitat tornin verran (4–7)' },
  { id: 'm', label: 'Voitat kevyen upseerin (3)' },
  { id: 'p', label: 'Voitat sotilaan tai kaksi' },
  { id: '0', label: 'Et voita materiaalia' },
];

/** How a puzzle ends for the solver: mate, or the material won once the last exchange is over. */
export function endOutcome(p: Puzzle): { mate: boolean; net: number; bucket: EndBucket } {
  const fens = puzzleFens(p);
  const solver = p.fen.split(' ')[1] === 'w' ? 'b' : 'w';
  const sign = solver === 'w' ? 1 : -1;
  const last = fens[fens.length - 1];
  const mate = new Chess(last).isCheckmate();
  // the opponent may still take back on the last square
  const back = see(last, p.moves[p.moves.length - 1].slice(2, 4));
  const net = Math.round((materialOf(last) - materialOf(fens[1])) * sign - back);
  const bucket: EndBucket = mate ? 'mate' : net >= 8 ? 'q' : net >= 4 ? 'r' : net === 3 ? 'm' : net >= 1 ? 'p' : '0';
  return { mate, net, bucket };
}

/** The puzzle collects its win on the board (ends in mate, a capture or a promotion), so "what do you win" has a clear answer. */
export function endsClearly(p: Puzzle): boolean {
  if (p.moves.length < 4) return false;
  const fens = puzzleFens(p);
  const u = p.moves[p.moves.length - 1];
  const before = new Chess(fens[fens.length - 2]);
  const capture = !!before.get(u.slice(2, 4) as Square) || u.length === 5;
  const o = endOutcome(p);
  return o.mate || (capture && o.bucket !== '0');
}

/** Checks, captures and promotions: the moves to look at first. */
export function forcingMoves(fen: string): { san: string; uci: string }[] {
  return new Chess(fen)
    .moves({ verbose: true })
    .filter((m) => m.captured || m.promotion || /[+#]/.test(m.san))
    .filter((m) => !m.promotion || m.promotion === 'q')
    .map((m) => ({ san: m.san, uci: m.from + m.to + (m.promotion ?? '') }));
}

export interface CalcStats {
  /** blindfold: by depth (your moves in the solution) */
  blind: Record<string, { ok: number; n: number }>;
  end: { ok: number; n: number };
  cand: { found: number; total: number; n: number };
  quiet: { ok: number; n: number };
}
export const calcStats = createLocalStore<CalcStats>('ratsu.calc', {
  blind: {},
  end: { ok: 0, n: 0 },
  cand: { found: 0, total: 0, n: 0 },
  quiet: { ok: 0, n: 0 },
});

/** Your moves in a puzzle's solution. */
export const depthOf = (p: Puzzle) => p.moves.length / 2;

/** A puzzle near `rating` that fits `ok`, avoiding `seen`. */
export function pickWhere(list: Puzzle[], rating: number, ok: (p: Puzzle) => boolean, seen: Set<string>): Puzzle | null {
  for (const span of [150, 300, 600, 3000]) {
    const c = list.filter((p) => Math.abs(p.rating - rating) <= span && !seen.has(p.id) && ok(p));
    if (c.length) return c[Math.floor(Math.random() * c.length)];
  }
  return null;
}
