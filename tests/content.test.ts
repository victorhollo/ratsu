import { readFileSync } from 'fs';
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { COURSES, parseLine } from '../src/data/openingCourses';

describe('opening courses', () => {
  it('every line is legal', () => {
    const bad: string[] = [];
    for (const c of COURSES) for (const l of c.lines) {
      const g = new Chess();
      for (const m of parseLine(l.pgn).moves) {
        try { g.move(m); } catch { bad.push(`${c.id}/${l.id} ${m}`); break; }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('puzzles', () => {
  it('every puzzle move is legal', () => {
    const rows: [string, string, string, number, string][] = JSON.parse(readFileSync(new URL('../public/data/puzzles.json', import.meta.url), 'utf8'));
    const bad: string[] = [];
    for (const [id, fen, moves] of rows) {
      const g = new Chess(fen);
      for (const u of moves.split(' ')) {
        try { g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { bad.push(id); break; }
      }
    }
    expect(bad).toEqual([]);
  });
});
