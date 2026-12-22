import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { COURSES, sideOf } from '../src/data/openingCourses';
import type { EngineLine } from '../src/lib/engine';
import { bookMoves, fenAt, judge, pickDeviation, pickReply, spots, verdict } from '../src/lib/surprise';

const L = (uci: string, cp: number): EngineLine => ({ pv: [uci], score: { cp }, depth: 10 });

describe('surprise', () => {
  it('every course has a place where the opponent is to move', () => {
    for (const c of COURSES) {
      const s = spots(c, c.lines);
      expect(s.length, c.id).toBeGreaterThan(0);
      for (const x of s) expect(new Chess(fenAt(x.line, x.ply)).turn()).not.toBe(sideOf(c, x.line));
    }
  });
  it('never picks a course move, a gross blunder or a decided game', () => {
    const c = COURSES.find((x) => x.id === 'italialainen')!;
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
    const book = new Set(bookMoves(c, fen).keys());
    expect(book.has('f8c5') && book.has('g8f6')).toBe(true);
    const lines = [L('g8f6', 10), L('f8c5', 15), L('h7h6', 80), L('d8h4', 900)];
    for (let i = 0; i < 100; i++) expect(pickDeviation(fen, lines, book)!.uci).toBe('h7h6');
    expect(pickDeviation(fen, [L('h7h6', 2000)], book)).toBeNull();
  });
  it('the opponent never gives a piece away', () => {
    const fen = new Chess().fen();
    const lines = [L('e2e4', 30), L('d2d4', 25), L('g2g4', -500)];
    const got = new Set(Array.from({ length: 100 }, (_, i) => pickReply(fen, lines, () => i / 100)));
    expect([...got].sort()).toEqual(['d2d4', 'e2e4']);
    expect(pickReply(fen, [])).toBeNull();
  });
  it('judges a move from the evaluations around it', () => {
    const fen = new Chess().fen();
    const g = new Chess();
    g.move('g4');
    const x = judge({ fen, depth: 14, lines: [{ s: { cp: 30 }, pv: ['e2e4'] }] }, { fen: g.fen(), depth: 14, lines: [{ s: { cp: -400 }, pv: ['d7d5'] }] }, 'g2g4', 0);
    expect(verdict(x.p.cls)).toBe('bad');
    const k = new Chess();
    k.move('e4');
    expect(verdict(judge({ fen, depth: 14, lines: [{ s: { cp: 30 }, pv: ['e2e4'] }] }, { fen: k.fen(), depth: 14, lines: [{ s: { cp: 30 }, pv: ['e7e5'] }] }, 'e2e4', 0).p.cls)).toBe('good');
  });
});
