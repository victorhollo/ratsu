// Motivation: the review streak, personal records, the weekly challenge and the before/after card.
import { activity, localDay, reviewDays, type Act } from './activity';
import { typeCounts, TYPE_INFO, type MistakeType } from './mistakeTypes';
import { createLocalStore, type StoredGame } from './storage';
import { weekStart } from './weekly';

/** Days in a row with review done, ending today (or yesterday while today is still open). */
export function reviewStreak(days: string[], now = new Date()): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(localDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(localDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Longest run of consecutive days ever. */
export function bestStreak(days: string[]): number {
  const ts = [...new Set(days)].map((k) => new Date(k + 'T12:00:00').getTime()).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  ts.forEach((t, i) => {
    run = i && Math.round((t - ts[i - 1]) / 864e5) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export interface Records {
  /** wins in a row against bots right now */
  winRun: number;
  winBest: number;
  /** strongest bot beaten (Elo) */
  topBot: number;
  /** fewest own moves to mate a bot from the start */
  fastestMate: number;
  /** campaign bosses beaten */
  bosses: number;
  /** wins with a gambit (sparring or a gambit opening) */
  gambitWins: number;
}
export const records = createLocalStore<Records>('ratsu.records', { winRun: 0, winBest: 0, topBot: 0, fastestMate: 0, bosses: 0, gambitWins: 0 });

/** Updates the records after a finished game against a bot (not endgame drills). */
export function recordBotGame(r: Records, x: { won: boolean; draw: boolean; elo: number; mateMoves?: number; boss?: boolean; gambit?: boolean }): Records {
  const winRun = x.won ? r.winRun + 1 : x.draw ? r.winRun : 0;
  return {
    ...r,
    winRun,
    winBest: Math.max(r.winBest, winRun),
    topBot: x.won ? Math.max(r.topBot, x.elo) : r.topBot,
    fastestMate: x.won && x.mateMoves ? (r.fastestMate ? Math.min(r.fastestMate, x.mateMoves) : x.mateMoves) : r.fastestMate,
    bosses: r.bosses + (x.won && x.boss ? 1 : 0),
    gambitWins: r.gambitWins + (x.won && x.gambit ? 1 : 0),
  };
}

export interface Challenge {
  id: string;
  title: string;
  desc: string;
  goal: number;
  to: string;
  /** progress this week */
  count: (acts: Act[], days: string[], from: number) => number;
}

const inWeek = (acts: Act[], from: number, f: (a: Act) => boolean) => acts.filter((a) => a.t >= from && a.t < from + 7 * 864e5 && f(a)).length;

export const CHALLENGES: Challenge[] = [
  { id: 'gambiitti', title: 'Gambiittiviikko', desc: 'Voita 3 peliä gambiitilla.', goal: 3, to: 'gambiitit', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'win' && x.d === 'gambit') },
  { id: 'kertaus', title: 'Kertausviikko', desc: 'Kertaa viitenä päivänä.', goal: 5, to: 'kertaus', count: (_, d, f) => d.filter((k) => { const t = new Date(k + 'T12:00:00').getTime(); return t >= f && t < f + 7 * 864e5; }).length },
  { id: 'loppupeli', title: 'Loppupeliviikko', desc: 'Onnistu 5 loppupeliharjoituksessa.', goal: 5, to: 'loppupelit', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'win' && x.d === 'endgame') },
  { id: 'avaus', title: 'Avausviikko', desc: 'Harjoittele 20 avauslinjaa.', goal: 20, to: 'avaukset', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'line') },
  { id: 'pelit', title: 'Peliviikko', desc: 'Voita 5 peliä konetta vastaan.', goal: 5, to: 'pelaa', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'win' && (x.d === 'bot' || x.d === 'gambit' || x.d === 'boss')) },
  { id: 'strategia', title: 'Strategiaviikko', desc: 'Tee 15 strategiaharjoitusta.', goal: 15, to: 'strategia', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'drill' && x.d === 'strategia') },
  { id: 'arviot', title: 'Arviointiviikko', desc: 'Käy läpi 5 omaa peliä.', goal: 5, to: 'analyysi', count: (a, _, f) => new Set(a.filter((x) => x.k === 'review' && x.t >= f && x.t < f + 7 * 864e5).map((x) => x.d)).size },
  { id: 'pomo', title: 'Pomoviikko', desc: 'Voita yksi kampanjan pomo.', goal: 1, to: 'kampanja', count: (a, _, f) => inWeek(a, f, (x) => x.k === 'win' && x.d === 'boss') },
];

/** This week's challenge: one theme a week, in turn. */
export function weekChallenge(now = new Date()): { c: Challenge; from: number } {
  const from = weekStart(now);
  const n = Math.floor((from + 4 * 864e5) / (7 * 864e5));
  return { c: CHALLENGES[((n % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length], from };
}
export const challengeProgress = (now = new Date()) => {
  const { c, from } = weekChallenge(now);
  return { c, v: Math.min(c.goal, c.count(activity.get(), reviewDays.get(), from)) };
};

export interface BeforeAfter {
  type: MistakeType;
  /** one in this many games had the mistake (Infinity = none) */
  was: number;
  now: number;
  games: [number, number];
}

/** The mistake that fell the most: the 30 days before last month against the last 30 days. */
export function beforeAfter(games: StoredGame[], now = Date.now()): BeforeAfter | null {
  const M = 30 * 864e5;
  const a = typeCounts(games, now - 2 * M, now - M);
  const b = typeCounts(games, now - M, now + 1);
  if (a.games < 3 || b.games < 3) return null;
  let best: BeforeAfter | null = null;
  let gain = 0;
  for (const type of Object.keys(TYPE_INFO) as MistakeType[]) {
    const ra = (a.counts[type] ?? 0) / a.games;
    const rb = (b.counts[type] ?? 0) / b.games;
    if (ra < 0.2 || rb >= ra * 0.8) continue;
    if (ra - rb > gain) {
      gain = ra - rb;
      best = { type, was: 1 / ra, now: rb ? 1 / rb : Infinity, games: [a.games, b.games] };
    }
  }
  return best;
}

/** "joka 2. pelissä" / "ei kertaakaan" */
export const everyNth = (n: number) => (n === Infinity ? 'ei kertaakaan' : n <= 1.15 ? 'joka pelissä' : `joka ${Math.round(n)}. pelissä`);
