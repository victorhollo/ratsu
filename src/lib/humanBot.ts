// Human-like bots: the engine lists several good moves, the bot picks one by its rating and style,
// and weaker bots sometimes leave a piece hanging like people do.
import { Chess } from 'chess.js';
import { winPctWhite } from './analysis';
import { see } from './calc';
import type { EngineLine } from './engine';
import { mistakeType } from './mistakeTypes';
import { lookupOpening } from './openings';
import type { StoredGame } from './storage';

export type Style = 'normal' | 'gambit' | 'wall' | 'attack' | 'endgame';
/** Clone's opening book: position key → [uci, times played]. */
export type Book = Record<string, [string, number][]>;

export interface Persona {
  elo: number;
  style?: Style;
  /** extra chance to leave a piece hanging */
  hang?: number;
  book?: Book;
}

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const key = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

/** How loosely the bot picks among the engine's moves (win % points). */
export const temperature = (elo: number) => 30 * Math.exp(-(elo - 400) / 600);
/** Chance per move to leave a piece hanging. */
export const hangChance = (elo: number) => (elo >= 1900 ? 0 : 0.25 * Math.exp(-(elo - 400) / 450));
/** Engine depth for the candidate list. */
export const searchDepth = (elo: number) => Math.max(3, Math.min(14, Math.round((elo - 100) / 180)));
/** Candidate moves the engine lists. */
export const MULTIPV = 6;

const sqXY = (s: string) => [s.charCodeAt(0) - 97, +s[1] - 1];
const dist = (a: string, b: string) => {
  const [x1, y1] = sqXY(a);
  const [x2, y2] = sqXY(b);
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2));
};

/** Extra appeal of a move for a style, in win % points (0–10). */
export function styleBonus(fen: string, uci: string, style: Style, ply: number): number {
  if (style === 'normal') return 0;
  const c = new Chess(fen);
  let m;
  try {
    m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
  } catch {
    return 0;
  }
  const after = c.fen();
  const trade = !!m.captured && VAL[m.captured] === VAL[m.piece] && m.piece !== 'p';
  const enemyKing = c.board().flat().find((p) => p && p.type === 'k' && p.color !== m.color)?.square;
  const nearKing = !!enemyKing && dist(m.to, enemyKing) <= 2;
  let b = 0;
  if (style === 'gambit') {
    // offers a pawn early
    if (ply < 20 && m.piece === 'p' && !m.captured && see(after, m.to) > 0) b += 7;
    if (m.san.includes('+')) b += 2;
  } else if (style === 'wall') {
    if (trade) b += 4;
    if (m.san.startsWith('O-O')) b += 5;
    const forward = m.color === 'w' ? +m.to[1] - +m.from[1] : +m.from[1] - +m.to[1];
    if (m.piece === 'p' && forward > 0 && (m.color === 'w' ? +m.to[1] >= 5 : +m.to[1] <= 4)) b -= 2;
  } else if (style === 'attack') {
    if (m.san.includes('+')) b += 5;
    if (nearKing) b += m.captured ? 6 : 3;
  } else if (style === 'endgame') {
    if (trade) b += m.piece === 'q' ? 10 : 6;
  }
  return Math.max(0, Math.min(10, b));
}

/** Moves that leave a piece en prise: the classic human slip. */
export function hangingMoves(fen: string): string[] {
  const c = new Chess(fen);
  if (c.inCheck()) return [];
  return c
    .moves({ verbose: true })
    .filter((m) => m.piece !== 'p' && m.piece !== 'k' && !m.captured && !m.san.includes('+'))
    .filter((m) => {
      const x = new Chess(fen);
      x.move(m);
      return see(x.fen(), m.to) >= 3;
    })
    .map((m) => m.from + m.to + (m.promotion ?? ''));
}

const pickWeighted = <T,>(items: [T, number][], rnd: () => number): T => {
  let r = rnd() * items.reduce((n, [, w]) => n + w, 0);
  for (const [x, w] of items) if ((r -= w) < 0) return x;
  return items[0][0];
};

/** The bot's move from the engine's candidate lines. */
export function chooseMove(fen: string, lines: EngineLine[], p: Persona, ply: number, rnd: () => number = Math.random): string | null {
  const legal = new Set(new Chess(fen).moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? '')));
  // own openings first
  const own = p.book?.[key(fen)]?.filter(([u]) => legal.has(u));
  if (own?.length) return pickWeighted(own, rnd);
  const ls = lines.filter((l) => l.pv[0] && legal.has(l.pv[0]));
  if (!ls.length) return null;
  const white = fen.split(' ')[1] === 'w';
  const wp = (l: EngineLine) => (white ? winPctWhite(l.score) : 100 - winPctWhite(l.score));
  // a mate in hand is not missed by anyone decent
  if (p.elo >= 1000 && ls[0].score.mate !== undefined && (ls[0].score.mate > 0) === white) return ls[0].pv[0];
  if (rnd() < Math.min(0.35, hangChance(p.elo) + (p.hang ?? 0))) {
    const h = hangingMoves(fen);
    if (h.length) return h[Math.floor(rnd() * h.length)];
  }
  const best = Math.max(...ls.map(wp));
  const T = temperature(p.elo);
  const scored = ls.map((l): [string, number] => {
    const u = l.pv[0];
    let bonus = styleBonus(fen, u, p.style ?? 'normal', ply);
    // stays on known opening paths
    if (ply < 16 && p.elo >= 800) {
      const c = new Chess(fen);
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
      if (lookupOpening(c.fen())) bonus += 3;
    }
    const loss = Math.max(0, best - wp(l) - bonus);
    return [u, Math.exp(-loss / T)];
  });
  return pickWeighted(scored, rnd);
}

export interface CloneInfo {
  elo: number;
  book: Book;
  hang: number;
  /** positions in the book */
  positions: number;
  games: number;
}

const START = key(new Chess().fen());

/** A bot that plays like you: your openings (as `color`), your rating and your habit of hanging pieces. */
export function buildClone(games: StoredGame[], color: 'w' | 'b'): CloneInfo | null {
  const own = games.filter((g) => g.summary.userColor);
  if (own.length < 3) return null;
  const book: Record<string, Map<string, number>> = {};
  for (const g of own) {
    if (g.summary.userColor !== color || key(g.analysis.startFen) !== START) continue;
    for (const pl of g.analysis.plies.slice(0, 24)) {
      if (pl.color !== color) continue;
      const k = key(pl.fenBefore);
      const m = (book[k] ??= new Map());
      m.set(pl.uci, (m.get(pl.uci) ?? 0) + 1);
    }
  }
  const elos = own
    .map((g) => Number(g.summary.userColor === 'w' ? g.summary.whiteElo : g.summary.blackElo))
    .filter((x) => x > 0)
    .sort((a, b) => a - b);
  const elo = Math.max(400, Math.min(2600, elos.length ? elos[elos.length >> 1] : 1200));
  let moves = 0;
  let hanging = 0;
  for (const g of own)
    for (const pl of g.analysis.plies)
      if (pl.color === g.summary.userColor) {
        moves++;
        if (mistakeType(pl) === 'hanging') hanging++;
      }
  const out: Book = {};
  for (const [k, m] of Object.entries(book)) out[k] = [...m.entries()];
  return { elo, book: out, hang: Math.min(0.12, (hanging / Math.max(1, moves)) * 3), positions: Object.keys(out).length, games: own.length };
}
