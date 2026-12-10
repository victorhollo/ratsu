import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { buildAnalysis, parsePgn, reclassify, CLS_INFO } from '../src/lib/analysis';
import { explainText, gameMove } from '../src/lib/explain';

const games = JSON.parse(readFileSync(new URL('./fixtures/games.json', import.meta.url), 'utf8'));

describe('classification', () => {
  it('marks a piece left en prise on purpose as brilliant (Rae8, vikke09 vs Agusnarro)', () => {
    const f = JSON.parse(readFileSync(new URL('./fixtures/brilliant.json', import.meta.url), 'utf8'));
    const a = buildAnalysis(parsePgn(f.pgn), f.positions, 18);
    const p = a.plies.find((x) => x.san === 'Rae8')!;
    expect(p.cls).toBe('brilliant');
    expect(a.plies.filter((x) => x.cls === 'brilliant')).toHaveLength(1);
  });

  it('gives every move a class, an accuracy 0..100 and a text', async () => {
    for (const g of games) {
      const a = await reclassify(g.pgn, g.analysis);
      for (const p of a.plies) {
        expect(Object.keys(CLS_INFO)).toContain(p.cls);
        expect(p.accuracy).toBeGreaterThanOrEqual(0);
        expect(p.accuracy).toBeLessThanOrEqual(100);
      }
      for (const c of ['w', 'b'] as const) {
        expect(a.accuracy[c]).toBeGreaterThan(0);
        expect(a.accuracy[c]).toBeLessThanOrEqual(100);
      }
    }
  });

  it('class counts stay the same (update the snapshot only on purpose)', async () => {
    const tot: Record<string, number> = {};
    for (const g of games) for (const p of (await reclassify(g.pgn, g.analysis)).plies) tot[p.cls] = (tot[p.cls] ?? 0) + 1;
    expect(tot).toMatchSnapshot();
  });
});

describe('explanations', () => {
  it('never print undefined, NaN or empty text', async () => {
    for (const g of games) {
      const a = await reclassify(g.pgn, g.analysis);
      for (let ply = 1; ply <= a.plies.length; ply++) {
        for (const you of ['w', 'b', undefined] as const) {
          const t = explainText(gameMove(a, ply), you);
          expect(t.trim().length).toBeGreaterThan(0);
          expect(t).not.toMatch(/undefined|NaN|null|\[object/);
          expect(t).not.toMatch(/ {2}|\s[.,]/);
        }
      }
    }
  });
});
