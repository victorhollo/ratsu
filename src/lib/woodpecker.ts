// Woodpecker cycle: one fixed set of puzzles at your level, solved again and again, faster each time.
import type { Puzzle } from './puzzles';
import { createLocalStore } from './storage';

export const SET_SIZE = 100;
/** Time spent on one puzzle counts up to this (a break does not ruin the cycle time). */
const MAX_MS = 3 * 60 * 1000;

export interface Cycle {
  /** started (ms) */
  start: number;
  /** finished (ms) */
  end?: number;
  /** next puzzle in the set */
  idx: number;
  ok: number;
  /** solving time, capped per puzzle */
  ms: number;
}
export interface Woodpecker {
  ids: string[];
  rating: number;
  cycles: Cycle[];
}

export const woodpeckerStore = createLocalStore<Woodpecker | null>('ratsu.woodpecker', null);

/** Small seeded random, so a set is the same when rebuilt from the same seed. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/** SET_SIZE puzzles near `rating` (a little easier than your level: speed matters), sorted from easy to hard. */
export function makeSet(list: Puzzle[], rating: number, seed = Date.now()): string[] {
  const target = rating - 100;
  const r = rng(seed);
  for (const span of [150, 250, 400, 800, 5000]) {
    const pool = list.filter((p) => Math.abs(p.rating - target) <= span);
    if (pool.length < SET_SIZE && span < 5000) continue;
    const picked = [...pool]
      .map((p) => [p, r()] as const)
      .sort((a, b) => a[1] - b[1])
      .slice(0, SET_SIZE)
      .map(([p]) => p)
      .sort((a, b) => a.rating - b.rating);
    return picked.map((p) => p.id);
  }
  return [];
}

/** Target length of cycle `n` (1-based) in days: 14, 7, 4, 2, 1, … */
export const targetDays = (n: number) => Math.max(1, Math.round(14 / 2 ** (n - 1)));

export const startSet = (ids: string[], rating: number): Woodpecker => ({ ids, rating, cycles: [{ start: Date.now(), idx: 0, ok: 0, ms: 0 }] });

/** Records one answer in the current cycle. */
export function answer(w: Woodpecker, ok: boolean, ms: number, now = Date.now()): Woodpecker {
  const cycles = [...w.cycles];
  const c = cycles[cycles.length - 1];
  if (!c || c.end) return w;
  const idx = c.idx + 1;
  cycles[cycles.length - 1] = { ...c, idx, ok: c.ok + (ok ? 1 : 0), ms: c.ms + Math.min(MAX_MS, Math.max(0, ms)), end: idx >= w.ids.length ? now : undefined };
  return { ...w, cycles };
}

export const nextCycle = (w: Woodpecker, now = Date.now()): Woodpecker => ({ ...w, cycles: [...w.cycles, { start: now, idx: 0, ok: 0, ms: 0 }] });

/** "1 h 5 min" / "12 min" / "40 s" */
export function fmtMs(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

/** Calendar days a cycle took (or has taken so far). */
export const daysOf = (c: Cycle, now = Date.now()) => Math.max(1, Math.ceil(((c.end ?? now) - c.start) / 86400000));
