import { useMemo } from 'react';
import { recentGames } from '../lib/daily';
import { leaks, TYPE_INFO } from '../lib/mistakeTypes';
import { themeFi } from '../lib/puzzles';
import type { StoredGame } from '../lib/storage';
import { runPlan } from '../lib/runPlan';
import { Card } from './ui';

/** The three mistake types that cost the most winning chances in recent games, each with its practice. */
export function LeakCard({ games }: { games: StoredGame[] }) {
  const recent = useMemo(() => recentGames(games), [games]);
  const top = useMemo(() => leaks(recent).slice(0, 3), [recent]);
  if (!top.length) return null;
  return (
    <Card title="Kolme suurinta pistevuotoasi">
      <p className="muted small">{recent.length} viime peliä · −% = menetetyt voittomahdollisuudet per peli</p>
      {top.map((l, i) => {
        const t = TYPE_INFO[l.type];
        return (
          <div key={l.type} className="weak">
            <div className="weak-h">
              <strong>
                {i + 1}. {t.title}
              </strong>
              <span className="muted small nowrap">
                −{Math.round(l.perGame)} % · {l.n} kertaa
              </span>
            </div>
            <p className="small">{t.tip}</p>
            <button className="btn small" onClick={() => runPlan(l.action)}>
              {l.action.kind === 'puzzles' && l.action.theme && l.type === 'tactic' ? `Tehtäviä: ${themeFi(l.action.theme).toLowerCase()}` : t.label}
            </button>
          </div>
        );
      })}
    </Card>
  );
}
