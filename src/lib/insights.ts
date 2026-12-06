// "Where you stand": one game's numbers compared with typical players of the same rating, or with your own games.
import { n1 } from './storage';
import type { GameAnalysis, Phase } from './analysis';
import type { Color } from './chessutil';
import { bench } from './goal';
import type { StoredGame } from './storage';

export type MetricKey = 'acc' | Phase | 'blunders' | 'mistakes';

export interface Metric {
  key: MetricKey;
  label: string;
  value: string;
  /** Share of comparison games this one beats, 0..1 (0.5 = typical). */
  q: number;
}

export const METRIC_LABEL: Record<MetricKey, string> = {
  acc: 'Tarkkuus',
  opening: 'Avaus',
  middlegame: 'Keskipeli',
  endgame: 'Loppupeli',
  blunders: 'Möhläykset',
  mistakes: 'Virheet',
};

const PHASES: Phase[] = ['opening', 'middlegame', 'endgame'];

/** Rating used for the comparison band: own rating from the PGN, else the opponent's, else "played like". */
export function bandRating(a: GameAnalysis, side: Color): number {
  const own = parseInt((side === 'w' ? a.meta.whiteElo : a.meta.blackElo) ?? '', 10);
  if (own >= 100) return own;
  const opp = parseInt((side === 'w' ? a.meta.blackElo : a.meta.whiteElo) ?? '', 10);
  if (opp >= 100) return opp;
  return a.rating[side];
}

export const bandOf = (r: number) => {
  const lo = Math.max(0, Math.floor(r / 200) * 200);
  return { lo, hi: lo + 199, mid: lo + 100 };
};

function erf(x: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
const normCdf = (x: number, mu: number, sd: number) => 0.5 * (1 + erf((x - mu) / (sd * Math.SQRT2)));

/** Share of players with MORE errors than k (ties count half), errors ~ Poisson(mean). */
function poissonBeat(k: number, mean: number) {
  let p = Math.exp(-mean);
  let below = 0;
  for (let i = 0; i < k; i++) {
    below += p;
    p *= mean / (i + 1);
  }
  return 1 - below - p / 2;
}

const clamp = (x: number) => Math.max(0.01, Math.min(0.99, x));

interface Raw {
  acc: number;
  phase: Partial<Record<Phase, number>>;
  phaseMoves: Partial<Record<Phase, number>>;
  blunders: number;
  mistakes: number;
  moves: number;
}

function raw(a: GameAnalysis, side: Color): Raw {
  const phaseMoves: Partial<Record<Phase, number>> = {};
  for (const p of a.plies) if (p.color === side) phaseMoves[p.phase] = (phaseMoves[p.phase] ?? 0) + 1;
  const c = a.counts[side];
  return {
    acc: a.accuracy[side],
    phase: a.phaseAcc[side],
    phaseMoves,
    blunders: c.blunder ?? 0,
    mistakes: (c.mistake ?? 0) + (c.miss ?? 0),
    moves: a.plies.filter((p) => p.color === side).length,
  };
}

const MIN_PHASE_MOVES = 3;

function metricsFrom(r: Raw, q: (k: MetricKey, v: number) => number): Metric[] {
  const out: Metric[] = [{ key: 'acc', label: METRIC_LABEL.acc, value: n1(r.acc), q: q('acc', r.acc) }];
  for (const ph of PHASES) {
    const v = r.phase[ph];
    if (v === undefined || (r.phaseMoves[ph] ?? 0) < MIN_PHASE_MOVES) continue;
    out.push({ key: ph, label: METRIC_LABEL[ph], value: `${Math.round(v)} %`, q: q(ph, v) });
  }
  out.push({ key: 'blunders', label: METRIC_LABEL.blunders, value: String(r.blunders), q: q('blunders', r.blunders) });
  out.push({ key: 'mistakes', label: METRIC_LABEL.mistakes, value: String(r.mistakes), q: q('mistakes', r.mistakes) });
  return out;
}

/** Compared with a model of typical players at `rating` (rough online averages). */
export function vsBand(a: GameAnalysis, side: Color, rating: number): Metric[] {
  const r = raw(a, side);
  const b = bench(rating);
  // phase numbers are plain move-accuracy means, which run higher than the game accuracy formula
  const phaseMean: Record<Phase, number> = {
    opening: Math.min(97, b.acc + 10),
    middlegame: Math.min(95, b.acc),
    endgame: Math.min(95, b.acc + 2),
  };
  const phaseSd: Record<Phase, number> = { opening: 9, middlegame: 11, endgame: 13 };
  const len = Math.max(0.5, Math.min(1.6, r.moves / 40));
  return metricsFrom(r, (k, v) => {
    if (k === 'acc') return clamp(normCdf(v, b.acc, 9));
    if (k === 'blunders') return clamp(poissonBeat(v, b.blunder * len));
    if (k === 'mistakes') return clamp(poissonBeat(v, (b.mistake + b.miss) * len));
    return clamp(normCdf(v, phaseMean[k], phaseSd[k]));
  });
}

/** Compared with the user's other analysed games (their own side in each). */
export function vsOwn(a: GameAnalysis, side: Color, games: StoredGame[], selfId: string): Metric[] {
  const others = games.filter((g) => g.summary.id !== selfId && g.summary.userColor).map((g) => raw(g.analysis, g.summary.userColor!));
  const r = raw(a, side);
  // accuracy within 2 points counts as a tie: tiny differences are noise, not a strength or weakness
  const share = (xs: number[], v: number, lowerIsBetter: boolean, tol = 0) => {
    if (!xs.length) return 0.5;
    let s = 0;
    for (const x of xs) s += Math.abs(x - v) <= tol ? 0.5 : (lowerIsBetter ? x > v : x < v) ? 1 : 0;
    return clamp(s / xs.length);
  };
  return metricsFrom(r, (k, v) => {
    if (k === 'acc') return share(others.map((o) => o.acc), v, false, 2);
    if (k === 'blunders') return share(others.map((o) => o.blunders), v, true);
    if (k === 'mistakes') return share(others.map((o) => o.mistakes), v, true);
    const xs = others.filter((o) => o.phase[k] !== undefined && (o.phaseMoves[k] ?? 0) >= MIN_PHASE_MOVES).map((o) => o.phase[k]!);
    return share(xs, v, false, 2);
  });
}

export const ownComparable = (games: StoredGame[], selfId: string) => games.filter((g) => g.summary.id !== selfId && g.summary.userColor).length;

export type Verdict = { text: string; tone: 'good' | 'bad' | 'even' };

export function verdict(q: number): Verdict {
  if (q >= 0.6) return { text: `parhaat ${Math.max(1, Math.round((1 - q) * 100))} %`, tone: 'good' };
  if (q <= 0.4) return { text: `heikoimmat ${Math.max(1, Math.round(q * 100))} %`, tone: 'bad' };
  return { text: '≈ tasollasi', tone: 'even' };
}

const GOOD: Record<MetricKey, string> = {
  acc: 'Tarkkuutesi oli tasoasi parempi.',
  opening: 'Avaus meni hyvin.',
  middlegame: 'Keskipelisi oli vahvaa.',
  endgame: 'Loppupelisi kesti hyvin.',
  blunders: 'Vältit möhläykset hienosti.',
  mistakes: 'Virheitä tuli vähän.',
};
const BAD: Record<MetricKey, string> = {
  acc: 'Kokonaistarkkuus jäi tasosi alle.',
  opening: 'Avaus jäi heikoksi – siitä kannattaa aloittaa.',
  middlegame: 'Keskipelissä menetit eniten.',
  endgame: 'Loppupeli vuoti.',
  blunders: 'Möhläykset ratkaisivat tämän pelin.',
  mistakes: 'Virheitä kertyi tavallista enemmän.',
};

/** One or two coach sentences: the strongest and the weakest area. */
export function coachLine(ms: Metric[]): { text: string; weakest?: MetricKey } {
  // error counts are a weaker "strength" signal than accuracy: prefer accuracy rows when praising
  const praise = (m: Metric) => m.q - (m.key === 'blunders' || m.key === 'mistakes' ? 0.08 : 0);
  const sorted = [...ms].sort((x, y) => y.q - x.q);
  const best = [...ms].sort((x, y) => praise(y) - praise(x))[0];
  const worst = sorted[sorted.length - 1];
  const good = best && best.q >= 0.6;
  const bad = worst && worst.q <= 0.4;
  if (good && bad) return { text: `${GOOD[best.key]} ${BAD[worst.key]}`, weakest: worst.key };
  if (bad) return { text: `${BAD[worst.key]} Muuten pelasit tasosi mukaisesti.`, weakest: worst.key };
  if (good) return { text: `${GOOD[best.key]} Ei selviä heikkouksia tässä pelissä – hyvää työtä!` };
  return { text: 'Tasainen peli: kaikki osa-alueet olivat tasosi mukaisia.' };
}

/** Where to train the weakest area. */
export function trainingFor(k: MetricKey): { label: string; route: string } {
  switch (k) {
    case 'blunders':
    case 'mistakes':
      return { label: 'Opi virheistäsi', route: 'valmentaja/virheet' };
    case 'opening':
      return { label: 'Avauskurssit', route: 'avaukset' };
    default:
      return { label: 'Taktiikkatehtävät', route: 'taktiikka/tehtavat' };
  }
}
