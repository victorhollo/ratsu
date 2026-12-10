import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, ENDGAMES, endgameById } from '../src/data/endgames';
import { tbFor, tbPieces, tbText } from '../src/lib/tablebase';
import { typeOfKey } from '../src/lib/srs';

describe('endgame course', () => {
  it('positions are legal, unique and in a chapter', () => {
    const ids = new Set<string>();
    for (const e of ENDGAMES) {
      expect(ids.has(e.id)).toBe(false);
      ids.add(e.id);
      expect(CHAPTERS).toContain(e.chapter);
      expect(() => new Chess(e.fen)).not.toThrow();
      expect(endgameById(e.id)).toBe(e);
    }
  });
  it('review key type', () => {
    expect(typeOfKey('e:lucena')).toBe('endgame');
  });
});

describe('tablebase helpers', () => {
  const t = { cat: 'win' as const, dtm: 19, best: 'e1e2' };
  it('flips the result for the other side', () => {
    expect(tbFor(t, 'w', 'w')).toBe('win');
    expect(tbFor(t, 'w', 'b')).toBe('loss');
    expect(tbFor({ ...t, cat: 'draw' }, 'b', 'w')).toBe('draw');
  });
  it('texts', () => {
    expect(tbText(t, 'w', 'w')).toBe('Voitettu: matti 10 siirrossa.');
    expect(tbText({ ...t, cat: 'draw', dtm: null }, 'w', 'w')).toBe('Tasapeli parhaalla pelillä.');
    expect(tbPieces('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1')).toBe(3);
  });
});
