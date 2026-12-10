import { describe, expect, it } from 'vitest';
import { answer, fmtMs, makeSet, nextCycle, startSet, targetDays } from '../src/lib/woodpecker';
import type { Puzzle } from '../src/lib/puzzles';

const list: Puzzle[] = Array.from({ length: 500 }, (_, i) => ({ id: 'p' + i, fen: '', moves: [], rating: 800 + i * 2, themes: [] }));

describe('woodpecker', () => {
  it('makes a set of 100 near the level, easy first, repeatable by seed', () => {
    const a = makeSet(list, 1300, 7);
    expect(a).toHaveLength(100);
    expect(new Set(a).size).toBe(100);
    const r = a.map((id) => list.find((p) => p.id === id)!.rating);
    expect([...r].sort((x, y) => x - y)).toEqual(r);
    expect(Math.max(...r.map((x) => Math.abs(x - 1200)))).toBeLessThanOrEqual(150);
    expect(makeSet(list, 1300, 7)).toEqual(a);
  });
  it('counts answers and closes the cycle at the end', () => {
    let w = startSet(['a', 'b'], 1200);
    w = answer(w, true, 5000, 1);
    expect(w.cycles[0]).toMatchObject({ idx: 1, ok: 1, ms: 5000 });
    expect(w.cycles[0].end).toBeUndefined();
    w = answer(w, false, 10 * 60 * 1000, 2);
    expect(w.cycles[0]).toMatchObject({ idx: 2, ok: 1, ms: 5000 + 180000, end: 2 });
    expect(answer(w, true, 1)).toBe(w);
    w = nextCycle(w, 3);
    expect(w.cycles).toHaveLength(2);
    expect(w.cycles[1]).toMatchObject({ idx: 0, ok: 0, start: 3 });
  });
  it('targets and times', () => {
    expect([1, 2, 3, 4, 5, 6].map(targetDays)).toEqual([14, 7, 4, 2, 1, 1]);
    expect(fmtMs(40000)).toBe('40 s');
    expect(fmtMs(65 * 60000)).toBe('1 h 5 min');
  });
});
