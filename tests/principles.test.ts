import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { reclassify } from '../src/lib/analysis';
import { ruleById } from '../src/data/principles';
import { ruleRates, perGame } from '../src/lib/ruleStats';

const games = JSON.parse(readFileSync(new URL('./fixtures/games.json', import.meta.url), 'utf8'));

describe('broken rules', async () => {
  const all = await Promise.all(games.map(async (g: { summary: { id: string }; pgn: string; analysis: never }) => ({ ...g, analysis: await reclassify(g.pgn, g.analysis) })));
  const ruleAt = (id: string, ply: number) => all.find((g) => g.summary.id === id)!.analysis.plies[ply - 1].rule?.id;

  it('names the rule a mistake broke', () => {
    expect(ruleAt('g1lndt6q', 36)).toBe('uhka');
    expect(ruleAt('g7kb1sj', 42)).toBe('suojaton');
    expect(ruleAt('gz2xdzg', 56)).toBe('haarukka');
    expect(ruleAt('g1lndt6q', 16)).toBe('linjassa');
  });

  it('only known rules, no broken texts, never on good moves', () => {
    for (const g of all)
      for (const p of g.analysis.plies) {
        if (!p.rule) continue;
        expect(ruleById(p.rule.id)).toBeTruthy();
        expect(p.rule.text).not.toMatch(/undefined|NaN|null/);
        expect(['inaccuracy', 'mistake', 'blunder', 'miss']).toContain(p.cls);
      }
  });

  it('rates count own moves only', () => {
    const rates = ruleRates(all);
    for (const r of rates) expect(r.now + r.before).toBeGreaterThan(0);
    expect(perGame(3, 2)).toBe('1,5');
  });
});
