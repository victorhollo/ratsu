// Moves mentioned in the AI coach's answers become links that show the move on the board.
import { Chess } from 'chess.js';
import type { Cls, GameAnalysis } from './analysis';
import type { RefView } from './explain';

export const SAN = '(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[1-8](?:=[QRBN])?)[+#]?';
const MOVE = new RegExp(`(?:(\\d{1,3})\\s?(\\.{3}|…|\\.)\\s?)?(${SAN})(?![\\p{L}\\d])`, 'gu');

export interface TextPart {
  t: string;
  /** "G12" = the game's move at ply 12, "V12:e2e4" = that move instead of it */
  ref?: string;
}
export type MoveView = RefView & { cls?: Cls };

const ERR = new Set<Cls>(['inaccuracy', 'mistake', 'blunder', 'miss']);
const bare = (s: string) => s.replace(/[+#]/g, '');

function tryMove(fen: string, san: string) {
  try {
    return new Chess(fen).move(san);
  } catch {
    return null;
  }
}

/** Splits an answer at its moves; `ctx` remembers the move being talked about. Only moves that fit the game (or are legal instead of the move just mentioned) become links. */
export function linkMoves(a: GameAnalysis, text: string, ctx: { ply: number }): TextPart[] {
  const out: TextPart[] = [];
  let at = 0;
  for (const m of text.matchAll(MOVE)) {
    const [all, num, dots, san] = m;
    if (/[\p{L}\d.…-]/u.test(text[m.index! - 1] ?? '')) continue;
    let ply = ctx.ply;
    if (num) {
      const p = a.plies.find((q) => Math.ceil(q.ply / 2) === +num && q.color === (dots === '.' ? 'w' : 'b'));
      if (!p) continue;
      ply = p.ply;
    } else if (/^[a-h][1-8]$/.test(san)) continue; // a square, not a move
    if (!ply) continue;
    const p = a.plies[ply - 1];
    let ref = '';
    if (bare(p.san) === bare(san)) ref = `G${ply}`;
    else {
      const v = tryMove(p.fenBefore, san);
      if (v) ref = `V${ply}:${v.from}${v.to}${v.promotion ?? ''}`;
    }
    if (!ref) continue;
    ctx.ply = ply;
    if (m.index! > at) out.push({ t: text.slice(at, m.index) });
    out.push({ t: all, ref });
    at = m.index! + all.length;
  }
  if (at < text.length) out.push({ t: text.slice(at) });
  return out;
}

export function moveView(a: GameAnalysis, ref: string): MoveView | null {
  const [, kind, n, uci] = /^([GV])(\d+)(?::(.+))?$/.exec(ref) ?? [];
  const p = a.plies[Number(n) - 1];
  if (!p) return null;
  if (kind === 'G') return { fen: p.fenAfter, from: p.uci.slice(0, 2), to: p.uci.slice(2, 4), color: ERR.has(p.cls) ? 'red' : 'blue', cls: p.cls };
  const c = new Chess(p.fenBefore);
  try {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    // green only when the engine agrees that it is the better move
    return { fen: c.fen(), from: m.from, to: m.to, color: uci === p.bestUci ? 'green' : 'blue' };
  } catch {
    return null;
  }
}
