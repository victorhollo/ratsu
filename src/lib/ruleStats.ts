// Broken rules across your own games: the main problem, its trend, and repeats.
import { gameTime } from './goal';
import type { StoredGame } from './storage';

export interface RuleHit {
  id: string;
  text: string;
  gameId: string;
  ply: number;
  san: string;
  fen: string;
  loss: number;
  t: number;
  opponent: string;
}

/** Window used for "now" vs "before". */
export const WINDOW = 10;

const own = (games: StoredGame[]) => games.filter((g) => g.summary.userColor).sort((a, b) => gameTime(b) - gameTime(a));

/** Your broken rules, newest game first. */
export function ruleHits(games: StoredGame[]): RuleHit[] {
  const out: RuleHit[] = [];
  for (const g of own(games)) {
    const me = g.summary.userColor!;
    const t = gameTime(g);
    for (const p of g.analysis.plies) {
      if (p.color !== me || !p.rule) continue;
      out.push({
        id: p.rule.id, text: p.rule.text, gameId: g.summary.id, ply: p.ply, san: p.san, fen: p.fenBefore, loss: p.loss, t,
        opponent: me === 'w' ? g.analysis.meta.black : g.analysis.meta.white,
      });
    }
  }
  return out;
}

export interface RuleRate {
  id: string;
  /** times in the last WINDOW games, and the WINDOW before them */
  now: number;
  before: number;
  nowGames: number;
  beforeGames: number;
  /** winning chances lost in the last WINDOW games, % points */
  lossNow: number;
}

/** Every rule you broke, most costly in recent games first. */
export function ruleRates(games: StoredGame[]): RuleRate[] {
  const list = own(games);
  const recent = new Set(list.slice(0, WINDOW).map((g) => g.summary.id));
  const older = new Set(list.slice(WINDOW, WINDOW * 2).map((g) => g.summary.id));
  const m = new Map<string, RuleRate>();
  for (const h of ruleHits(list)) {
    const inNow = recent.has(h.gameId);
    if (!inNow && !older.has(h.gameId)) continue;
    const r = m.get(h.id) ?? { id: h.id, now: 0, before: 0, nowGames: recent.size, beforeGames: older.size, lossNow: 0 };
    if (inNow) {
      r.now++;
      r.lossNow += h.loss;
    } else r.before++;
    m.set(h.id, r);
  }
  return [...m.values()].sort((a, b) => b.lossNow - a.lossNow || b.now - a.now);
}

/** The main problem: the rule that cost the most in your last games (needs at least two cases). */
export function mainProblem(games: StoredGame[]): RuleRate | null {
  return ruleRates(games).find((r) => r.now >= 2) ?? null;
}

/** "1,8" */
export const perGame = (n: number, games: number) => (games ? (n / games).toFixed(1).replace('.', ',') : '0');

/** Trend word for a rule: fewer, more or the same per game than before. */
export function trend(r: RuleRate): 'down' | 'up' | 'same' | 'new' {
  if (!r.beforeGames) return 'new';
  const a = r.now / r.nowGames;
  const b = r.before / r.beforeGames;
  if (a < b * 0.75) return 'down';
  if (a > b * 1.25) return 'up';
  return 'same';
}

/** How many earlier games (before this one) broke the same rule. */
export function earlierGames(games: StoredGame[], id: string, g0: StoredGame): number {
  const t0 = gameTime(g0);
  const gameId = g0.summary.id;
  const seen = new Set<string>();
  for (const h of ruleHits(games)) if (h.id === id && h.gameId !== gameId && h.t < t0) seen.add(h.gameId);
  return seen.size;
}

const TREND: Record<ReturnType<typeof trend>, string> = { down: 'vähemmän kuin ennen', up: 'enemmän kuin ennen', same: 'yhtä usein kuin ennen', new: '' };

/** "1,8 per peli · vähemmän kuin ennen (2,4)" */
export function rateLine(r: RuleRate) {
  const t = trend(r);
  return `${perGame(r.now, r.nowGames)} per peli${t === 'new' ? '' : ` · ${TREND[t]} (${perGame(r.before, r.beforeGames)})`}`;
}
