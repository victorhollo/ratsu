import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { AREAS, PUZZLES_PER_AREA, areaOpen, bossOpen } from '../src/data/campaign';

describe('campaign', () => {
  it('has 10 areas with bosses from 600 to 2200, rising', () => {
    expect(AREAS).toHaveLength(10);
    const e = AREAS.map((a) => a.boss.elo);
    expect(e[0]).toBe(600);
    expect(e[9]).toBe(2200);
    for (let i = 1; i < e.length; i++) expect(e[i]).toBeGreaterThan(e[i - 1]);
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(10);
    for (const a of AREAS) if (a.boss.fen) expect(new Chess(a.boss.fen).turn()).toBe(a.boss.side);
  });
  it('opens areas and bosses in order', () => {
    expect(areaOpen(0, {})).toBe(true);
    expect(areaOpen(1, {})).toBe(false);
    expect(areaOpen(1, { kyla: { boss: true } })).toBe(true);
    expect(bossOpen({ lesson: true, puzzles: PUZZLES_PER_AREA - 1 })).toBe(false);
    expect(bossOpen({ lesson: true, puzzles: PUZZLES_PER_AREA })).toBe(true);
  });
});
