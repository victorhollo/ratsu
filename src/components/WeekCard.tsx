import { useMemo } from 'react';
import { activity } from '../lib/activity';
import { TYPE_INFO } from '../lib/mistakeTypes';
import { puzzleStats } from '../lib/puzzles';
import type { StoredGame } from '../lib/storage';
import { hasReport, weekReport } from '../lib/weekly';
import { Card } from './ui';
import { mainProblem, rateLine } from '../lib/ruleStats';
import { ruleById } from '../data/principles';
import { T } from '../lib/i18n';

const dm = (t: number) => {
  const d = new Date(t);
  return `${d.getDate()}.${d.getMonth() + 1}.`;
};

/** "Mitä opit": last week's training and whether the same mistakes repeated less. */
export function WeekCard({ games, rows = 3, always = false }: { games: StoredGame[]; rows?: number; always?: boolean }) {
  const acts = activity.use();
  const pz = puzzleStats.use();
  const r = useMemo(() => weekReport(games, acts, pz), [games, acts, pz]);
  if (!always && !hasReport(r)) return null;
  const types = r.types.slice(0, rows);
  const mp = useMemo(() => mainProblem(games), [games]);
  const sign = r.rating === null ? '–' : r.rating > 0 ? `+${r.rating}` : r.rating < 0 ? `−${-r.rating}` : '±0';
  return (
    <Card className="week-card" title={T('Mitä opit viime viikolla')} actions={<span className="muted small">{dm(r.from)}–{dm(r.from + 6 * 864e5)}</span>}>
      <dl className="rating-mini week-mini">
        <div><dt>{T('Kortit')}</dt><dd>{r.cards}</dd></div>
        <div><dt>{T('Linjat')}</dt><dd>{r.lines}</dd></div>
        <div><dt>{T('Tehtävät')}</dt><dd>{r.puzzles}</dd></div>
        <div><dt>{T('Luku')}</dt><dd>{sign}</dd></div>
      </dl>
      {types.length > 0 ? (
        <ul className="week-types">
          {types.map((t) => (
            <li key={t.type} className={t.now < t.was ? 'better' : t.now > t.was ? 'worse' : ''}>
              {TYPE_INFO[t.type].did} <b>{t.was} → {t.now}</b> {T('kertaa')}
            </li>
          ))}
          {mp && ruleById(mp.id) && <li>{T('Pääongelma:')} {ruleById(mp.id)!.rule} <b>{rateLine(mp)}</b></li>}
          <li className="muted">{T`Pelejä ${r.games[0]} → ${r.games[1]}`}</li>
        </ul>
      ) : (
        <p className="muted small">{T('Ei analysoituja pelejä kahdelta viime viikolta.')}</p>
      )}
    </Card>
  );
}
