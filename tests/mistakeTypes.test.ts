import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/storage', () => ({
  readJson: () => ({}),
  n1: (x: number) => String(x),
  createLocalStore: <T,>(_k: string, v: T) => ({ get: () => v, set: (n: T) => void (v = n), use: () => v }),
}));
import type { PlyAnalysis } from '../src/lib/analysis';
import { leaks, mistakeType } from '../src/lib/mistakeTypes';
import type { StoredGame } from '../src/lib/storage';
import { weekReport, weekStart } from '../src/lib/weekly';

const ply = (cls: string, tags: string[], loss = 20, color = 'w', phase = 'middlegame') =>
  ({ cls, tags: [phase, ...tags], loss, color, phase }) as unknown as PlyAnalysis;

const game = (id: string, date: string, plies: PlyAnalysis[]) =>
  ({
    summary: { id, userColor: 'w', analyzedAt: 0, date },
    pgn: `[Date "${date}"]`,
    analysis: { plies, meta: {}, opening: { name: 'Italian Game' } },
  }) as unknown as StoredGame;

describe('mistake types', () => {
  it('only real mistakes get a type', () => {
    expect(mistakeType(ply('inaccuracy', ['hangingPiece']))).toBeNull();
    expect(mistakeType(ply('best', []))).toBeNull();
  });
  it('picks the most telling cause first', () => {
    expect(mistakeType(ply('blunder', ['hangingPiece', 'timeTrouble']))).toBe('time');
    expect(mistakeType(ply('blunder', ['hangingPiece', 'allowedMate']))).toBe('king');
    expect(mistakeType(ply('blunder', ['allowedFork', 'hangingPiece']))).toBe('hanging');
    expect(mistakeType(ply('mistake', ['allowedFork']))).toBe('threat');
    expect(mistakeType(ply('mistake', ['lostMaterial']))).toBe('trade');
    expect(mistakeType(ply('miss', ['missedFork']))).toBe('tactic');
    expect(mistakeType(ply('mistake', ['positional'], 15, 'w', 'opening'))).toBe('opening');
    expect(mistakeType(ply('mistake', ['positional'], 15, 'w', 'endgame'))).toBe('endgame');
    expect(mistakeType(ply('mistake', ['positional']))).toBe('plan');
  });
  it('ranks leaks by winning chances lost per game and fits the action to the games', () => {
    const g = [
      game('a', '2026.12.01', [ply('miss', ['missedFork'], 30), ply('blunder', ['hangingPiece'], 40), ply('blunder', ['hangingPiece'], 40, 'b')]),
      game('b', '2026.12.02', [ply('miss', ['missedFork'], 30), ply('mistake', ['positional'], 12, 'w', 'opening')]),
    ];
    const l = leaks(g);
    expect(l.map((x) => x.type)).toEqual(['tactic', 'hanging', 'opening']);
    expect(l[0].perGame).toBe(30);
    expect(l[0].action).toEqual({ kind: 'puzzles', theme: 'fork' });
    expect(l[2].action).toEqual({ kind: 'course', id: expect.any(String) });
  });
});

describe('weekly report', () => {
  it('compares last week with the week before', () => {
    const now = new Date(2026, 11, 14, 10); // Monday
    const from = weekStart(now, 1);
    expect(new Date(from).getDate()).toBe(7);
    const g = [
      game('a', '2026.11.30', [ply('blunder', ['hangingPiece']), ply('blunder', ['hangingPiece'])]),
      game('b', '2026.12.08', [ply('blunder', ['hangingPiece'])]),
      game('c', '2026.12.14', [ply('blunder', ['hangingPiece'])]),
    ];
    const acts = [{ t: from + 1000, k: 'card' as const }, { t: from - 1000, k: 'card' as const }, { t: from + 2000, k: 'line' as const, d: 'x' }];
    const pz = { recent: [{ id: '2', ok: true, r: 1230, ts: from + 5000, themes: [] }, { id: '1', ok: true, r: 1210, ts: from + 4000, themes: [] }, { id: '0', ok: false, r: 1200, ts: from - 4000, themes: [] }] };
    const r = weekReport(g, acts, pz as never, now);
    expect(r.cards).toBe(1);
    expect(r.lines).toBe(1);
    expect(r.puzzles).toBe(2);
    expect(r.rating).toBe(30);
    expect(r.games).toEqual([1, 1]);
    expect(r.types).toEqual([{ type: 'hanging', was: 2, now: 1 }]);
  });
});
