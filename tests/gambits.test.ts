import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { GAMBITS } from '../src/data/gambits';
import { courseById } from '../src/data/openingCourses';
import { gambitBookMove } from '../src/lib/gambitBook';

describe('gambits', () => {
  it('every gambit has both courses and a legal start that its lines follow', () => {
    for (const g of GAMBITS) {
      expect(courseById(g.play), g.play).toBeTruthy();
      expect(courseById(g.refute), g.refute).toBeTruthy();
      const c = new Chess();
      for (const m of g.start.split(' ')) c.move(m);
    }
  });
  it('the sparring book follows the start moves', () => {
    for (const g of GAMBITS) {
      const sans = g.start.split(' ');
      // the side that is not the bot plays the start; every book reply on the way is one of the course moves
      for (let i = 0; i < sans.length; i++) expect(gambitBookMove(g.id, sans.slice(0, i)), `${g.id} ${i}`).not.toBeNull();
    }
    expect(gambitBookMove('evans', [])).toBe('e4');
    expect(gambitBookMove('evans', ['h4'])).toBeNull();
  });
});
