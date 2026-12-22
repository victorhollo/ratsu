// Surprise training: the opponent leaves the course line (or the line runs out) and the game goes on from there.
import { Chess } from 'chess.js';
import { sideOf, type Course, type CourseLine } from '../data/openingCourses';
import { buildAnalysis, terminalEval, toStored, winPct, type Cls, type GameMeta, type PositionEval } from './analysis';
import { stepsOf } from './courses';
import type { EngineLine, EngineResult } from './engine';
import type { Explained } from './explain';
import { epd } from './openings';

/** Own moves in one exercise. */
export const LENGTH = 8;

export interface Spot {
  line: CourseLine;
  /** the opponent is to move after this many plies of the line */
  ply: number;
}

const START = new Chess().fen();
export const fenAt = (l: CourseLine, ply: number) => (ply ? stepsOf(l)[ply - 1].fen : START);
const turn = (ply: number) => (ply % 2 ? 'b' : 'w');

/** Positions of the lines where the opponent could do something else. The first moves are left out: they decide the opening. */
export function spots(c: Course, lines: CourseLine[]): Spot[] {
  const seen = new Set<string>();
  const out: Spot[] = [];
  for (const line of lines)
    for (let ply = 4; ply <= stepsOf(line).length; ply++) {
      if (turn(ply) === sideOf(c, line)) continue;
      const k = epd(fenAt(line, ply));
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ line, ply });
    }
  return out;
}

/** The moves the course knows in this position. */
export function bookMoves(c: Course, fen: string): Map<string, string> {
  const k = epd(fen);
  const out = new Map<string, string>();
  for (const l of c.lines) stepsOf(l).forEach((s, i) => epd(fenAt(l, i)) === k && out.set(s.uci, s.san));
  return out;
}

export interface Deviation {
  uci: string;
  /** win % the opponent gives away */
  loss: number;
}

/** A believable move outside the course. Small mistakes are a little more likely: punishing them is worth learning. */
export function pickDeviation(fen: string, lines: EngineLine[], book: Set<string>, rnd: () => number = Math.random): Deviation | null {
  if (!lines.length) return null;
  const me = fen.split(' ')[1] as 'w' | 'b';
  const best = winPct(lines[0].score, me);
  // nothing to learn from a game that is already decided
  if (best < 8 || best > 92) return null;
  const opts = lines
    .filter((l) => l.pv[0] && !book.has(l.pv[0]))
    .map((l) => ({ uci: l.pv[0], loss: Math.max(0, best - winPct(l.score, me)) }))
    .filter((o) => o.loss <= 25)
    .map((o) => ({ ...o, w: Math.exp(-o.loss / 12) * (o.loss >= 5 ? 1.6 : 1) }));
  let r = rnd() * opts.reduce((n, o) => n + o.w, 0);
  for (const { w, ...o } of opts) if ((r -= w) < 0) return o;
  return opts[0] ? { uci: opts[0].uci, loss: opts[0].loss } : null;
}

/** The opponent's next moves: usually good, sometimes a small slip, never a piece for nothing. A good exercise needs a real opponent. */
export function pickReply(fen: string, lines: EngineLine[], rnd: () => number = Math.random): string | null {
  const ls = lines.filter((l) => l.pv[0]);
  if (!ls.length) return null;
  const me = fen.split(' ')[1] as 'w' | 'b';
  const win = ls.map((l) => winPct(l.score, me));
  const best = Math.max(...win);
  const opts = ls.map((l, i) => ({ uci: l.pv[0], loss: best - win[i], w: Math.exp((win[i] - best) / 5) })).filter((o) => o.loss <= 12);
  let r = rnd() * opts.reduce((n, o) => n + o.w, 0);
  for (const o of opts) if ((r -= o.w) < 0) return o.uci;
  return opts[0].uci;
}

export const toEval = (r: EngineResult): PositionEval => ({ fen: r.fen, depth: r.depth, lines: r.lines.map(toStored) });
export { terminalEval };

/** Classifies one move from the evaluations before and after it. */
export function judge(before: PositionEval, after: PositionEval, uci: string, ply: number): Explained {
  const c = new Chess(before.fen);
  const inCheckBefore = c.inCheck();
  const legalCount = c.moves().length;
  const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const move = { san: m.san, uci, color: m.color, before: before.fen, after: c.fen(), captured: m.captured, from: m.from, to: m.to, inCheckBefore, legalCount };
  const g = { meta: {} as GameMeta, startFen: before.fen, moves: [move], clocks: [] };
  return { p: buildAnalysis(g, [before, after], before.depth, { ply, inBook: false }).plies[0], before, after };
}

/** good = carry on, soft = carry on with a remark, bad = take it back and try again */
export function verdict(cls: Cls): 'good' | 'soft' | 'bad' {
  if (cls === 'inaccuracy') return 'soft';
  return cls === 'mistake' || cls === 'blunder' || cls === 'miss' ? 'bad' : 'good';
}
