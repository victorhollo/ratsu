import { beforeEach, describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { expandVariations, importPgn, leftRepertoire, repCard, repCardKey, repGaps, repMoveAt, repStore, repToPgn, START } from '../src/lib/repertoire';
import { srsStore } from '../src/lib/srs';
import type { StoredGame } from '../src/lib/storage';

const plies = (sans: string) => {
  const c = new Chess();
  return sans.split(' ').map((san) => {
    const fenBefore = c.fen();
    const m = c.move(san);
    return { san: m.san, color: m.color, fenBefore };
  });
};
const game = (sans: string, me: 'w' | 'b') => ({ summary: { userColor: me }, analysis: { startFen: START, plies: plies(sans) } }) as unknown as StoredGame;

describe('repertoire', () => {
  beforeEach(() => {
    repStore.set(() => ({ w: {}, b: {} }));
    srsStore.set(() => ({}));
  });
  it('expands variations', () => {
    expect(expandVariations('1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6 *')).toEqual([
      ['e4', 'c5', 'Nf3'],
      ['e4', 'e5', 'Nf3', 'Nc6'],
    ]);
  });
  it('imports own moves from PGN with variations and makes cards', () => {
    const n = importPgn('[Event "x"]\n\n1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6 3. Bb5 {Ruy} *', 'w');
    expect(n).toBe(4); // e4, Nf3 vs c5, Nf3 vs e5, Bb5
    expect(repMoveAt('w', START)?.san).toBe('e4');
    const key = repCardKey('w', START);
    expect(srsStore.get()[key]).toBeTruthy();
    expect(repCard(key)?.move.san).toBe('e4');
    expect(importPgn('1. e4 e5 2. Nf3 *', 'w')).toBe(0);
    expect(repToPgn('w')).toContain('1. e4 e5 2. Nf3 Nc6 3. Bb5');
  });
  it('finds where a game left the repertoire', () => {
    importPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 *', 'w');
    expect(leftRepertoire(plies('e4 e5 Nf3 Nc6 Bc4'), 'w')).toMatchObject({ ply: 5, kind: 'left', played: 'Bc4', expected: { san: 'Bb5' } });
    expect(leftRepertoire(plies('e4 c5 Nf3'), 'w')).toMatchObject({ ply: 3, kind: 'ended' });
    expect(leftRepertoire(plies('e4 e5 Nf3 Nc6 Bb5'), 'w')).toBeNull();
    expect(leftRepertoire(plies('d4 d5'), 'w')).toMatchObject({ ply: 1, kind: 'left' });
  });
  it('lists gaps by how often opponents go there', () => {
    importPgn('1. e4 e5 2. Nf3 *', 'w');
    const gs = [game('e4 c5 Nf3', 'w'), game('e4 c5 d4', 'w'), game('e4 e6 d4', 'w'), game('e4 e5 Nf3', 'w')];
    const g = repGaps(gs, 'w');
    expect(g[0]).toMatchObject({ san: 'c5', n: 2, pct: 50, path: ['e4', 'c5'] });
    expect(g[1]).toMatchObject({ san: 'e6', n: 1, pct: 25 });
  });
});
