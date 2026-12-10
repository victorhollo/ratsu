import { describe, expect, it } from 'vitest';
import { bestStreak, CHALLENGES, everyNth, recordBotGame, reviewStreak, weekChallenge } from '../src/lib/motivation';

const base = { winRun: 0, winBest: 0, topBot: 0, fastestMate: 0, bosses: 0, gambitWins: 0 };

describe('motivation', () => {
  it('counts the review streak from today or yesterday', () => {
    const now = new Date('2026-12-11T10:00:00');
    expect(reviewStreak(['2026-12-09', '2026-12-10', '2026-12-11'], now)).toBe(3);
    expect(reviewStreak(['2026-12-09', '2026-12-10'], now)).toBe(2);
    expect(reviewStreak(['2026-12-08'], now)).toBe(0);
    expect(bestStreak(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-11'])).toBe(3);
  });
  it('keeps records', () => {
    let r = recordBotGame(base, { won: true, draw: false, elo: 1300, mateMoves: 20 });
    r = recordBotGame(r, { won: true, draw: false, elo: 1000, mateMoves: 12, gambit: true });
    r = recordBotGame(r, { won: false, draw: true, elo: 1600 });
    expect(r).toMatchObject({ winRun: 2, winBest: 2, topBot: 1300, fastestMate: 12, gambitWins: 1 });
    r = recordBotGame(r, { won: false, draw: false, elo: 1600 });
    expect(r.winRun).toBe(0);
    expect(r.winBest).toBe(2);
  });
  it('rotates the weekly challenge, same all week', () => {
    const a = weekChallenge(new Date('2026-12-07T09:00:00')).c.id;
    expect(weekChallenge(new Date('2026-12-13T22:00:00')).c.id).toBe(a);
    expect(weekChallenge(new Date('2026-12-14T09:00:00')).c.id).not.toBe(a);
    const seen = new Set(Array.from({ length: CHALLENGES.length }, (_, i) => weekChallenge(new Date(2026, 0, 5 + 7 * i, 12)).c.id));
    expect(seen.size).toBe(CHALLENGES.length);
  });
  it('words the rate', () => {
    expect(everyNth(2)).toBe('joka 2. pelissä');
    expect(everyNth(Infinity)).toBe('ei kertaakaan');
    expect(everyNth(1)).toBe('joka pelissä');
  });
});
