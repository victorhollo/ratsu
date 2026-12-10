import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { endOutcome, forcingMoves, materialOf, see } from '../src/lib/calc';
import type { Puzzle } from '../src/lib/puzzles';

const rows: [string, string, string, number, string][] = JSON.parse(readFileSync(new URL('../public/data/puzzles.json', import.meta.url), 'utf8'));
const all: Puzzle[] = rows.map(([id, fen, moves, rating, themes]) => ({ id, fen, moves: moves.split(' '), rating, themes: themes.split(' ') }));

describe('calc', () => {
  it('material and exchanges', () => {
    expect(materialOf('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(0);
    // pawn takes the undefended knight on d5
    expect(see('4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1', 'd5')).toBe(3);
    // knight defended by a pawn: taking with the queen loses
    expect(see('4k3/4p3/3n4/8/8/8/3Q4/4K3 w - - 0 1', 'd6')).toBe(0);
  });
  it('forcing moves are checks, captures and promotions', () => {
    const f = forcingMoves('4k3/8/8/3n4/4P3/8/8/R3K3 w - - 0 1').map((m) => m.san).sort();
    expect(f).toEqual(['Ra8+', 'exd5']);
  });
  it('puzzle outcomes look sane', () => {
    const n: Record<string, number> = {};
    for (const p of all) {
      const o = endOutcome(p);
      n[o.bucket] = (n[o.bucket] ?? 0) + 1;
      if (p.themes.some((t) => t.startsWith('mateIn'))) expect(o.bucket, p.id).toBe('mate');
    }
    console.log(n);
    expect(n.mate).toBeGreaterThan(500);
  });
});

import { puzzleStats, recordResult, targetRating, themeRatings } from '../src/lib/puzzles';
import { endsClearly } from '../src/lib/calc';

describe('theme ratings', () => {
  it('each theme gets its own rating and the aim follows success', () => {
    puzzleStats.set(() => ({ rating: 1500, games: 0, streak: 0, best: 1500, rushBest: 0, recent: [] }));
    const fork = { id: 'a', fen: '', moves: [], rating: 1500, themes: ['fork', 'middlegame'] };
    const pin = { id: 'b', fen: '', moves: [], rating: 1500, themes: ['pin'] };
    for (let i = 0; i < 6; i++) {
      recordResult(fork, true);
      recordResult(pin, false);
    }
    const r = themeRatings(3);
    expect(r.map((t) => t.theme)).toEqual(['pin', 'fork']); // weakest first, no phase tags
    expect(r[0].r).toBeLessThan(1500);
    expect(r[1].r).toBeGreaterThan(1500);
    // half right overall → aim a bit lower than your rating; all wrong in pin → lower still
    expect(targetRating()).toBeLessThan(puzzleStats.get().rating);
    expect(targetRating('pin')).toBeLessThan(targetRating('fork'));
  });
  it('count-to-the-end puzzles end on a capture or mate', () => {
    const rows: [string, string, string, number, string][] = JSON.parse(readFileSync(new URL('../public/data/puzzles.json', import.meta.url), 'utf8'));
    const n = rows.filter(([id, fen, moves, rating, themes]) => endsClearly({ id, fen, moves: moves.split(' '), rating, themes: themes.split(' ') })).length;
    expect(n).toBeGreaterThan(1500);
  });
});
