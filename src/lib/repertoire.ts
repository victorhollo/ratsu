// Own repertoire: one chosen move for each position where it is your turn, per colour.
// Learned course lines count as repertoire too, so the checks work before anything is built by hand.
import { Chess } from 'chess.js';
import { COURSES, sideOf } from '../data/openingCourses';
import { courseProgress, isLearned, stepsOf } from './courses';
import { addCard, removeCards, srsStore } from './srs';
import { createLocalStore, type StoredGame } from './storage';

export type Side = 'w' | 'b';
export interface RepMove {
  san: string;
  uci: string;
  /** SAN moves from the start position to the position (not including this move) */
  path: string[];
  added: number;
}
export type Rep = Record<Side, Record<string, RepMove>>;

export const repStore = createLocalStore<Rep>('ratsu.rep', { w: {}, b: {} });

export const START = new Chess().fen();
/** Position key: placement, turn, castling, en passant (no move counters). */
export const posKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
export const repCardKey = (side: Side, fen: string) => `r:${side}:${posKey(fen)}`;

/** Moves of learned course lines, by position: what you have already studied. */
let learnedCache: { p: unknown; m: Record<Side, Map<string, { san: string; uci: string; path: string[]; course: string }>> } | null = null;
export function learnedMoves() {
  const p = courseProgress.get();
  if (learnedCache?.p === p) return learnedCache.m;
  const m: Record<Side, Map<string, { san: string; uci: string; path: string[]; course: string }>> = { w: new Map(), b: new Map() };
  for (const c of COURSES)
    for (const l of c.lines) {
      if (!isLearned(c, l, p)) continue;
      const side = sideOf(c, l);
      const steps = stepsOf(l);
      steps.forEach((s, i) => {
        if ((i % 2 ? 'b' : 'w') !== side) return;
        const k = posKey(i ? steps[i - 1].fen : START);
        if (!m[side].has(k)) m[side].set(k, { san: s.san, uci: s.uci, path: steps.slice(0, i).map((x) => x.san), course: c.name });
      });
    }
  learnedCache = { p, m };
  return m;
}

export interface RepAnswer {
  san: string;
  uci: string;
  /** own = built by hand; otherwise the course name */
  from: 'own' | string;
}

/** Your move in this position: your own choice first, then a learned course line. */
export function repMoveAt(side: Side, fen: string, rep = repStore.get()): RepAnswer | undefined {
  const k = posKey(fen);
  const own = rep[side][k];
  if (own) return { san: own.san, uci: own.uci, from: 'own' };
  const l = learnedMoves()[side].get(k);
  return l ? { san: l.san, uci: l.uci, from: l.course } : undefined;
}

export function setRepMove(side: Side, fen: string, san: string, uci: string, path: string[]) {
  const k = posKey(fen);
  repStore.set((r) => ({ ...r, [side]: { ...r[side], [k]: { san, uci, path, added: Date.now() } } }));
  addCard(repCardKey(side, fen), Date.now() + 864e5);
}

/** Puts this position's repertoire card due now (creates it if needed). */
export function repDueNow(side: Side, fen: string) {
  const k = repCardKey(side, fen);
  if (!srsStore.get()[k]) addCard(k, Date.now());
  else srsStore.set((s) => ({ ...s, [k]: { ...s[k], due: Date.now() } }));
}

export function removeRepMove(side: Side, fen: string) {
  const k = posKey(fen);
  repStore.set((r) => {
    const o = { ...r[side] };
    delete o[k];
    return { ...r, [side]: o };
  });
  removeCards([repCardKey(side, fen)]);
}

/** The position and move a repertoire card asks, or undefined when the card's move is gone. */
export function repCard(key: string): { side: Side; fen: string; move: RepMove } | undefined {
  const [, side, k] = key.match(/^r:([wb]):(.*)$/) ?? [];
  const move = side ? repStore.get()[side as Side][k] : undefined;
  if (!move) return undefined;
  const c = new Chess();
  for (const s of move.path) c.move(s);
  return { side: side as Side, fen: c.fen(), move };
}

/** You have some repertoire for this colour (own or learned). */
export const hasRep = (side: Side, rep = repStore.get()) => Object.keys(rep[side]).length > 0 || learnedMoves()[side].size > 0;

const plain = (s: string) => s.replace(/[+#!?]/g, '');

export interface Leave {
  /** 1-based ply of your move */
  ply: number;
  /** 'left' = you played something else, 'ended' = your repertoire had no answer here */
  kind: 'left' | 'ended';
  played: string;
  expected?: RepAnswer;
  fen: string;
}

type Ply = { san: string; color: 'w' | 'b'; fenBefore: string };

/** Where a game left your repertoire: the first own move that differs from it, or where it ran out. */
export function leftRepertoire(plies: Ply[], me: Side, rep = repStore.get()): Leave | null {
  let inBook = me === 'b' && hasRep('b', rep);
  for (let i = 0; i < plies.length; i++) {
    const p = plies[i];
    if (p.color !== me) continue;
    const exp = repMoveAt(me, p.fenBefore, rep);
    if (!exp) return inBook ? { ply: i + 1, kind: 'ended', played: p.san, fen: p.fenBefore } : null;
    if (plain(exp.san) !== plain(p.san)) return { ply: i + 1, kind: 'left', played: p.san, expected: exp, fen: p.fenBefore };
    inBook = true;
  }
  return null;
}

export interface Gap {
  /** position where you have no move (your turn) */
  fen: string;
  path: string[];
  /** the opponent move that led there */
  san: string;
  n: number;
  /** share of your games through the previous position that went this way */
  pct: number;
}

const isStart = (g: StoredGame) => posKey(g.analysis.startFen) === posKey(START);

/** Opponent moves in your own games that your repertoire has no answer to, most common first. */
export function repGaps(games: StoredGame[], me: Side, rep = repStore.get()): Gap[] {
  const through = new Map<string, number>();
  const gaps = new Map<string, Gap & { parent: string }>();
  for (const g of games) {
    if (g.summary.userColor !== me || !isStart(g)) continue;
    const plies = g.analysis.plies;
    let inBook = me === 'b' && hasRep('b', rep);
    for (let i = 0; i < plies.length; i++) {
      const p = plies[i];
      if (p.color !== me) {
        if (inBook) through.set(posKey(p.fenBefore), (through.get(posKey(p.fenBefore)) ?? 0) + 1);
        continue;
      }
      const exp = repMoveAt(me, p.fenBefore, rep);
      if (!exp) {
        const prev = plies[i - 1];
        if (inBook && prev) {
          const k = posKey(p.fenBefore);
          const x = gaps.get(k) ?? { fen: p.fenBefore, path: plies.slice(0, i).map((q) => q.san), san: prev.san, n: 0, pct: 0, parent: posKey(prev.fenBefore) };
          x.n++;
          gaps.set(k, x);
        }
        break;
      }
      if (plain(exp.san) !== plain(p.san)) break;
      inBook = true;
    }
  }
  return [...gaps.values()]
    .map(({ parent, ...x }) => ({ ...x, pct: Math.round((x.n / Math.max(x.n, through.get(parent) ?? 0)) * 100) }))
    .sort((a, b) => b.n - a.n || b.pct - a.pct);
}

/** Opponent replies seen in your games from this position, with counts. */
export function seenReplies(games: StoredGame[], me: Side, fen: string): { san: string; n: number }[] {
  const k = posKey(fen);
  const m = new Map<string, number>();
  for (const g of games) {
    if (g.summary.userColor !== me || !isStart(g)) continue;
    for (const p of g.analysis.plies.slice(0, 30)) {
      if (posKey(p.fenBefore) === k) {
        m.set(p.san, (m.get(p.san) ?? 0) + 1);
        break;
      }
    }
  }
  return [...m.entries()].map(([san, n]) => ({ san, n })).sort((a, b) => b.n - a.n);
}

/** All your own repertoire lines as PGN games (one per leaf). */
export function repToPgn(side: Side, rep = repStore.get()): string {
  const lines = Object.values(rep[side]).map((m) => [...m.path, m.san]);
  const leaves = lines.filter((l) => !lines.some((o) => o.length > l.length && l.every((s, i) => o[i] === s)));
  return leaves
    .sort((a, b) => a.join(' ').localeCompare(b.join(' ')))
    .map((l) => {
      const mv = l.map((s, i) => (i % 2 ? s : `${i / 2 + 1}. ${s}`)).join(' ');
      return `[Event "Ratsu repertuaari"]\n[White "${side === 'w' ? 'Minä' : '?'}"]\n[Black "${side === 'b' ? 'Minä' : '?'}"]\n[Result "*"]\n\n${mv} *\n`;
    })
    .join('\n');
}

/** Adds your moves (side `side`) from every game in a PGN text, variations included. Returns how many were new. */
export function importPgn(text: string, side: Side): number {
  const rep = repStore.get();
  let added = 0;
  const games = text.split(/\n\s*\n(?=\[)/);
  for (const g of games) {
    const body = g.replace(/^\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ').replace(/\$\d+/g, ' ');
    for (const line of expandVariations(body)) {
      const c = new Chess();
      const path: string[] = [];
      for (const tok of line) {
        const before = c.fen();
        let m;
        try {
          m = c.move(tok);
        } catch {
          break;
        }
        if (m.color === side && !rep[side][posKey(before)] && !repStore.get()[side][posKey(before)]) {
          setRepMove(side, before, m.san, m.from + m.to + (m.promotion ?? ''), [...path]);
          added++;
        }
        path.push(m.san);
      }
    }
  }
  return added;
}

/** Movetext with (variations) → every line as a list of SAN tokens. */
export function expandVariations(body: string): string[][] {
  const toks = body.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').split(/\s+/).filter((t) => t && !/^\d+\.+$/.test(t) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map((t) => t.replace(/^\d+\.+/, ''));
  const out: string[][] = [];
  // a variation replaces the move just before it
  const walk = (i: number, prefix: string[]): number => {
    const line = [...prefix];
    while (i < toks.length) {
      const t = toks[i];
      if (t === '(') {
        i = walk(i + 1, line.slice(0, -1));
        continue;
      }
      if (t === ')') {
        out.push(line);
        return i + 1;
      }
      if (t) line.push(t);
      i++;
    }
    out.push(line);
    return i;
  };
  walk(0, []);
  return out;
}
