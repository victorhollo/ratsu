// Weekly report "Mitä opit": last full week (Mon–Sun) against the week before.
import type { Act } from './activity';
import { weekdayMon } from './goal';
import { typeCounts, type MistakeType } from './mistakeTypes';
import type { PuzzleStats } from './puzzles';
import type { StoredGame } from './storage';

export interface WeekReport {
  /** Monday 00:00 of the reported week */
  from: number;
  cards: number;
  lines: number;
  puzzles: number;
  /** puzzle rating change over the week, null without puzzles */
  rating: number | null;
  games: [number, number];
  /** mistake types: [week before, reported week], biggest first */
  types: { type: MistakeType; was: number; now: number }[];
}

export function weekStart(now = new Date(), back = 0): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - weekdayMon(now) - 7 * back);
  return d.getTime();
}

export function weekReport(games: StoredGame[], acts: Act[], puzzles: PuzzleStats, now = new Date()): WeekReport {
  const from = weekStart(now, 1);
  const to = weekStart(now);
  const prev = weekStart(now, 2);
  const inWeek = (t: number) => t >= from && t < to;
  const count = (k: Act['k']) => acts.filter((a) => a.k === k && inWeek(a.t)).length;
  // recent is newest first; r is the rating after the puzzle
  const solved = puzzles.recent.filter((r) => inWeek(r.ts));
  const before = puzzles.recent.find((r) => r.ts < from);
  const rating = solved.length ? solved[0].r - (before?.r ?? solved[solved.length - 1].r) : null;
  const a = typeCounts(games, prev, from);
  const b = typeCounts(games, from, to);
  const keys = new Set([...Object.keys(a.counts), ...Object.keys(b.counts)] as MistakeType[]);
  const types = [...keys]
    .map((type) => ({ type, was: a.counts[type] ?? 0, now: b.counts[type] ?? 0 }))
    .sort((x, y) => Math.max(y.was, y.now) - Math.max(x.was, x.now));
  return { from, cards: count('card'), lines: count('line'), puzzles: solved.length, rating, games: [a.games, b.games], types };
}

/** Anything to report at all. */
export const hasReport = (r: WeekReport) => r.cards + r.lines + r.puzzles + r.games[1] > 0;
