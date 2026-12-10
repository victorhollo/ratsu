// Checks an AI answer against the engine facts: every move it names must be in the game or an engine
// line (or at least legal where it is mentioned), and "ratsu f3" style claims must match the board.
import { Chess } from 'chess.js';
import type { GameAnalysis } from './analysis';
import { SAN } from './moveLinks';
import { moveKey, type FactMoves } from './facts';
import { parseFen, sqIndex, type PieceType } from './chessutil';

export interface Bad {
  at: number;
  t: string;
}

const MOVE = new RegExp(`(?:(\\d{1,3})\\s?(\\.{3}|…|\\.)\\s?)?(${SAN})(?![\\p{L}\\d])`, 'gu');
const PIECE = /(kuningat\p{L}*|kunin\p{L}*|torn\p{L}*|lähet\p{L}*|ratsu\p{L}*|sotila\p{L}*)\s+(?:on\s+|ruudulla\s+|ruudussa\s+)?([a-h][1-8])(?![\p{L}\d])/giu;
const TYPE: [string, PieceType][] = [['kuningat', 'q'], ['kunin', 'k'], ['torn', 'r'], ['lähet', 'b'], ['ratsu', 'n'], ['sotila', 'p']];
const LETTER: Record<PieceType, string> = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: '' };

const strip = (s: string) => s.replace(/[+#]/g, '');
const legal = (fen: string, san: string) => {
  try {
    return !!new Chess(fen).move(san);
  } catch {
    return false;
  }
};

/** Moves and piece claims in `text` that the facts don't back. `ply` is the move the user was looking at (0 = none). */
export function checkAnswer(text: string, a: GameAnalysis, facts: FactMoves, ply: number): Bad[] {
  const bad: Bad[] = [];
  type Ev = { at: number; m: RegExpMatchArray; kind: 'move' | 'piece' };
  const evs: Ev[] = [
    ...[...text.matchAll(MOVE)].map((m) => ({ at: m.index!, m, kind: 'move' as const })),
    ...[...text.matchAll(PIECE)].map((m) => ({ at: m.index!, m, kind: 'piece' as const })),
  ].sort((x, y) => x.at - y.at);
  let cur = ply;
  for (const { at, m, kind } of evs) {
    if (/[\p{L}\d.…-]/u.test(text[at - 1] ?? '') && kind === 'move') continue;
    if (kind === 'move') {
      const [all, num, dots, san] = m;
      if (num) {
        const c = dots === '.' ? 'w' : 'b';
        if (!facts.keyed.has(moveKey(+num, c, san))) bad.push({ at, t: all });
        const p = (+num - 1) * 2 + (c === 'w' ? 1 : 2);
        if (p <= a.plies.length) cur = p;
        continue;
      }
      if (/^[a-h][1-8]$/.test(san)) continue; // a square
      if (facts.bare.has(strip(san))) continue;
      const p = a.plies[cur - 1];
      if (p && (legal(p.fenBefore, san) || legal(p.fenAfter, san))) continue;
      bad.push({ at, t: all });
    } else {
      const word = m[1].toLowerCase();
      const type = TYPE.find(([w]) => word.startsWith(w))![1];
      if (!pieceClaimOk(a, facts, type, m[2], cur)) bad.push({ at, t: m[0] });
    }
  }
  return bad;
}

/** A piece of that type stands on the square near the move talked about, or an engine move takes one there. */
function pieceClaimOk(a: GameAnalysis, facts: FactMoves, type: PieceType, sq: string, ply: number): boolean {
  const from = ply ? Math.max(1, ply - 2) : 1;
  const to = ply ? Math.min(a.plies.length, ply + 2) : a.plies.length;
  const i = sqIndex(sq);
  for (let k = from; k <= to; k++) {
    for (const fen of [a.plies[k - 1].fenBefore, a.plies[k - 1].fenAfter]) if (parseFen(fen)[i]?.type === type) return true;
  }
  const re = type === 'p' ? new RegExp(`^(?:[a-h]x)?${sq}`) : new RegExp(`^${LETTER[type]}[a-h]?[1-8]?x?${sq}`);
  for (const s of facts.bare) if (re.test(s)) return true;
  return false;
}

/** Drops the sentences (and list items) with an unbacked claim. */
export function stripBad(text: string, bad: Bad[]): string {
  const parts: { s: string; at: number }[] = [];
  let start = 0;
  for (const m of text.matchAll(/(?<=[.!?])\s+(?=\p{Lu}|\d|[-*])|\n/gu)) {
    const end = m.index! + m[0].length;
    parts.push({ s: text.slice(start, end), at: start });
    start = end;
  }
  parts.push({ s: text.slice(start), at: start });
  const keep = parts.filter((p) => !bad.some((b) => b.at >= p.at && b.at < p.at + p.s.length));
  return keep.map((p) => p.s).join('').replace(/^\s*[-*]\s*$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}
