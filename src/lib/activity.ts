// Lightweight log of training done in the app, used to tick off the daily plan automatically.
import { createLocalStore } from './storage';

export type ActKind = 'drill' | 'line' | 'play' | 'review' | 'rush' | 'card' | 'win';
export interface Act {
  t: number;
  k: ActKind;
  /** course id for 'line', game id for 'review', 'fen' for a game played from a set position; for 'win': 'bot' | 'endgame' | 'gambit' | 'boss' */
  d?: string;
}

const KEEP_MS = 45 * 864e5;
export const activity = createLocalStore<Act[]>('ratsu.activity', []);

export function logActivity(k: ActKind, d?: string) {
  const now = Date.now();
  activity.set((a) => [...a.filter((x) => x.t >= now - KEEP_MS), { t: now, k, d }]);
  if (k === 'card') {
    const day = localDay(new Date(now));
    reviewDays.set((ds) => (ds.includes(day) ? ds : [...ds, day].slice(-800)));
  }
}

/** "2026-12-11" in local time. */
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Days with at least one review card done: the streak counts these, not visits. */
export const reviewDays = createLocalStore<string[]>('ratsu.reviewDays', []);

/** Local midnight of the current day. */
export const dayStart = (d = new Date()) => new Date(d).setHours(0, 0, 0, 0);
