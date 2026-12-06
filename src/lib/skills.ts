// Skill profile: an Elo-style estimate for the areas of play that can honestly be measured from the user's games.
//
// Calibration (175 engine-analysed public chess.com blitz/rapid games, both sides = 350 players rated 100–2800):
// for each area the typical pooled value at rating R was fitted ("curve"; the rate areas by weighted non-linear
// least squares on the rate itself, so averaging many games does not bias them low), and the per-game scatter around that curve
// was measured in Elo units ("sd"). A user's pooled value is mapped back to a rating through the curve, and
// its uncertainty is sd / √(games' worth). Areas are then shrunk towards the player's real rating in proportion
// to that uncertainty, so a few games never produce a confident number.
//
// Only own moves in contested positions (win chance 12–88 %) count: once a game is decided, move quality says
// little about strength. Endgame accuracy, time use and converting won positions showed no reliable link to
// rating in the calibration data, so they are not given an Elo.
import type { GameAnalysis, PlyAnalysis } from './analysis';
import type { Color } from './chessutil';
import { courseForOpening, userColorOf, type PlanAction, type Profile } from './coach';
import { currentRating, filterHistory, gameTime, mainPool, ratingHistory } from './goal';
import type { StoredGame } from './storage';

export type SkillKey = 'opening' | 'middlegame' | 'blunders' | 'tactics';
export const SKILL_KEYS: SkillKey[] = ['opening', 'middlegame', 'blunders', 'tactics'];

export const SKILL_INFO: Record<SkillKey, { label: string; what: string }> = {
  opening: { label: 'Avaukset', what: 'Siirtojesi tarkkuus avausvaiheessa heti kirjateorian jälkeen, kun peli on vielä tasainen.' },
  middlegame: { label: 'Keskipeli', what: 'Siirtojesi tarkkuus keskipelissä, kun peli on vielä ratkaisematta.' },
  blunders: { label: 'Huolellisuus', what: 'Möhläykset ja virheet tasaisissa asemissa – kuinka harvoin annat vastustajalle lahjoja.' },
  tactics: { label: 'Taktiikka', what: 'Kuinka usein ohitat pelissä taktisen iskun: matin, haarukan, kiinnityksen tai materiaalivoiton.' },
};

interface Model {
  /** typical value at rating r: a + b·r, on a log scale for error rates */
  a: number;
  b: number;
  log: boolean;
  /** per-game scatter around the curve, in Elo */
  sd: number;
  /** measured moves in a typical game (one "game's worth" of evidence) */
  perGame: number;
  /** fewest measured moves before the area is shown at all */
  min: number;
  /** how strongly the area tracks rating (Spearman ρ over 10-game groups in the calibration), weight in the overall estimate */
  rho: number;
}

// prettier-ignore
const MODEL: Record<SkillKey, Model> = {
  opening:    { a: 75.268, b: 0.00795, log: false, sd: 990, perGame: 7.8, min: 12, rho: 0.9 },
  middlegame: { a: 69.662, b: 0.0066, log: false, sd: 1252, perGame: 13.5, min: 20, rho: 0.82 },
  // (blunders + ½ mistakes) per 40 contested moves
  blunders:   { a: 1.7812, b: -0.000393, log: true, sd: 1457, perGame: 29.8, min: 40, rho: 0.83 },
  // missed tactical blows per 40 contested moves
  tactics:    { a: 0.9549, b: -0.00038, log: true, sd: 2121, perGame: 29.8, min: 40, rho: 0.63 },
};

const R_MIN = 100;
const R_MAX = 2800;
/** spread of a player's area ratings around their real rating (prior width) */
const TAU = 250;
const LOG_OFFSET = 0.5;

/** Typical raw value of an area at a rating. */
export function typicalAt(k: SkillKey, r: number): number {
  const m = MODEL[k];
  const y = m.a + m.b * r;
  return m.log ? Math.max(0, Math.exp(y) - LOG_OFFSET) : Math.min(100, y);
}

/** Rating whose typical value equals v. */
export function ratingFor(k: SkillKey, v: number): number {
  const m = MODEL[k];
  const y = m.log ? Math.log(Math.max(0, v) + LOG_OFFSET) : v;
  return Math.max(R_MIN, Math.min(R_MAX, (y - m.a) / m.b));
}

// ---------------------------------------------------------------- raw measurements

const CONTESTED: [number, number] = [12, 88];
const isMove = (p: PlyAnalysis) => p.cls !== 'book' && p.cls !== 'forced';
const contested = (p: PlyAnalysis) => isMove(p) && p.wpBefore >= CONTESTED[0] && p.wpBefore <= CONTESTED[1];
const isError = (p: PlyAnalysis) => p.cls === 'blunder' || p.cls === 'mistake' || p.cls === 'miss';
/** a missed tactical blow: an error tagged with a missed mate/fork/pin/skewer/material win */
const missedTactic = (p: PlyAnalysis) => isError(p) && p.tags.some((t) => t.startsWith('missed') && t !== 'missedChance');
const WIN = 75;

interface Sum {
  sum: number;
  n: number;
}

export interface GameStats {
  id: string;
  t: number;
  color: Color;
  moves: number;
  opening: Sum;
  middlegame: Sum;
  /** blunders + ½ mistakes over contested moves */
  blunders: Sum;
  tactics: Sum;
  /** the first own move from a clearly winning position (for "convert your advantage" practice) */
  winningAt?: PlyAnalysis;
  score: number;
}

export function gameStats(g: StoredGame): GameStats {
  const a: GameAnalysis = g.analysis;
  const me = userColorOf(g);
  const own = a.plies.filter((p) => p.color === me);
  const res = a.meta.result;
  const score = res === '1/2-1/2' || res === '*' ? 0.5 : res === (me === 'w' ? '1-0' : '0-1') ? 1 : 0;
  const z = () => ({ sum: 0, n: 0 });
  const st: GameStats = {
    id: g.summary.id, t: gameTime(g), color: me, moves: own.length,
    opening: z(), middlegame: z(), blunders: z(), tactics: z(), score,
  };
  for (const p of own) {
    if (!contested(p)) continue;
    if (p.phase === 'opening' || p.phase === 'middlegame') {
      st[p.phase].sum += p.accuracy;
      st[p.phase].n++;
    }
    st.blunders.sum += p.cls === 'blunder' ? 1 : p.cls === 'mistake' ? 0.5 : 0;
    st.blunders.n++;
    st.tactics.sum += missedTactic(p) ? 1 : 0;
    st.tactics.n++;
  }
  if (res !== '*') st.winningAt = own.find((p) => p.wpBefore >= WIN);
  return st;
}

interface Measured {
  /** pooled raw value (accuracy %, or errors per 40 contested moves) */
  v: number;
  /** evidence in games' worth */
  n: number;
  /** rating the value corresponds to, before shrinkage */
  elo: number;
  /** standard error of that rating */
  se: number;
}

function measure(k: SkillKey, gs: GameStats[]): Measured | null {
  const m = MODEL[k];
  const sum = gs.reduce((s, g) => s + g[k].sum, 0);
  const n = gs.reduce((s, g) => s + g[k].n, 0);
  if (n < m.min) return null;
  const v = m.log ? (sum / n) * 40 : sum / n;
  const games = n / m.perGame;
  return { v, n: games, elo: ratingFor(k, v), se: m.sd / Math.sqrt(games) };
}

/** Inverse-variance mean of the areas. Areas come from the same games, so the error is inflated for that. */
function combine(ms: Partial<Record<SkillKey, Measured>>): { elo: number; se: number } | undefined {
  let s = 0;
  let w = 0;
  for (const k of SKILL_KEYS) {
    const e = ms[k];
    if (!e) continue;
    const wk = MODEL[k].rho / (e.se * e.se);
    s += e.elo * wk;
    w += wk;
  }
  if (!w) return undefined;
  const plain = Object.values(ms).reduce((acc, e) => acc + 1 / (e!.se * e!.se), 0);
  // 1.6: the inflation that made ± match the real error of 30-game estimates in the calibration
  return { elo: s / w, se: 1.6 / Math.sqrt(plain) };
}

// ---------------------------------------------------------------- profile

export interface Skill {
  key: SkillKey;
  label: string;
  /** estimated Elo for the area (shrunk towards the player's level when the evidence is thin) */
  elo: number;
  /** ± margin (about 68 %), rounded */
  margin: number;
  /** evidence in games' worth */
  n: number;
  /** less than half of the estimate comes from the games themselves */
  low: boolean;
  /** raw value and what is typical at the player's level, formatted */
  value: string;
  typical: string;
  /** clear change vs the older half of the games (only when larger than the noise) */
  delta?: number;
  action: PlanAction;
  actionLabel: string;
}

export interface SkillProfile {
  skills: Skill[];
  /** level the games' move quality corresponds to */
  overall: number;
  margin: number;
  /** player's rating in their main pool, when known */
  actual?: number;
  /** where `actual` comes from, e.g. "Chess.com blitz" */
  actualLabel?: string;
  /** false when the actual rating is on another scale than the estimate (Lichess) */
  comparable: boolean;
  /** clear change in the overall estimate, newer half of the games vs older half */
  delta?: number;
  /** a trend could be measured (enough games), even if no clear change was found */
  trend: boolean;
  games: number;
}

const n1 = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

export function fmtValue(k: SkillKey, v: number, short = false): string {
  if (short) return k === 'opening' || k === 'middlegame' ? `${n1(v, 0)} %` : n1(v);
  switch (k) {
    case 'opening':
    case 'middlegame':
      return `${n1(v, 0)} %`;
    case 'blunders':
      return `${n1(v)} virhettä / 40 siirtoa`;
    case 'tactics':
      return `${n1(v)} ohitettua / 40 siirtoa`;
  }
}

const MISSED_THEME: [string, string][] = [
  ['missedFork', 'fork'], ['missedMate', 'mateIn2'], ['missedPin', 'pin'], ['missedSkewer', 'skewer'],
];

function actionFor(k: SkillKey, p: Profile | null): { action: PlanAction; label: string } {
  switch (k) {
    case 'opening': {
      const o = p?.openings.find((x) => courseForOpening(x.name));
      const id = (o && courseForOpening(o.name)) ?? 'periaatteet';
      return { action: { kind: 'course', id }, label: 'Avauskurssi' };
    }
    case 'middlegame':
      return { action: { kind: 'puzzles', theme: 'middlegame' }, label: 'Keskipelitehtävät' };
    case 'blunders':
      return { action: { kind: 'mistakes' }, label: 'Opi virheistäsi' };
    case 'tactics': {
      const w = p?.weaknesses.find((x) => MISSED_THEME.some(([t]) => t === x.key));
      const theme = w && MISSED_THEME.find(([t]) => t === w.key)![1];
      return { action: { kind: 'puzzles', theme }, label: 'Taktiikkatehtävät' };
    }
  }
}

function measureAll(gs: GameStats[]) {
  const out: Partial<Record<SkillKey, Measured>> = {};
  for (const k of SKILL_KEYS) {
    const m = measure(k, gs);
    if (m) out[k] = m;
  }
  return out;
}

/** Normal-normal posterior: the measurement pulled towards the prior by its uncertainty. */
const shrink = (e: number, se: number, prior: number, tau = TAU) => {
  const w = (tau * tau) / (tau * tau + se * se);
  return { elo: prior + w * (e - prior), w, se: Math.sqrt(1 / (1 / (se * se) + 1 / (tau * tau))) };
};

const round = (r: number, to = 10) => Math.round(r / to) * to;
const SOURCE_FI: Record<string, string> = { 'chess.com': 'Chess.com', lichess: 'Lichess' };
const TC_LABEL: Record<string, string> = { bullet: 'bullet', blitz: 'blitz', rapid: 'rapid', daily: 'kirje' };

export function buildSkills(games: StoredGame[], p: Profile | null): SkillProfile | null {
  const own = games.filter((g) => g.summary.userColor);
  if (own.length < 3) return null;
  const gs = own.map(gameStats).sort((a, b) => a.t - b.t);
  const ms = measureAll(gs);
  const all = combine(ms);
  if (!all) return null;

  // real rating from the most played pool; the estimate is on the chess.com blitz/rapid scale
  const hist = ratingHistory(own);
  const pool = mainPool(hist);
  const actual = pool ? currentRating(filterHistory(hist, pool.tc, pool.source)) : undefined;
  const comparable = !!pool && pool.source === 'chess.com' && (pool.tc === 'blitz' || pool.tc === 'rapid');
  const actualLabel = pool ? `${SOURCE_FI[pool.source] ?? pool.source} ${TC_LABEL[pool.tc]}`.trim() : undefined;
  // areas are pulled towards the player's level: the real rating when it is on the same scale, else the combined estimate
  const prior = comparable && actual ? actual : all.elo;

  // trend: newer half vs older half, reported only when it clearly exceeds the noise
  const half = Math.floor(gs.length / 2);
  const older = half >= 8 ? measureAll(gs.slice(0, half)) : null;
  const newer = half >= 8 ? measureAll(gs.slice(gs.length - half)) : null;
  const clear = (a?: Measured, b?: Measured) => {
    if (!a || !b) return undefined;
    const d = b.elo - a.elo;
    return Math.abs(d) > 1.5 * Math.hypot(a.se, b.se) ? round(d, 50) : undefined;
  };

  const skills: Skill[] = SKILL_KEYS.flatMap((k) => {
    const r = ms[k];
    if (!r) return [];
    const s = shrink(r.elo, r.se, prior);
    const { action, label } = actionFor(k, p);
    return [{
      key: k,
      label: SKILL_INFO[k].label,
      elo: round(s.elo),
      margin: round(s.se, 10),
      n: r.n,
      low: s.w < 0.5,
      value: fmtValue(k, r.v),
      typical: fmtValue(k, typicalAt(k, prior), true),
      delta: clear(older?.[k], newer?.[k]),
      action,
      actionLabel: label,
    }];
  });

  let delta: number | undefined;
  const a = older && combine(older);
  const b = newer && combine(newer);
  if (a && b && Math.abs(b.elo - a.elo) > 1.5 * Math.hypot(a.se, b.se)) delta = round(b.elo - a.elo, 50);

  return {
    skills,
    overall: round(all.elo, 50),
    margin: round(all.se, 50),
    actual,
    actualLabel,
    comparable,
    delta,
    trend: !!(a && b),
    games: gs.length,
  };
}

/** Weakest areas first, relative to the player's level; reliable areas before thin ones. */
export function weakest(sp: SkillProfile): Skill[] {
  return [...sp.skills].sort((a, b) => Number(a.low) - Number(b.low) || a.elo - b.elo);
}
