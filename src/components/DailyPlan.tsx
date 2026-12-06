import { focusText } from '../lib/daily';
import { navigate } from '../lib/router';
import { toggleManual, useDaily } from '../lib/useDaily';
import type { SkillProfile } from '../lib/skills';
import type { ProfileData } from '../lib/useProfile';
import { runPlan } from '../pages/Coach';
import { Icon } from './Icon';
import { Card, Spinner } from './ui';

const DAYS = ['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'];
/** actions the app cannot see being done: ticked by hand */
const MANUAL = new Set(['lesson']);

function Ring({ v, n, done }: { v: number; n: number; done: boolean }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <span className={`dp-ring ${done ? 'done' : ''}`} aria-hidden>
      <svg className="dp-arc" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={r} className="bg" />
        {!done && v > 0 && <circle cx="20" cy="20" r={r} className="fg" strokeDasharray={`${c * v} ${c}`} />}
      </svg>
      {done ? <Icon name="check" /> : <b>{n}</b>}
    </span>
  );
}

export function DailyPlan({ data, skills }: { data: ProfileData | null; skills: SkillProfile | null }) {
  const d = useDaily(data, skills);
  if (!d) return <Card className="daily-card"><Spinner /></Card>;
  const { plan, progress, done, minutes, streak, week } = d;
  const total = plan.items.length;
  const all = total > 0 && done === total;
  const today = (new Date().getDay() + 6) % 7;
  const focus = focusText(plan);
  const h = plan.headline;
  return (
    <Card className={`daily-card ${all ? 'all-done' : ''}`}>
      <div className="dp-head">
        <div className="coach-who">
          <i>
            <Icon name="spark" />
          </i>
          <span>
            Päivän suunnitelma
            <small>{all ? 'Kaikki tehty' : `${done}/${total} tehty · noin ${minutes} min`}</small>
          </span>
        </div>
        <div className="dp-streak" title={streak ? `${streak} päivän putki – harjoittelit ${streak === 1 ? 'tänään tai eilen' : `${streak} päivänä peräkkäin`}` : 'Tee yksikin harjoitus, niin putki alkaa'}>
          <span className={`dp-flame ${streak ? 'on' : ''}`}>
            <Icon name="flame" />
            {streak}
          </span>
          <span className="dp-week" aria-label="Tämä viikko">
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
          {focus && !d.fromGoal && <> {focus}</>}
          {h.gameId && (
            <button className="dp-link" onClick={() => navigate(`peli/${h.gameId}${h.ply ? `?siirto=${h.ply}` : ''}`)}>
              {h.ply ? 'Katso siirto' : 'Avaa peli'} <Icon name="chev" />
            </button>
          )}
        </p>
      )}

      <div className="dp-items">
        {plan.items.map((it, i) => {
          const p = progress[i];
          const ok = p >= it.target;
          const manual = MANUAL.has(it.action.kind);
          return (
            <div key={it.id} className={`dp-item ${ok ? 'done' : ''}`}>
              {manual ? (
                <button className="dp-tick" onClick={() => toggleManual(it.id)} aria-label={ok ? 'Merkitse tekemättömäksi' : 'Merkitse tehdyksi'}>
                  <Ring v={0} n={i + 1} done={ok} />
                </button>
              ) : (
                <Ring v={p / it.target} n={i + 1} done={ok} />
              )}
              <button className="dp-main" onClick={() => runPlan(it.action)}>
                <span className="dp-text">
                  <strong>{it.title}</strong>
                  <span className="dp-desc">{it.desc}</span>
                </span>
                <span className="dp-meta">
                  {ok ? (
                    <b className="ok">Tehty</b>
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
                      <small>min</small>
                    </>
                  )}
                </span>
                <Icon name="chev" />
              </button>
            </div>
          );
        })}
      </div>

      {all && (
        <p className="dp-done">
          <Icon name="flame" /> Päivän suunnitelma tehty{streak > 1 ? ` – putki jatkuu: ${streak} päivää` : ''}. Huomenna uudet harjoitukset.
        </p>
      )}
    </Card>
  );
}
