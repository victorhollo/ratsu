// Spaced repetition for everything worth remembering: own mistakes, course lines and failed puzzles.
// One queue, graded automatically from how the answer went (no "how well did you remember" buttons).
import { readJson } from './storage';
import { createLocalStore } from './storage';

export type CardType = 'mistake' | 'line' | 'puzzle' | 'rep' | 'endgame';
export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface CardState {
  t: CardType;
  /** next review, ms */
  due: number;
  /** interval in days the card is expected to be remembered for; 0 = still learning */
  stab: number;
  reps: number;
  lapses: number;
  /** last review, ms (0 = never) */
  last: number;
  added: number;
}

/** Keys: `m:<gameId>:<ply>`, `l:<courseId>:<lineId>`, `p:<puzzleId>`, `r:<side>:<position>` (own repertoire move), `e:<endgameId>` (endgame drill). */
export const srsStore = createLocalStore<Record<string, CardState>>('ratsu.srs', {});

export const DAY = 864e5;
const AGAIN_MS = 10 * 60e3;
export const DAILY_CAP = 30;
/** New mistake cards a day: a long batch import must not bury the reviews. */
export const NEW_PER_DAY = 10;
const SECONDS: Record<CardType, number> = { mistake: 30, puzzle: 45, line: 40, rep: 15, endgame: 150 };

export const typeOfKey = (k: string): CardType => (k[0] === 'm' ? 'mistake' : k[0] === 'l' ? 'line' : k[0] === 'r' ? 'rep' : k[0] === 'e' ? 'endgame' : 'puzzle');

/** The next state of a card after an answer. */
export function schedule(c: CardState | undefined, t: CardType, g: Grade, now = Date.now()): CardState {
  const cur: CardState = c ?? { t, due: now, stab: 0, reps: 0, lapses: 0, last: 0, added: now };
  if (g === 'again') {
    return { ...cur, due: now + AGAIN_MS, stab: cur.stab > 0 ? Math.max(1, cur.stab * 0.3) : 0, lapses: cur.lapses + 1, reps: cur.reps + 1, last: now };
  }
  let stab: number;
  if (cur.stab <= 0) stab = g === 'easy' ? 3 : 1;
  else {
    // a card remembered after a longer gap than planned has earned the longer gap
    const base = Math.max(cur.stab, cur.last ? (now - cur.last) / DAY : 0);
    stab = base * (g === 'hard' ? 1.2 : g === 'good' ? 2.5 : 3.5);
  }
  stab = Math.min(365, stab);
  return { ...cur, due: now + stab * DAY, stab, reps: cur.reps + 1, last: now };
}

export function grade(key: string, g: Grade, now = Date.now()) {
  srsStore.set((s) => ({ ...s, [key]: schedule(s[key], typeOfKey(key), g, now) }));
}

/** Adds a card if it is not there yet. */
export function addCard(key: string, due: number, now = Date.now()) {
  if (srsStore.get()[key]) return;
  srsStore.set((s) => ({ ...s, [key]: { t: typeOfKey(key), due, stab: 0, reps: 0, lapses: 0, last: 0, added: now } }));
}

export function removeCards(keys: string[]) {
  if (!keys.length) return;
  srsStore.set((s) => {
    const o = { ...s };
    for (const k of keys) delete o[k];
    return o;
  });
}

/** Grade from a mistake or puzzle answer: wrong, right after a miss, right, or right fast. */
export function gradeOf(ok: boolean, missed: boolean, ms: number): Grade {
  if (!ok) return 'again';
  if (missed) return 'hard';
  return ms < 8000 ? 'easy' : 'good';
}

const startOfDay = (now: number) => new Date(now).setHours(0, 0, 0, 0);

export interface QueueInput {
  /** existing mistake drill keys (`m:...`), newest games first */
  mistakes: string[];
  /** keys of lines and puzzles that still exist */
  valid: (key: string) => boolean;
  state?: Record<string, CardState>;
  now?: number;
}

/**
 * Today's queue: due cards (most overdue first) plus a few new mistakes, mixed by type,
 * at most DAILY_CAP minus what was already reviewed today.
 */
export function buildQueue({ mistakes, valid, state = srsStore.get(), now = Date.now() }: QueueInput): string[] {
  const today = startOfDay(now);
  const doneToday = Object.values(state).filter((c) => c.last >= today).length;
  const room = Math.max(0, DAILY_CAP - doneToday);
  const mset = new Set(mistakes);
  const due = Object.entries(state)
    .filter(([k, c]) => c.due <= now && (c.t === 'mistake' ? mset.has(k) : valid(k)))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([k]) => k);
  const newToday = Object.values(state).filter((c) => c.t === 'mistake' && c.added >= today && c.reps > 0).length;
  const fresh = mistakes.filter((k) => !state[k]).slice(0, Math.max(0, NEW_PER_DAY - newToday));
  // round-robin over the types so the session switches between kinds of thinking
  const by: Record<CardType, string[]> = { mistake: [], line: [], puzzle: [], rep: [], endgame: [] };
  for (const k of [...due, ...fresh]) by[typeOfKey(k)].push(k);
  const out: string[] = [];
  const order: CardType[] = ['mistake', 'line', 'puzzle', 'rep', 'endgame'];
  while (out.length < room && order.some((t) => by[t].length)) {
    for (const t of order) {
      const k = by[t].shift();
      if (k && out.length < room) out.push(k);
    }
  }
  return out;
}

export const minutesFor = (keys: string[]) => Math.max(1, Math.round(keys.reduce((s, k) => s + SECONDS[typeOfKey(k)], 0) / 60));

/** One-time move of the old Leitner boxes ('ratsu.drills') into the queue. */
export function migrateDrills() {
  if (Object.keys(srsStore.get()).length) return;
  const old = readJson<Record<string, { box: number; due: number; seen: number }>>('ratsu.drills', {});
  const BOX_DAYS = [0, 1, 3, 7, 16, 35];
  const s: Record<string, CardState> = {};
  for (const [k, v] of Object.entries(old)) {
    const stab = BOX_DAYS[v.box] ?? 0;
    s['m:' + k] = { t: 'mistake', due: v.due, stab, reps: v.seen, lapses: 0, last: stab ? v.due - stab * DAY : v.due, added: v.due };
  }
  if (Object.keys(s).length) srsStore.set(s);
}
