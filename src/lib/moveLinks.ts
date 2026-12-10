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
  // the variation being written out: a line like "12.Nf3 Nc6 13.d4" links move by move
  let line: { ply: number; uci: string[]; fen: string; next: number } | null = null;
  const follow = (san: string, num?: number, white?: boolean) => {
    if (!line) return '';
    const turnW = line.fen.split(' ')[1] === 'w';
    if (num !== undefined && (num !== line.next || white !== turnW)) return '';
    const v = tryMove(line.fen, san);
    if (!v) return '';
    line.uci.push(`${v.from}${v.to}${v.promotion ?? ''}`);
    line.fen = v.after;
    if (!turnW) line.next++;
    return `V${line.ply}:${line.uci.join(',')}`;
  };
  for (const m of text.matchAll(MOVE)) {
    const [all, num, dots, san] = m;
    if (/[\p{L}\d.…-]/u.test(text[m.index! - 1] ?? '')) continue;
    let ply = ctx.ply;
    let ref = '';
    if (num) {
      const p = a.plies.find((q) => Math.ceil(q.ply / 2) === +num && q.color === (dots === '.' ? 'w' : 'b'));
      if (p && bare(p.san) === bare(san)) {
        ref = `G${p.ply}`;
        line = null;
      } else ref = follow(san, +num, dots === '.');
      if (!ref && !p) continue;
      if (p) ply = p.ply;
    } else {
      ref = follow(san);
      if (!ref && /^[a-h][1-8]$/.test(san)) continue; // a square, not a move
    }
    if (!ref && !ply) continue;
    if (!ref) {
      const p = a.plies[ply - 1];
      if (bare(p.san) === bare(san)) {
        ref = `G${ply}`;
        line = null;
      } else {
        const v = tryMove(p.fenBefore, san);
        if (v) {
          const fen = v.after;
          line = { ply, uci: [`${v.from}${v.to}${v.promotion ?? ''}`], fen, next: Math.ceil(ply / 2) + (p.color === 'b' ? 1 : 0) };
          ref = `V${ply}:${line.uci[0]}`;
        }
      }
    }
    if (!ref) continue;
    ctx.ply = +/^[GV](\d+)/.exec(ref)![1];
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
    let m = null;
    for (const u of uci.split(',')) m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    // green only when the engine agrees that it is the better move
    return { fen: c.fen(), from: m!.from, to: m!.to, color: uci === p.bestUci ? 'green' : 'blue' };
  } catch {
    return null;
  }
}
