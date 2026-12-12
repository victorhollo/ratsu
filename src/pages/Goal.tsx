import { useEffect, useMemo, useRef, useState } from 'react';
import { Back, Card, Go, Markdown, PageHead, Progress, Spinner } from '../components/ui';
import { aiKey, askAI, CoachError, profileContext } from '../lib/ai';
import {
  buildPlan, currentRating, currentWeek, feasibility, filterHistory, goalContext, goalStore, mainPool, ratingHistory, TC_FI, weekdayMon,
  type Goal, type GoalPlan, type RatingPoint, type TimeClass,
} from '../lib/goal';
import { navigate } from '../lib/router';
import { puzzleStats } from '../lib/puzzles';
import { n1, getSettings } from '../lib/storage';
import { useProfile, type ProfileData } from '../lib/useProfile';
import { BatchImport, runPlan } from './Coach';
import { DailyPlan } from '../components/DailyPlan';
import { useSkills } from '../lib/useDaily';
import { T } from '../lib/i18n';

const DAYS = [T('Ma'), T('Ti'), T('Ke'), T('To'), T('Pe'), T('La'), T('Su')];
const SRC_FI: Record<string, string> = { 'chess.com': 'Chess.com', lichess: 'Lichess', '': T('Kaikki') };

export function GoalCoach() {
  const data = useProfile();
  const goal = goalStore.use();
  const [edit, setEdit] = useState(false);
  const hist = useMemo(() => (data ? ratingHistory(data.games) : []), [data]);
  if (!data) return <Spinner text={T('Ladataan pelejäsi…')} />;
  const p = data.profile;
  return (
    <div className="page goal-page">
      <Back to="valmentaja">{T('Valmentaja')}</Back>
      <PageHead title={T('Tavoite.')} grey={T('Askel kerrallaan ylös.')} art="steps" />
      {!p ? (
        <>
          <Card title={T('Aloita analysoimalla pelisi')}>
            <p>{T('Tavoitevalmentaja vertaa peliesi tilastoja tavoitetasosi pelaajiin ja tekee niiden perusteella viikko-ohjelman. Analysoi ensin vähintään 5–10 viimeisintä peliäsi.')}</p>
          </Card>
          <BatchImport />
        </>
      ) : !goal || edit ? (
        <GoalSetup hist={hist} data={data} old={goal} onDone={() => setEdit(false)} />
      ) : (
        <GoalView goal={goal} hist={hist} data={data} onEdit={() => setEdit(true)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- setup

function GoalSetup({ hist, data, old, onDone }: { hist: RatingPoint[]; data: ProfileData; old: Goal | null; onDone: () => void }) {
  const pool = mainPool(hist);
  const [tc, setTc] = useState<TimeClass>(old?.tc ?? pool?.tc ?? 'rapid');
  const [source, setSource] = useState(old?.source ?? pool?.source ?? '');
  const h = filterHistory(hist, tc, source);
  const detected = currentRating(h);
  const [manual, setManual] = useState<number | null>(null);
  const cur = manual ?? detected ?? data.profile!.estRating;
  const [target, setTarget] = useState(old?.target ?? Math.round((cur + 200) / 50) * 50);
  const [weeks, setWeeks] = useState(old?.weeks ?? 12);
  const [minutes, setMinutes] = useState(old?.minutes ?? 30);
  const f = feasibility(cur, target, weeks, minutes);
  const sources = [...new Set(hist.map((x) => x.source))];

  function save() {
    const p = data.profile!;
    goalStore.set({
      target, tc, source, weeks, minutes,
      start: old && old.tc === tc && old.source === source ? old.start : Date.now(),
      startRating: old && old.tc === tc && old.source === source ? old.startRating : cur,
      startAcc: old?.startAcc ?? p.avgAcc,
      startBlunders: old?.startBlunders ?? p.perGame.blunder,
      done: old?.done ?? {},
    });
    onDone();
  }

  return (
    <Card title={old ? T('Muokkaa tavoitetta') : T('Aseta tavoite')}>
      <div className="goal-form">
        <label>{T('Aikaluokka')}</label>
        <div className="seg">
          {(['bullet', 'blitz', 'rapid', 'daily'] as TimeClass[]).map((t) => (
            <button key={t} className={t === tc ? 'on' : ''} onClick={() => { setTc(t); setManual(null); }}>
              {TC_FI[t]}
            </button>
          ))}
        </div>
        {sources.length > 1 && (
          <>
            <label>{T('Palvelu')}</label>
            <div className="seg">
              {['', ...sources].map((s) => (
                <button key={s} className={s === source ? 'on' : ''} onClick={() => { setSource(s); setManual(null); }}>
                  {SRC_FI[s] ?? s}
                </button>
              ))}
            </div>
          </>
        )}
        <label>{T('Nykyinen vahvuus')}</label>
        <div className="row wrap">
          <input type="number" className="num-input" value={cur} min={100} max={3200} step={10} onChange={(e) => setManual(+e.target.value || null)} />
          <span className="muted small">{detected ? T`viimeisimmistä peleistäsi (${h.length} kpl)` : T('arvio analyysin perusteella – voit korjata')}</span>
        </div>
        <label>{T('Tavoite')}</label>
        <div className="row wrap">
          <input type="number" className="num-input" value={target} min={cur} max={3200} step={25} onChange={(e) => setTarget(+e.target.value)} />
          <div className="chips">
            {[100, 200, 300, 500].map((d) => (
              <button key={d} className="chip" onClick={() => setTarget(Math.round((cur + d) / 50) * 50)}>+{d}</button>
            ))}
          </div>
        </div>
        <label>{T('Aikaa tavoitteelle')}</label>
        <div className="seg">
          {[4, 8, 12, 26, 52].map((w) => (
            <button key={w} className={w === weeks ? 'on' : ''} onClick={() => setWeeks(w)}>
              {w < 26 ? T`${w} vk` : w === 26 ? T('6 kk') : T('1 v')}
            </button>
          ))}
        </div>
        <label>{T('Minuuttia päivässä')}</label>
        <div className="seg">
          {[15, 30, 45, 60, 90].map((m) => (
            <button key={m} className={m === minutes ? 'on' : ''} onClick={() => setMinutes(m)}>{m}</button>
          ))}
        </div>
      </div>
      <p className={`goal-feas ${f.tone}`}>
        <strong>{f.label}</strong> {T('– tällä harjoitusmäärällä tyypillinen kehitys on noin')} <strong>{f.expected}</strong> {weeks} {T('viikossa.')}
        {target <= cur && T(' Tavoite on jo saavutettu – nosta rimaa!')}
      </p>
      <div className="row">
        <Go disabled={target <= cur} onClick={save}>{old ? T('Tallenna') : T('Tee suunnitelma')}</Go>
        {old && <button className="btn ghost" onClick={onDone}>{T('Peruuta')}</button>}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- main view

function GoalView({ goal, hist, data, onEdit }: { goal: Goal; hist: RatingPoint[]; data: ProfileData; onEdit: () => void }) {
  const skills = useSkills(data);
  const p = data.profile!;
  const pz = puzzleStats.use();
  const plan = useMemo(() => buildPlan(goal, p, pz.rating, data.drills.length > 0), [goal, p, pz.rating, data.drills.length]);
  const pts = filterHistory(hist, goal.tc, goal.source);
  const cur = currentRating(pts.filter((x) => x.t >= goal.start - 30 * 864e5)) ?? goal.startRating;
  const wk = currentWeek(goal);
  const elapsed = Math.min(1, (Date.now() - goal.start) / (goal.weeks * 7 * 864e5));
  const expected = Math.round(goal.startRating + (goal.target - goal.startRating) * elapsed);
  const progress = Math.max(0, Math.min(1, (cur - goal.startRating) / Math.max(1, goal.target - goal.startRating)));
  const reached = cur >= goal.target;
  const status = reached ? T('Tavoite saavutettu!') : cur >= expected + 15 ? T('Edellä aikataulua') : cur >= expected - 30 ? T('Aikataulussa') : T('Jäljessä aikataulusta');
  const [showWeek, setShowWeek] = useState(wk);
  const days = Math.max(0, Math.ceil((goal.start + goal.weeks * 7 * 864e5 - Date.now()) / 864e5));

  return (
    <>
      <div className="goal-hero dark">
        <div className="goal-nums">
          <div><small>{T('Alku')}</small><strong>{goal.startRating}</strong></div>
          <div className="now"><small>{T('Nyt')}</small><strong>{cur}</strong></div>
          <div><small>{T('Tavoite')}</small><strong>{goal.target}</strong></div>
        </div>
        <Progress value={progress} max={1} label={`${Math.round(progress * 100)} %`} />
        <div className="row wrap small">
          <span className={`goal-status ${reached || cur >= expected - 30 ? 'good' : 'bad'}`}>{status}</span>
          <span className="muted">
            {TC_FI[goal.tc]}{goal.source ? ` · ${SRC_FI[goal.source]}` : ''} {T('· viikko')} {wk}/{goal.weeks} · {days} {T('pv jäljellä · aikataulun mukaan nyt ~')}{expected}
          </span>
          <span className="grow" />
          <button className="btn small ghost" onClick={onEdit}>{T('Muokkaa')}</button>
        </div>
      </div>

      <DailyPlan data={data} skills={skills} />

      <div className="two-col">
        <Card title={T('Vahvuuden kehitys')}>
          <RatingChart pts={pts} goal={goal} />
          <p className="muted small">
            {T`${pts.length} analysoitua ${TC_FI[goal.tc].toLowerCase()}-peliä. Yläviiva on tavoite ${goal.target}, katkoviiva aikataulu sinne. Analysoi uusia pelejä, niin käyrä päivittyy.`}
          </p>
        </Card>
        <Card title={T`Ero ${goal.target}-tasoon`}>
          <div className="gaps">
            {plan.focus.map((g) => (
              <div key={g.area} className="goal-gap">
                <div className="row">
                  <strong className="grow">{g.title}</strong>
                  <span className="small">{g.now}</span>
                  <span className="muted small">→ {g.goal}</span>
                </div>
                <div className={`gap-bar ${g.gap < 0.05 ? 'ok' : g.gap < 0.35 ? 'mid' : 'far'}`}>
                  <i style={{ width: `${g.pct}%` }} />
                </div>
                {g.gap >= 0.05 && <p className="muted small">{g.tip}</p>}
              </div>
            ))}
          </div>
          {goal.startAcc !== undefined && (
            <p className="small">
              {T('Aloituksesta: tarkkuus')} {n1(goal.startAcc)} → {n1(p.avgAcc)} {T('%, möhläykset')} {goal.startBlunders !== undefined && n1(goal.startBlunders)} → {n1(p.perGame.blunder)} {T('/ peli.')}
            </p>
          )}
        </Card>
      </div>

      <Card title={T('Suunnitelma')}>
        <div className="milestones">
          {plan.milestones.map((m) => (
            <div key={m.week} className={`ms ${cur >= m.rating ? 'done' : wk >= m.week ? 'late' : ''}`}>
              <small>{T`Viikko ${m.week}`}</small>
              <strong>{m.rating}</strong>
              <span className="muted small">{m.text}</span>
            </div>
          ))}
        </div>
        <div className="week-tabs">
          {plan.weeks.map((w) => (
            <button key={w.n} className={`${w.n === showWeek ? 'on' : ''} ${w.n === wk ? 'cur' : ''}`} onClick={() => setShowWeek(w.n)}>
              {w.n}
            </button>
          ))}
        </div>
        {(() => {
          const w = plan.weeks[showWeek - 1];
          if (!w) return null;
          return (
            <>
              <p><strong>{T`Viikko ${w.n} · ${w.block}`}</strong><br /><span className="muted small">{w.focus}</span></p>
              <div className="week-grid">
                {w.days.map((items, d) => (
                  <div key={d} className={`wday ${w.n === wk && d === weekdayMon() ? 'today' : ''}`}>
                    <strong>{DAYS[d]}</strong>
                    {items.map((it, i) => (
                      <button key={i} className="wday-it" onClick={() => runPlan(it.action)}>
                        {it.title} <span className="muted">{T`${it.minutes} min`}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </Card>

      <AiPlan goal={goal} cur={cur} plan={plan} data={data} />

      <BatchImport />
      <p>
        <button className="btn small ghost" onClick={() => confirm(T('Poistetaanko tavoite ja sen edistyminen?')) && goalStore.set(null)}>{T('Poista tavoite')}</button>
      </p>
    </>
  );
}

function RatingChart({ pts, goal }: { pts: RatingPoint[]; goal: Goal }) {
  const shown = pts.slice(-60);
  if (shown.length < 2) return <p className="muted">{T('Tarvitaan vähintään kaksi analysoitua peliä tästä aikaluokasta.')}</p>;
  const W = 320;
  const H = 150;
  const end = goal.start + goal.weeks * 7 * 864e5;
  const t0 = Math.min(shown[0].t, goal.start);
  const t1 = Math.max(shown[shown.length - 1].t, Math.min(end, Date.now() + 7 * 864e5));
  const vals = [...shown.map((x) => x.r), goal.target, goal.startRating];
  const lo = Math.min(...vals) - 25;
  const hi = Math.max(...vals) + 25;
  const x = (t: number) => ((t - t0) / Math.max(1, t1 - t0)) * W;
  const y = (r: number) => H - ((r - lo) / (hi - lo)) * H;
  const tEnd = Math.min(end, t1);
  const rEnd = goal.startRating + ((goal.target - goal.startRating) * (tEnd - goal.start)) / (end - goal.start);
  const d = shown.map((v, i) => `${i ? 'L' : 'M'}${x(v.t).toFixed(1)},${y(v.r).toFixed(1)}`).join('');
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="trend" role="img" aria-label={T('Vahvuuden kehitys')}>
      <line x1={0} x2={W} y1={y(goal.target)} y2={y(goal.target)} stroke="var(--text)" />
      <line x1={x(goal.start)} y1={y(goal.startRating)} x2={x(tEnd)} y2={y(rEnd)} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={d} fill="none" stroke="var(--text)" strokeWidth={2} strokeLinejoin="round" />
      {shown.map((v) => (
        <circle key={v.id} cx={x(v.t)} cy={y(v.r)} r={3} className={`tr-${v.result}`} onClick={() => navigate(`peli/${v.id}`)}>
          <title>{`${v.r} · ${new Date(v.t).toLocaleDateString('fi-FI')}`}</title>
        </circle>
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------- AI personalisation (on demand only)

const AI_SYSTEM = T`Olet kokenut shakkivalmentaja. Saat pelaajan tavoitteen, tilastot hänen analysoiduista peleistään ja automaattisesti lasketut erot tavoitetasoon.
Kirjoita suomeksi lyhyt, henkilökohtainen valmennussuunnitelma (enintään 220 sanaa), markdownina:
**Diagnoosi** – 2 virkettä: mikä pelaajaa eniten pidättelee juuri näiden lukujen perusteella.
**Kolme tärkeintä muutosta** – numeroitu lista, jokaisessa konkreettinen harjoitus ja mitattava tavoite.
**Pelaamisen säännöt** – 2–3 lyhyttä ohjetta otteluihin (esim. ajankäyttö, tarkistusrutiini).
Älä toista lukuja turhaan, älä keksi tietoja joita ei annettu.`;

function AiPlan({ goal, cur, plan, data }: { goal: Goal; cur: number; plan: GoalPlan; data: ProfileData }) {
  const key = `${goal.target}|${goal.tc}|${goal.weeks}|${goal.minutes}|${data.games.length}`;
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const saved = goal.ai;
  const shown = busy ? text : saved?.text ?? '';

  async function run() {
    const s = getSettings();
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    setBusy(true);
    setErr('');
    setText('');
    try {
      let acc = '';
      const full = await askAI(s, {
        effort: 'low',
        system: AI_SYSTEM,
        context: `${goalContext(goal, cur, plan)}\n\n${profileContext(data.profile!)}`,
        messages: [{ role: 'user', content: T('Tee minulle henkilökohtainen suunnitelma tavoitteeseeni.') }],
        maxTokens: 1500,
        onText: (t) => {
          acc += t;
          setText(acc);
        },
        signal: ctrl.current.signal,
      });
      goalStore.set((g) => g && { ...g, ai: { text: full || acc, key } });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError'))
        setErr(e instanceof CoachError ? e.message : `Virhe: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={T('AI-valmentajan arvio')}>
      {shown ? <Markdown text={shown} /> : !busy && <p className="muted">{T('AI lukee tilastosi ja tavoitteesi ja kirjoittaa sinulle henkilökohtaisen suunnitelman. Pyyntö lähtee vain, kun painat nappia.')}</p>}
      {busy && !text && <Spinner text={T('Valmentaja miettii…')} />}
      {err && <p className="error-text">{err}</p>}
      {!busy && !saved && !aiKey(getSettings()) ? (
        <button className="btn" onClick={() => navigate('asetukset')}>{T('Lisää AI-avain')}</button>
      ) : !busy && (!saved || saved.key !== key) && (
        <button className="btn primary" onClick={run}>{saved ? T('Päivitä arvio uusilla tiedoilla') : T('Pyydä AI-arvio')}</button>
      )}
    </Card>
  );
}
