// Opening courses: saved progress, the place where training was left, and lines as board positions.
import { Chess } from 'chess.js';
import { courseById, parseLine, sideOf, type Course, type CourseLine } from '../data/openingCourses';
import { createLocalStore } from './storage';
import { DAY, addCard, grade, srsStore } from './srs';

type Saved = Record<string, { learned?: boolean; practiced?: number; perfect?: number }>;
export const courseProgress = createLocalStore<Saved>('ratsu.courses', {});

const lkey = (c: Course, l: CourseLine) => `${c.id}:${l.id}`;
export const lineProgress = (c: Course, l: CourseLine, p = courseProgress.get()) => p[lkey(c, l)] ?? {};
export function isLearned(c: Course, l: CourseLine, p = courseProgress.get()) {
  const x = lineProgress(c, l, p);
  return !!x.learned || (x.practiced ?? 0) > 0;
}
export const courseDone = (c: Course, p = courseProgress.get()) => c.lines.filter((l) => isLearned(c, l, p)).length;

/** A line was played to its end; from memory or with the arrows. */
export function saveLine(c: Course, l: CourseLine, memory: boolean, clean: boolean) {
  courseProgress.set((p) => {
    const cur = p[lkey(c, l)] ?? {};
    const next = memory ? { ...cur, learned: true, practiced: (cur.practiced ?? 0) + 1, perfect: (cur.perfect ?? 0) + (clean ? 1 : 0) } : { ...cur, learned: true };
    return { ...p, [lkey(c, l)]: next };
  });
  // the line joins the review queue; a due line played from memory counts as its review
  const k = 'l:' + lkey(c, l);
  const card = srsStore.get()[k];
  if (!card) addCard(k, Date.now() + DAY);
  else if (memory && card.due <= Date.now()) grade(k, clean ? 'good' : 'hard');
}

/** Lines learned before the review queue existed join it, spread over the next days. */
export function backfillLineCards(all: Course[]) {
  const p = courseProgress.get();
  const s = srsStore.get();
  const now = Date.now();
  const add: typeof s = {};
  let i = 0;
  for (const c of all)
    for (const l of c.lines) {
      const k = 'l:' + lkey(c, l);
      if (!s[k] && isLearned(c, l, p)) add[k] = { t: 'line', due: now + (1 + (i++ % 5)) * DAY, stab: 0, reps: 0, lapses: 0, last: 0, added: now };
    }
  if (i) srsStore.set((x) => ({ ...add, ...x }));
}

export interface Step {
  san: string;
  uci: string;
  from: string;
  to: string;
  fen: string;
}
const stepCache = new Map<CourseLine, Step[]>();
export function stepsOf(l: CourseLine): Step[] {
  let s = stepCache.get(l);
  if (!s) {
    const c = new Chess();
    s = parseLine(l.pgn).moves.map((san) => {
      const m = c.move(san);
      return { san: m.san, uci: m.from + m.to + (m.promotion ?? ''), from: m.from, to: m.to, fen: c.fen() };
    });
    stepCache.set(l, s);
  }
  return s;
}

/** How many moves two lines share from the start. */
export function shared(a: CourseLine, b: CourseLine) {
  const x = stepsOf(a);
  const y = stepsOf(b);
  let n = 0;
  while (n < x.length && n < y.length && x[n].uci === y[n].uci) n++;
  return n;
}

/** Another line of the course in which `uci` is played here by the same side. */
export function otherLine(c: Course, l: CourseLine, ply: number, uci: string) {
  return c.lines.find((o) => o !== l && sideOf(c, o) === sideOf(c, l) && shared(o, l) >= ply && stepsOf(o)[ply]?.uci === uci);
}

export type Mode = 'learn' | 'review' | 'streak';
/** One line being trained. */
export interface Run {
  n: number;
  mode: Mode;
  line: string;
  ply: number;
  /** furthest move reached */
  far: number;
  /** the board is playing itself to this move */
  goal: number | null;
  /** mistakes and hints on this line */
  misses: number;
  /** review: lines left in this round (the first one is being played) and the finished ones, true = no mistakes */
  queue: string[];
  done: boolean[];
  /** lines that already came back once after a mistake */
  again: string[];
  /** streak: lines in a row; over = ended by a mistake */
  streak: number;
  over: boolean;
}
interface Place {
  t: number;
  run: Run;
  parked: Partial<Record<Mode, Run>>;
}
export const coursePlace = createLocalStore<Record<string, Place>>('ratsu.coursePlace', {});
export const courseBest = createLocalStore<Record<string, number>>('ratsu.courseBest', {});

const KEEP_MS = 12 * 36e5;
/** Where training was left: the exact move for half a day, after that the start of the same line. */
export function placeOf(c: Course): Place | null {
  const p = coursePlace.get()[c.id];
  if (!p?.run || !c.lines.some((l) => l.id === p.run.line)) return null;
  const ok = (r?: Run) => !!r && [r.line, ...r.queue].every((id) => c.lines.some((l) => l.id === id));
  if (!ok(p.run)) return null;
  const fresh = Date.now() - p.t < KEEP_MS;
  const parked = Object.fromEntries(Object.entries(p.parked ?? {}).filter(([, r]) => fresh && ok(r)));
  return fresh ? { ...p, parked } : { t: p.t, parked: {}, run: { ...p.run, ply: 0, far: 0, goal: null, misses: 0 } };
}

/** The course trained last, if something is left to continue. */
export function lastCourse(places = coursePlace.get()) {
  const [id] = Object.entries(places).sort((a, b) => b[1].t - a[1].t)[0] ?? [];
  return id ? courseById(id) : undefined;
}

const fenCache = new Map<string, string>();
/** Position after the course's first line (max 8 plies): the tile picture. */
export function courseFen(c: Course) {
  let f = fenCache.get(c.id);
  if (!f) {
    f = stepsOf(c.lines[0])[Math.min(8, stepsOf(c.lines[0]).length) - 1].fen;
    fenCache.set(c.id, f);
  }
  return f;
}
