import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { improveGrade, improveSpots, mobility, tradeSpots, tradeVerdict } from '../src/lib/strategy';
import { BETTER, STRUCTURES } from '../src/data/structures';
import type { StoredGame } from '../src/lib/storage';

const ply = (fen: string, o: Record<string, unknown>) => ({ ply: 20, san: '', uci: '', color: 'w', fenBefore: fen, fenAfter: fen, wpBefore: 50, wpAfter: 50, loss: 0, accuracy: 100, cls: 'best', tags: [], text: '', phase: 'middlegame', ...o });
const game = (plies: unknown[]) => ({ summary: { id: 'g', userColor: 'w' }, pgn: '', analysis: { plies } }) as unknown as StoredGame;

describe('strategy', () => {
  it('grades and verdicts', () => {
    expect(tradeVerdict(1)).toBe('yes');
    expect(tradeVerdict(5)).toBeNull();
    expect(tradeVerdict(12)).toBe('no');
    expect(improveGrade(2)).toBe('best');
    expect(improveGrade(6)).toBe('ok');
    expect(improveGrade(20)).toBe('bad');
  });
  it('mobility counts moves for either side', () => {
    const start = new Chess().fen();
    expect(mobility(start, 'g1')).toBe(2);
    expect(mobility(start, 'b8')).toBe(2);
    expect(mobility(start, 'e4')).toBe(0);
  });
  it('finds improve and trade spots', () => {
    // White Nf3 can take an undefended-by-pawn Nd4? use: knights face each other, both defended.
    const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p3/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 5';
    const t = tradeSpots([game([ply(fen, { bestUci: 'd4c6' })])]);
    expect(t).toHaveLength(1);
    expect(t[0].san).toBe('Nxc6');
    const imp = improveSpots([game([ply(fen, { bestUci: 'f1c4' }), ply(fen, { bestUci: 'd4c6' }), ply(fen, { bestUci: 'a2a3' }), ply(fen, { bestUci: 'f1c4', phase: 'opening' })])]);
    expect(imp).toHaveLength(1);
  });
  it('structure and ending data is legal and has one right answer per question', () => {
    for (const s of STRUCTURES) {
      expect(() => new Chess(s.fen)).not.toThrow();
      for (const q of s.qs) {
        expect(() => new Chess(q.fen)).not.toThrow();
        expect(q.options.filter((o) => o.ok)).toHaveLength(1);
      }
    }
    for (const b of BETTER) expect(() => new Chess(b.fen)).not.toThrow();
  });
});
