import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, Markdown, Progress, Spinner } from '../components/ui';
import { askCoach, askGroq, CoachError, profileContext } from '../lib/ai';
import {
  buildPlan, currentRating, currentWeek, dayKey, feasibility, filterHistory, goalContext, goalStore, mainPool, ratingHistory, streak, TC_FI, weekdayMon,
  type Goal, type GoalPlan, type RatingPoint, type TimeClass,
} from '../lib/goal';
import { navigate } from '../lib/router';
import { puzzleStats } from '../lib/puzzles';
import { getSettings } from '../lib/storage';
import { useProfile, type ProfileData } from '../lib/useProfile';
import { BatchImport, runPlan } from './Coach';

const DAYS = ['Ma', 'Ti', 'Ke', 'To', 'Pe', 'La', 'Su'];
const SRC_FI: Record<string, string> = { 'chess.com': 'Chess.com', lichess: 'Lichess', '': 'Kaikki' };

export function GoalCoach() {
  const data = useProfile();
  const goal = goalStore.use();
  const [edit, setEdit] = useState(false);
  const hist = useMemo(() => (data ? ratingHistory(data.games) : []), [data]);
  if (!data) return <Spinner text="Ladataan pelejäsi…" />;
  const p = data.profile;
  return (
    <div className="page goal-page">
      <div>
        <div className="eyebrow">Valmentaja</div>
        <h1 className="large-title">Tavoitevalmentaja</h1>
      </div>
      {!p ? (
        <>
          <Card title="Aloita analysoimalla pelisi">
            <p>Tavoitevalmentaja vertaa peliesi tilastoja tavoitetasosi pelaajiin ja tekee niiden perusteella viikko-ohjelman. Analysoi ensin vähintään 5–10 viimeisintä peliäsi.</p>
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
    <Card title={old ? 'Muokkaa tavoitetta' : 'Aseta tavoite'}>
      <div className="goal-form">
        <label>Aikaluokka</label>
        <div className="seg">
          {(['bullet', 'blitz', 'rapid', 'daily'] as TimeClass[]).map((t) => (
            <button key={t} className={t === tc ? 'on' : ''} onClick={() => { setTc(t); setManual(null); }}>
              {TC_FI[t]}
            </button>
          ))}
        </div>
        {sources.length > 1 && (
          <>
            <label>Palvelu</label>
            <div className="seg">
              {['', ...sources].map((s) => (
                <button key={s} className={s === source ? 'on' : ''} onClick={() => { setSource(s); setManual(null); }}>
                  {SRC_FI[s] ?? s}
                </button>
              ))}
            </div>
          </>
        )}
        <label>Nykyinen vahvuus</label>
        <div className="row wrap">
          <input type="number" className="num-input" value={cur} min={100} max={3200} step={10} onChange={(e) => setManual(+e.target.value || null)} />
          <span className="muted small">{detected ? `viimeisimmistä peleistäsi (${h.length} kpl)` : 'arvio analyysin perusteella – voit korjata'}</span>
        </div>
        <label>Tavoite</label>
        <div className="row wrap">
          <input type="number" className="num-input" value={target} min={cur} max={3200} step={25} onChange={(e) => setTarget(+e.target.value)} />
          <div className="chips">
            {[100, 200, 300, 500].map((d) => (
              <button key={d} className="chip" onClick={() => setTarget(Math.round((cur + d) / 50) * 50)}>+{d}</button>
            ))}
          </div>
        </div>
        <label>Aikaa tavoitteelle</label>
        <div className="seg">
          {[4, 8, 12, 26, 52].map((w) => (
            <button key={w} className={w === weeks ? 'on' : ''} onClick={() => setWeeks(w)}>
              {w < 26 ? `${w} vk` : w === 26 ? '6 kk' : '1 v'}
            </button>
          ))}
        </div>
        <label>Harjoittelua päivässä</label>
        <div className="seg">
          {[15, 30, 45, 60, 90].map((m) => (
            <button key={m} className={m === minutes ? 'on' : ''} onClick={() => setMinutes(m)}>{m} min</button>
          ))}
        </div>
      </div>
      <p className={`goal-feas ${f.tone}`}>
        <strong>{f.label}</strong> – tällä harjoitusmäärällä tyypillinen kehitys on noin <strong>{f.expected}</strong> {weeks} viikossa.
        {target <= cur && ' Tavoite on jo saavutettu – nosta rimaa!'}
      </p>
      <div className="row">
        <button className="btn primary" disabled={target <= cur} onClick={save}>{old ? 'Tallenna' : 'Tee suunnitelma'}</button>
        {old && <button className="btn ghost" onClick={onDone}>Peruuta</button>}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- main view

function GoalView({ goal, hist, data, onEdit }: { goal: Goal; hist: RatingPoint[]; data: ProfileData; onEdit: () => void }) {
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
  const status = reached ? 'Tavoite saavutettu! 🎉' : cur >= expected + 15 ? 'Edellä aikataulua' : cur >= expected - 30 ? 'Aikataulussa' : 'Jäljessä aikataulusta';
  const [showWeek, setShowWeek] = useState(wk);
  const days = Math.max(0, Math.ceil((goal.start + goal.weeks * 7 * 864e5 - Date.now()) / 864e5));

  return (
    <>
      <div className="goal-hero">
        <div className="goal-nums">
          <div><small>Alku</small><strong>{goal.startRating}</strong></div>
          <div className="now"><small>Nyt</small><strong>{cur}</strong></div>
          <div><small>Tavoite</small><strong>{goal.target}</strong></div>
        </div>
        <Progress value={progress} max={1} label={`${Math.round(progress * 100)} %`} />
        <div className="row wrap small">
          <span className={`goal-status ${reached || cur >= expected - 30 ? 'good' : 'bad'}`}>{status}</span>
          <span className="muted">
            {TC_FI[goal.tc]}{goal.source ? ` · ${SRC_FI[goal.source]}` : ''} · viikko {wk}/{goal.weeks} · {days} pv jäljellä · aikataulun mukaan nyt ~{expected}
          </span>
          <span className="grow" />
          <button className="btn small ghost" onClick={onEdit}>Muokkaa</button>
        </div>
      </div>

      <TodayCard goal={goal} plan={plan} />

      <div className="two-col">
        <Card title="Vahvuuden kehitys">
          <RatingChart pts={pts} goal={goal} />
          <p className="muted small">
            {pts.length} analysoitua {TC_FI[goal.tc].toLowerCase()}-peliä. Katkoviiva = aikataulu tavoitteeseen. Analysoi uusia pelejä, niin käyrä päivittyy.
          </p>
        </Card>
        <Card title={`Ero ${goal.target}-tasoon`}>
          <div className="gaps">
            {plan.focus.map((g) => (
              <div key={g.area} className="gap-row">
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
              Aloituksesta: tarkkuus {goal.startAcc.toFixed(1)} → {p.avgAcc.toFixed(1)} %, möhläykset {goal.startBlunders?.toFixed(1)} → {p.perGame.blunder.toFixed(1)} / peli.
            </p>
          )}
        </Card>
      </div>

      <Card title="Suunnitelma">
        <div className="milestones">
          {plan.milestones.map((m) => (
            <div key={m.week} className={`ms ${cur >= m.rating ? 'done' : wk >= m.week ? 'late' : ''}`}>
              <small>Viikko {m.week}</small>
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
              <p><strong>Viikko {w.n} · {w.block}</strong><br /><span className="muted small">{w.focus}</span></p>
              <div className="week-grid">
                {w.days.map((items, d) => (
                  <div key={d} className={`wday ${w.n === wk && d === weekdayMon() ? 'today' : ''}`}>
                    <strong>{DAYS[d]}</strong>
                    {items.map((it, i) => (
                      <button key={i} className="wday-it" onClick={() => runPlan(it.action)}>
                        {it.title} <span className="muted">{it.minutes} min</span>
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
      <p style={{ textAlign: 'center' }}>
        <button className="btn small ghost" onClick={() => confirm('Poistetaanko tavoite ja sen edistyminen?') && goalStore.set(null)}>Poista tavoite</button>
      </p>
    </>
  );
}

function TodayCard({ goal, plan }: { goal: Goal; plan: GoalPlan }) {
  const wk = currentWeek(goal);
  const items = plan.weeks[wk - 1]?.days[weekdayMon()] ?? [];
  const key = dayKey();
  const done = goal.done[key] ?? [];
  const st = streak(goal);
  const toggle = (i: number) =>
    goalStore.set((g) => g && { ...g, done: { ...g.done, [key]: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] } });
  const total = items.reduce((s, x) => s + x.minutes, 0);
  return (
    <Card title={`Tänään · ${total} min`} actions={st > 0 ? <span className="streak">🔥 {st} pv</span> : undefined}>
      <div className="plan">
        {items.map((it, i) => (
          <div key={i} className={`plan-item today-it ${done.includes(i) ? 'is-done' : ''}`}>
            <button className="tick" aria-label={done.includes(i) ? 'Merkitse tekemättömäksi' : 'Merkitse tehdyksi'} onClick={() => toggle(i)}>
              {done.includes(i) ? '✓' : ''}
            </button>
            <button className="grow plain" onClick={() => { if (!done.includes(i)) toggle(i); runPlan(it.action); }}>
              <strong>{it.title}</strong>
              <span className="muted small block">{it.desc}</span>
            </button>
            <span className="muted small">{it.minutes} min</span>
          </div>
        ))}
      </div>
      {items.length > 0 && done.length >= items.length && <p className="ok-text small">Päivän harjoitukset tehty – hienoa! 💪</p>}
    </Card>
  );
}

function RatingChart({ pts, goal }: { pts: RatingPoint[]; goal: Goal }) {
  const shown = pts.slice(-60);
  if (shown.length < 2) return <p className="muted">Tarvitaan vähintään kaksi analysoitua peliä tästä aikaluokasta.</p>;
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
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="trend" role="img" aria-label="Vahvuuden kehitys">
      <line x1={0} x2={W} y1={y(goal.target)} y2={y(goal.target)} stroke="var(--accent)" strokeOpacity={0.5} strokeDasharray="2 4" />
      <text x={2} y={y(goal.target) - 4} fill="var(--accent)" fontSize={10}>{goal.target}</text>
      <line x1={x(goal.start)} y1={y(goal.startRating)} x2={x(tEnd)} y2={y(rEnd)} stroke="var(--warn)" strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={d} fill="none" stroke="#5aa9e6" strokeWidth={2} strokeLinejoin="round" />
      {shown.map((v) => (
        <circle key={v.id} cx={x(v.t)} cy={y(v.r)} r={3} className={`tr-${v.result}`} onClick={() => navigate(`peli/${v.id}`)}>
          <title>{`${v.r} · ${new Date(v.t).toLocaleDateString('fi-FI')}`}</title>
        </circle>
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------- AI personalisation (on demand only)

const AI_SYSTEM = `Olet kokenut shakkivalmentaja. Saat pelaajan tavoitteen, tilastot hänen analysoiduista peleistään ja automaattisesti lasketut erot tavoitetasoon.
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
    const groq = s.aiProvider === 'groq';
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    setBusy(true);
    setErr('');
    setText('');
    try {
      let acc = '';
      const full = await (groq ? askGroq : askCoach)({
        apiKey: groq ? s.groqKey : s.apiKey,
        model: groq ? s.groqModel : s.model,
        effort: 'low',
        system: AI_SYSTEM,
        context: `${goalContext(goal, cur, plan)}\n\n${profileContext(data.profile!)}`,
        messages: [{ role: 'user', content: 'Tee minulle henkilökohtainen suunnitelma tavoitteeseeni.' }],
        maxTokens: groq ? 3000 : 1500,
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
    <Card title="AI-valmentajan arvio">
      {shown ? <Markdown text={shown} /> : !busy && <p className="muted">AI lukee tilastosi ja tavoitteesi ja kirjoittaa sinulle henkilökohtaisen suunnitelman. Pyyntö lähtee vain, kun painat nappia.</p>}
      {busy && !text && <Spinner text="Valmentaja miettii…" />}
      {err && <p className="error-text">{err}</p>}
      {!busy && (!saved || saved.key !== key) && (
        <button className="btn primary" onClick={run}>{saved ? 'Päivitä arvio uusilla tiedoilla' : 'Pyydä AI-arvio'}</button>
      )}
    </Card>
  );
}
