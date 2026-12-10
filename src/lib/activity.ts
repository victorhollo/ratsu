// Lightweight log of training done in the app, used to tick off the daily plan automatically.
import { createLocalStore } from './storage';

export type ActKind = 'drill' | 'line' | 'play' | 'review' | 'rush' | 'card';
export interface Act {
  t: number;
  k: ActKind;
  /** course id for 'line', game id for 'review', 'fen' for a game played from a set position */
  d?: string;
}

const KEEP_MS = 45 * 864e5;
export const activity = createLocalStore<Act[]>('ratsu.activity', []);

export function logActivity(k: ActKind, d?: string) {
  const now = Date.now();
  activity.set((a) => [...a.filter((x) => x.t >= now - KEEP_MS), { t: now, k, d }]);
}

/** Local midnight of the current day. */
export const dayStart = (d = new Date()) => new Date(d).setHours(0, 0, 0, 0);
