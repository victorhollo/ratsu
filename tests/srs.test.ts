import { describe, expect, it, vi } from 'vitest';

// the store module opens IndexedDB at load; the scheduler only needs a plain in-memory store
vi.mock('../src/lib/storage', () => ({
  readJson: () => ({}),
  createLocalStore: <T,>(_k: string, v: T) => ({ get: () => v, set: (n: T) => void (v = n), use: () => v }),
}));
import { DAILY_CAP, DAY, NEW_PER_DAY, buildQueue, gradeOf, schedule, type CardState } from '../src/lib/srs';

const now = new Date(2026, 11, 10, 12).getTime();

describe('srs schedule', () => {
  it('a learned line comes back after 1, ~2.5 and ~6 days', () => {
    let c = schedule(undefined, 'line', 'good', now);
    expect(c.due - now).toBe(DAY);
    let t = c.due;
    c = schedule(c, 'line', 'good', t);
    expect(Math.round((c.due - t) / DAY)).toBe(3);
    t = c.due;
    c = schedule(c, 'line', 'good', t);
    expect(Math.round((c.due - t) / DAY)).toBe(6);
  });
  it('a wrong answer brings the card back in minutes and shrinks the interval', () => {
    const c: CardState = { t: 'mistake', due: now, stab: 10, reps: 3, lapses: 0, last: now - 10 * DAY, added: 0 };
    const n = schedule(c, 'mistake', 'again', now);
    expect(n.due - now).toBeLessThan(60 * 60e3);
    expect(n.stab).toBe(3);
    expect(n.lapses).toBe(1);
  });
  it('grades from the answer', () => {
    expect(gradeOf(false, false, 1000)).toBe('again');
    expect(gradeOf(true, true, 1000)).toBe('hard');
    expect(gradeOf(true, false, 3000)).toBe('easy');
    expect(gradeOf(true, false, 20000)).toBe('good');
  });
});

describe('srs queue', () => {
  const card = (t: CardState['t'], due: number): CardState => ({ t, due, stab: 1, reps: 1, lapses: 0, last: due - DAY, added: 0 });
  it('mixes types, skips cards not due and limits new mistakes', () => {
    const state = { 'l:a:1': card('line', now - 1), 'l:a:2': card('line', now + DAY), 'p:x': card('puzzle', now - 5), 'm:g:3': card('mistake', now - 9) };
    const mistakes = ['m:g:3', ...Array.from({ length: 20 }, (_, i) => `m:n:${i}`)];
    const q = buildQueue({ mistakes, valid: () => true, state, now });
    expect(q.slice(0, 3)).toEqual(['m:g:3', 'l:a:1', 'p:x']);
    expect(q).not.toContain('l:a:2');
    expect(q.filter((k) => k.startsWith('m:n:')).length).toBe(NEW_PER_DAY);
  });
  it('drops mistakes whose game is gone and keeps the daily cap', () => {
    const state: Record<string, CardState> = { 'm:old:1': card('mistake', now - 1) };
    for (let i = 0; i < 50; i++) state['l:c:' + i] = card('line', now - i);
    const q = buildQueue({ mistakes: [], valid: () => true, state, now });
    expect(q).not.toContain('m:old:1');
    expect(q.length).toBe(DAILY_CAP);
  });
});
