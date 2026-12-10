import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { chooseMove, hangChance, hangingMoves, styleBonus, temperature } from '../src/lib/humanBot';
import type { EngineLine } from '../src/lib/engine';

const L = (uci: string, cp: number): EngineLine => ({ pv: [uci], score: { cp }, depth: 10 });
const seq = (xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};

describe('human bot', () => {
  it('weaker bots are looser and slip more', () => {
    expect(temperature(400)).toBeGreaterThan(temperature(2200));
    expect(hangChance(700)).toBeGreaterThan(hangChance(1600));
    expect(hangChance(2000)).toBe(0);
  });

  it('a strong bot almost always picks the best move', () => {
    const fen = new Chess().fen();
    const lines = [L('e2e4', 30), L('a2a3', -60)];
    let best = 0;
    for (let i = 0; i < 200; i++) if (chooseMove(fen, lines, { elo: 2600 }, 20) === 'e2e4') best++;
    expect(best).toBeGreaterThan(195);
  });

  it('a weak bot sometimes picks a worse move', () => {
    const fen = new Chess().fen();
    const lines = [L('e2e4', 30), L('a2a3', -60)];
    const picks = new Set<string>();
    for (let i = 0; i < 300; i++) picks.add(chooseMove(fen, lines, { elo: 400 }, 20)!);
    expect(picks.has('a2a3')).toBe(true);
  });

  it('finds moves that leave a piece hanging', () => {
    // Nd4 drops the knight to exd4
    const fen = 'rnbqkb1r/ppp2ppp/3p1n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 4';
    const h = hangingMoves(fen);
    expect(h).toContain('f3d4');
    expect(h).not.toContain('b1c3');
  });

  it('plays from its own book first', () => {
    const fen = new Chess().fen();
    const key = fen.split(' ').slice(0, 4).join(' ');
    expect(chooseMove(fen, [L('e2e4', 30)], { elo: 1500, book: { [key]: [['d2d4', 5]] } }, 0, seq([0.5]))).toBe('d2d4');
  });

  it('styles like their kind of moves', () => {
    // queen trade available
    const fen = '4k3/8/8/3q4/8/8/8/3QK3 w - - 0 1';
    expect(styleBonus(fen, 'd1d5', 'endgame', 40)).toBe(10);
    expect(styleBonus(fen, 'd1d5', 'normal', 40)).toBe(0);
    expect(styleBonus(new Chess().fen(), 'e1g1', 'wall', 10)).toBe(0); // illegal: no bonus
  });
});
