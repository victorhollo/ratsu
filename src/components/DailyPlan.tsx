import { focusText, PLAN_LENS, planLen, type DailyItem } from '../lib/daily';
import { navigate } from '../lib/router';
import { toggleManual, useDaily, type DailyState } from '../lib/useDaily';
import type { SkillProfile } from '../lib/skills';
import type { ProfileData } from '../lib/useProfile';
import { runPlan } from '../lib/runPlan';
import { Icon } from './Icon';
import { Card, Spinner } from './ui';
import { T } from '../lib/i18n';

const DAYS = [T('ma'), T('ti'), T('ke'), T('to'), T('pe'), T('la'), T('su')];
/** actions the app cannot see being done: ticked by hand */
const MANUAL = new Set(['lesson']);

/** First exercise of the day that is not done yet. */
export const nextItem = (d: DailyState | null): DailyItem | undefined => d?.plan.items.find((it, i) => d.progress[i] < it.target);

export function DailyPlan({ data, skills }: { data: ProfileData | null; skills: SkillProfile | null }) {
  return <PlanCard d={useDaily(data, skills)} />;
}

/** The day's exercises. */
export function PlanCard({ d }: { d: DailyState | null }) {
  const len = planLen.use();
  if (!d) return <Card className="daily-card"><Spinner text={T('Ladataan päivän suunnitelmaa…')} /></Card>;
  const { plan, progress, done, minutes, streak, week } = d;
  const total = plan.items.length;
  const all = total > 0 && done === total;
  const today = (new Date().getDay() + 6) % 7;
  const focus = focusText(plan);
  const h = plan.headline;
  const next = nextItem(d);
  return (
    <Card className="daily-card">
      <div className="dp-head">
        <div>
          <h2>{T('Päivän suunnitelma')}</h2>
          <small>{all ? T('Kaikki tehty') : T`${done}/${total} tehty · noin ${minutes} min`}</small>
        </div>
        {!d.fromGoal && (
          <div className="seg dp-len" role="group" aria-label={T('Suunnitelman pituus')}>
            {PLAN_LENS.map((m) => (
              <button key={m} className={m === len ? 'on' : ''} onClick={() => planLen.set(m)}>
                {T`${m} min`}
              </button>
            ))}
          </div>
        )}
        <div className="dp-streak" title={streak ? T`${streak} päivän putki – harjoittelit ${streak === 1 ? T('tänään tai eilen') : T`${streak} päivänä peräkkäin`}` : T('Tee yksikin harjoitus, niin putki alkaa')}>
          <span className={`dp-flame ${streak ? 'on' : ''}`}>
            <Icon name="flame" />
            {streak}
          </span>
          <span className="dp-week" aria-label={T('Tämä viikko')}>
            {week.map((x, i) => (
              <i key={i} className={`${x === 2 ? 'full' : x === 1 ? 'part' : x === null ? 'future' : ''} ${i === today ? 'today' : ''}`} title={DAYS[i]}>
                {DAYS[i][0].toUpperCase()}
              </i>
            ))}
          </span>
        </div>
      </div>

      {h && (
        <p className="dp-line">
          {h.text}
          {focus && !d.fromGoal && <> {focus}</>}{' '}
          {h.gameId && (
            <button className="dp-link" onClick={() => navigate(`peli/${h.gameId}${h.ply ? `?siirto=${h.ply}` : ''}`)}>
              {h.ply ? T('Katso siirto') : T('Avaa peli')}
            </button>
          )}
        </p>
      )}

      <div className="dp-items">
        {plan.items.map((it, i) => {
          const p = progress[i];
          const ok = p >= it.target;
          const num = <span className={`dp-n ${ok ? 'done' : ''}`}>{ok ? <Icon name="check" /> : MANUAL.has(it.action.kind) ? i + 1 : `0${i + 1}`}</span>;
          return (
            <div key={it.id} className={`dp-item ${ok ? 'done' : ''} ${it === next ? 'next' : ''}`}>
              {MANUAL.has(it.action.kind) ? (
                <button className="dp-tick" onClick={() => toggleManual(it.id)} aria-label={ok ? T('Merkitse tekemättömäksi') : T('Merkitse tehdyksi')}>
                  {num}
                </button>
              ) : (
                num
              )}
              <button className="dp-main" onClick={() => runPlan(it.action)}>
                <span className="dp-text">
                  <strong>{it.title}</strong>
                  <span className="dp-desc">{it.desc}</span>
                </span>
                <span className="dp-meta">
                  {ok ? (
                    <b>{T('Tehty')}</b>
                  ) : it.target > 1 ? (
                    <>
                      <b>
                        {p}/{it.target}
                      </b>
                      <small>{it.unit}</small>
                    </>
                  ) : (
                    <>
                      <b>{it.minutes}</b>
                      <small>{T('min')}</small>
                    </>
                  )}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {all && <p className="dp-done">{T('Päivän suunnitelma tehty')}{streak > 1 ? T` – putki jatkuu: ${streak} päivää` : ''}{T('. Huomenna uudet harjoitukset.')}</p>}
    </Card>
  );
}
