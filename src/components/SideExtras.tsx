import { dailyHistory, dailyStreak } from '../lib/daily';
import { currentWeek, goalStore, TC_FI } from '../lib/goal';
import { useGameIndex, type GameSummary } from '../lib/storage';
import { Icon } from './Icon';

const resultFor = (g: GameSummary) => {
  if (!g.userColor || g.result === '*') return '';
  if (g.result === '1/2-1/2') return 'd';
  return (g.result === '1-0') === (g.userColor === 'w') ? 'w' : 'l';
};
const RES_SHORT: Record<string, string> = { w: 'V', d: 'T', l: 'H', '': '–' };
const RES_FI: Record<string, string> = { w: 'Voitto', d: 'Tasapeli', l: 'Tappio', '': 'Tulos' };

/** Latest analysed games: one click back into any recent review. */
export function SideRecent({ current }: { current?: string }) {
  const games = useGameIndex().slice(0, 5);
  if (!games.length) return null;
  return (
    <section className="side-recent" aria-label="Viimeisimmät pelit">
      <div className="side-label">
        Viimeisimmät
        <a href="#/analyysi">Kaikki</a>
      </div>
      {games.map((g) => {
        const r = resultFor(g);
        const opp = g.userColor ? (g.userColor === 'w' ? g.black : g.white) : `${g.white} – ${g.black}`;
        const acc = g.userColor ? (g.userColor === 'w' ? g.accW : g.accB) : undefined;
        return (
          <a key={g.id} href={`#/peli/${g.id}`} className={`side-game ${current === g.id ? 'on' : ''}`} title={`${RES_FI[r]} – ${opp}`}>
            <span className={`side-res ${r}`}>{g.userColor ? RES_SHORT[r] : g.result === '1/2-1/2' ? '½' : g.result.replace('-', '–')}</span>
            <span className="side-opp">{opp}</span>
            {acc !== undefined && <span className="side-acc">{acc.toFixed(0)}</span>}
          </a>
        );
      })}
    </section>
  );
}

/** Elo goal at a glance, or a nudge to set one. */
export function SideGoal({ active }: { active: boolean }) {
  const goal = goalStore.use();
  const hist = dailyHistory.use();
  if (!goal)
    return (
      <a href="#/valmentaja/tavoite" className={`side-goal empty ${active ? 'on' : ''}`}>
        <span className="side-goal-ic"><Icon name="target" /></span>
        <span>
          <b>Aseta Elo-tavoite</b>
          <small>Saat viikoittaisen suunnitelman</small>
        </span>
      </a>
    );
  const wk = currentWeek(goal);
  const st = dailyStreak(hist, goal);
  return (
    <a href="#/valmentaja/tavoite" className={`side-goal ${active ? 'on' : ''}`}>
      <span className="side-goal-top">
        <b>
          <Icon name="target" /> {goal.target}
        </b>
        <small>{TC_FI[goal.tc]}</small>
        {st > 0 && (
          <span className="side-streak" title={`${st} päivän putki`}>
            <Icon name="flame" /> {st}
          </span>
        )}
      </span>
      <span className="side-bar">
        <i style={{ width: `${(wk / goal.weeks) * 100}%` }} />
      </span>
      <small className="side-goal-wk">
        Viikko {wk}/{goal.weeks}
      </small>
    </a>
  );
}
