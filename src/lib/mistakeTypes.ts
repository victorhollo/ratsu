// Every mistake in the user's games gets one type (what kind of thinking failed), so the plan,
// the coach and the weekly report can show which leak costs the most points and whether it shrinks.
import type { PlyAnalysis } from './analysis';
import { courseForOpening, userColorOf, type PlanAction } from './coach';
import { gameTime } from './goal';
import type { StoredGame } from './storage';

export type MistakeType = 'time' | 'king' | 'hanging' | 'threat' | 'trade' | 'tactic' | 'opening' | 'endgame' | 'plan';

export interface TypeInfo {
  /** card title, a noun phrase: "Tänään painopiste: vastustajan uhat." */
  title: string;
  /** sentence start for counts: "Jätit nappulan suojatta 9 → 4 kertaa" */
  did: string;
  /** what to practise, one sentence */
  tip: string;
  action: PlanAction;
  /** button label for the action */
  label: string;
}

export const TYPE_INFO: Record<MistakeType, TypeInfo> = {
  hanging: { title: 'Suojattomat nappulat', did: 'Jätit nappulan suojatta', tip: 'Ennen siirtoa: mitä vastustaja voi lyödä?', action: { kind: 'puzzles', theme: 'hangingPiece' }, label: 'Suojattomat nappulat' },
  threat: { title: 'Vastustajan uhat', did: 'Ohitit vastustajan uhan', tip: 'Kysy joka siirrolla: mitä vastustaja uhkaa?', action: { kind: 'puzzles', theme: 'defensiveMove' }, label: 'Puolustustehtävät' },
  tactic: { title: 'Taktiikan näkeminen', did: 'Ohitit oman taktiikan', tip: 'Katso ensin shakit, lyönnit ja uhkaukset.', action: { kind: 'puzzles' }, label: 'Taktiikkatehtävät' },
  trade: { title: 'Vaihtojen laskeminen', did: 'Hävisit vaihdossa', tip: 'Laske lyöntisarja loppuun: kuka lyö viimeisenä?', action: { kind: 'puzzles', theme: 'capturingDefender' }, label: 'Vaihtolaskut' },
  king: { title: 'Kuninkaan turvallisuus', did: 'Annoit mattihyökkäyksen', tip: 'Tarkista takarivi, avoimet linjat ja shakit.', action: { kind: 'puzzles', theme: 'mateIn2' }, label: 'Mattikuviot' },
  endgame: { title: 'Loppupelitekniikka', did: 'Teit loppupelivirheen', tip: 'Aktivoi kuningas ja vie vapaasotilaita.', action: { kind: 'puzzles', theme: 'endgame' }, label: 'Loppupelitehtävät' },
  time: { title: 'Ajankäyttö', did: 'Teit virheen aikapulassa', tip: 'Käytä aikaa tasaisemmin, älä jumitu yhteen siirtoon.', action: { kind: 'rush' }, label: 'Nopeat tehtävät' },
  opening: { title: 'Avausvaihe', did: 'Teit avausvirheen', tip: 'Opettele avauksesi linjat ja ideat.', action: { kind: 'course', id: 'periaatteet' }, label: 'Avauskurssi' },
  plan: { title: 'Asemapeli', did: 'Heikensit asemaa', tip: 'Etsi rauhallinen siirto, joka parantaa huonointa nappulaa.', action: { kind: 'puzzles', theme: 'quietMove' }, label: 'Hiljaiset siirrot' },
};

const MISSED_THEME: [string, string][] = [
  ['missedMate', 'mateIn2'],
  ['missedFork', 'fork'],
  ['missedPin', 'pin'],
  ['missedSkewer', 'skewer'],
];

const COUNTED = new Set(['mistake', 'blunder', 'miss']);

/** The type of one of the user's moves, or null when it was not a real mistake. */
export function mistakeType(p: PlyAnalysis): MistakeType | null {
  if (!COUNTED.has(p.cls)) return null;
  const t = new Set(p.tags);
  if (t.has('timeTrouble')) return 'time';
  if (t.has('allowedMate')) return 'king';
  if (t.has('hangingPiece')) return 'hanging';
  if ([...t].some((x) => x.startsWith('allowed'))) return 'threat';
  if (t.has('lostMaterial')) return 'trade';
  if ([...t].some((x) => x.startsWith('missed'))) return 'tactic';
  if (p.phase === 'opening') return 'opening';
  if (p.phase === 'endgame') return 'endgame';
  return 'plan';
}

export interface Leak {
  type: MistakeType;
  /** times it happened */
  n: number;
  /** winning chances lost per game, in % points */
  perGame: number;
  /** a practice action fitted to the user's games (theme of the most missed tactic, course of the opening) */
  action: PlanAction;
}

/** Where the points go: mistake types by winning chances lost, biggest first. */
export function leaks(games: StoredGame[]): Leak[] {
  const own = games.filter((g) => g.summary.userColor);
  if (!own.length) return [];
  const sum = new Map<MistakeType, { n: number; loss: number }>();
  const missed = new Map<string, number>();
  const openings = new Map<string, number>();
  for (const g of own) {
    const me = userColorOf(g);
    for (const p of g.analysis.plies) {
      if (p.color !== me) continue;
      const ty = mistakeType(p);
      if (!ty) continue;
      const v = sum.get(ty) ?? { n: 0, loss: 0 };
      v.n++;
      v.loss += p.loss;
      sum.set(ty, v);
      if (ty === 'tactic') for (const [tag] of MISSED_THEME) if (p.tags.includes(tag)) missed.set(tag, (missed.get(tag) ?? 0) + 1);
      if (ty === 'opening') {
        const c = courseForOpening(g.analysis.opening?.name ?? '');
        if (c) openings.set(c, (openings.get(c) ?? 0) + 1);
      }
    }
  }
  const top = <K,>(m: Map<K, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const action = (ty: MistakeType): PlanAction => {
    if (ty === 'tactic') {
      const tag = top(missed);
      const th = MISSED_THEME.find(([x]) => x === tag)?.[1];
      return th ? { kind: 'puzzles', theme: th } : TYPE_INFO.tactic.action;
    }
    if (ty === 'opening') {
      const c = top(openings);
      return c ? { kind: 'course', id: c } : TYPE_INFO.opening.action;
    }
    return TYPE_INFO[ty].action;
  };
  return [...sum.entries()]
    .map(([type, v]) => ({ type, n: v.n, perGame: v.loss / own.length, action: action(type) }))
    .sort((a, b) => b.perGame - a.perGame);
}

/** Mistakes by type in games played between from and to (ms). */
export function typeCounts(games: StoredGame[], from: number, to: number): { games: number; counts: Partial<Record<MistakeType, number>> } {
  const counts: Partial<Record<MistakeType, number>> = {};
  let n = 0;
  for (const g of games) {
    if (!g.summary.userColor) continue;
    const t = gameTime(g);
    if (t < from || t >= to) continue;
    n++;
    const me = userColorOf(g);
    for (const p of g.analysis.plies) {
      const ty = p.color === me ? mistakeType(p) : null;
      if (ty) counts[ty] = (counts[ty] ?? 0) + 1;
    }
  }
  return { games: n, counts };
}
