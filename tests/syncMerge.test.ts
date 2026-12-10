import { describe, expect, it } from 'vitest';
import { changedFor, mergeSnaps, type Snap } from '../src/lib/syncMerge';

const snap = (p: Partial<Snap>): Snap => ({ app: 'ratsu', v: 2, at: '', local: {}, stamps: {}, games: {}, deleted: {}, ...p });
const game = (id: string, at: number, version = 8) => ({ summary: { id, analyzedAt: at }, analysis: { version } });

describe('sync merge', () => {
  it('takes the newer value of each key', () => {
    const a = snap({ local: { 'ratsu.puzzles': 'A', 'ratsu.courses': 'A' }, stamps: { 'ratsu.puzzles': 5, 'ratsu.courses': 1 } });
    const b = snap({ local: { 'ratsu.puzzles': 'B', 'ratsu.courses': 'B' }, stamps: { 'ratsu.puzzles': 2, 'ratsu.courses': 9 } });
    const m = mergeSnaps(a, b);
    expect(m.local).toEqual({ 'ratsu.puzzles': 'A', 'ratsu.courses': 'B' });
    expect(m.stamps).toEqual({ 'ratsu.puzzles': 5, 'ratsu.courses': 9 });
  });
  it('keeps keys only one side has, and never device-only keys', () => {
    const m = mergeSnaps(snap({ local: { 'ratsu.x': '1', 'ratsu.stamps': '{}' } }), snap({ local: { 'ratsu.y': '2', 'ratsu.syncToken': 't' } }));
    expect(m.local).toEqual({ 'ratsu.x': '1', 'ratsu.y': '2' });
  });
  it('joins games and keeps the newer analysis', () => {
    const a = snap({ games: { g1: game('g1', 1, 7), g2: game('g2', 1) } });
    const b = snap({ games: { g1: game('g1', 1, 8), g3: game('g3', 1) } });
    const m = mergeSnaps(a, b);
    expect(Object.keys(m.games).sort()).toEqual(['g1', 'g2', 'g3']);
    expect(m.games.g1.analysis.version).toBe(8);
  });
  it('drops a deleted game, but not one analysed again after the delete', () => {
    const a = snap({ games: {}, deleted: { g1: 10, g2: 10 } });
    const b = snap({ games: { g1: game('g1', 5), g2: game('g2', 20) } });
    const m = mergeSnaps(a, b);
    expect(Object.keys(m.games)).toEqual(['g2']);
    expect(m.deleted).toEqual({ g1: 10 });
  });
  it('tells whether this device has to take anything in', () => {
    const a = snap({ local: { 'ratsu.x': '1' }, stamps: { 'ratsu.x': 3 } });
    expect(changedFor(a, mergeSnaps(a, snap({})))).toBe(false);
    expect(changedFor(a, mergeSnaps(a, snap({ local: { 'ratsu.x': '2' }, stamps: { 'ratsu.x': 4 } })))).toBe(true);
  });
});
