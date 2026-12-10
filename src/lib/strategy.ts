// Strategy drills from your own games: improve your worst piece, and "trade or not".
import { Chess, type Square } from 'chess.js';
import type { StoredGame } from './storage';
import { createLocalStore } from './storage';

/** First-try results: `${structureId}:${i}` for plan questions, `b:${i}` for "which is better". */
export const strategyProgress = createLocalStore<Record<string, boolean>>('ratsu.strategy', {});

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export interface Spot {
  gameId: string;
  ply: number;
  fen: string;
  color: 'w' | 'b';
}

/** Quiet middlegame positions from your games where the best move improves a piece (not a pawn, capture or check). */
export function improveSpots(games: StoredGame[]): Spot[] {
  const out: Spot[] = [];
  for (const g of games) {
    const me = g.summary.userColor;
    if (!me) continue;
    for (const p of g.analysis.plies) {
      if (p.color !== me || p.phase !== 'middlegame' || p.wpBefore < 30 || p.wpBefore > 70 || !p.bestUci) continue;
      const c = new Chess(p.fenBefore);
      if (c.inCheck()) continue;
      const piece = c.get(p.bestUci.slice(0, 2) as Square);
      if (!piece || piece.type === 'p' || piece.type === 'k' || c.get(p.bestUci.slice(2, 4) as Square)) continue;
      out.push({ gameId: g.summary.id, ply: p.ply, fen: p.fenBefore, color: me });
    }
  }
  return out;
}

export interface TradeSpot extends Spot {
  uci: string;
  san: string;
}

/** Positions from your games where you could trade a piece for an equal one (and the opponent can take back). */
export function tradeSpots(games: StoredGame[]): TradeSpot[] {
  const out: TradeSpot[] = [];
  for (const g of games) {
    const me = g.summary.userColor;
    if (!me) continue;
    for (const p of g.analysis.plies) {
      if (p.color !== me || p.phase === 'opening' || p.wpBefore < 25 || p.wpBefore > 75) continue;
      const c = new Chess(p.fenBefore);
      if (c.inCheck()) continue;
      for (const m of c.moves({ verbose: true })) {
        if (!m.captured || m.piece === 'p' || m.piece === 'k' || VAL[m.piece] !== VAL[m.captured] || m.promotion || m.san.includes('+')) continue;
        const x = new Chess(p.fenBefore);
        x.move(m);
        if (!x.moves({ verbose: true }).some((r) => r.to === m.to && r.captured)) continue;
        out.push({ gameId: g.summary.id, ply: p.ply, fen: p.fenBefore, color: me, uci: m.from + m.to, san: m.san });
        break;
      }
    }
  }
  return out;
}

/** Squares the piece on `sq` can move to (as if it were its side's turn). */
export function mobility(fen: string, sq: string): number {
  const parts = fen.split(' ');
  const c0 = new Chess(fen);
  const piece = c0.get(sq as Square);
  if (!piece) return 0;
  if (parts[1] !== piece.color) {
    parts[1] = piece.color;
    parts[3] = '-';
  }
  try {
    return new Chess(parts.join(' ')).moves({ square: sq as Square, verbose: true }).length;
  } catch {
    return 0;
  }
}

export type TradeAnswer = 'yes' | 'no';
/** Right answer from the win % lost by trading (null = too close to call). */
export function tradeVerdict(lossByTrade: number): TradeAnswer | null {
  if (lossByTrade <= 3) return 'yes';
  if (lossByTrade >= 8) return 'no';
  return null;
}

/** Grade for an improving move by win % lost against the best move. */
export function improveGrade(loss: number): 'best' | 'ok' | 'bad' {
  return loss <= 3 ? 'best' : loss <= 8 ? 'ok' : 'bad';
}
