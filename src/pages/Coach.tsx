import { useEffect, useState } from 'react';
import { ARROW_RGBA } from '../lib/explain';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { CoachChat } from '../components/CoachChat';
import { Back, Card, ClsIcon, Go, HubItem, PageHead, Spinner } from '../components/ui';
import { PHASE_FI, winPct, type Phase } from '../lib/analysis';
import { profileContext } from '../lib/ai';
import { courseForOpening, gradeDrill, type MistakeDrill, type PlanItem, type Profile } from '../lib/coach';
import { evalOnce } from '../lib/live';
import { fetchChessCom, fetchLichess } from '../lib/import';
import { cancelBatch, runBatch, useBatch, useJob } from '../lib/jobs';
import { navigate } from '../lib/router';
import { n1, gameId, shortDate, useGameIndex, useSettings } from '../lib/storage';
import { useProfile, type ProfileData } from '../lib/useProfile';
import { useSkills } from '../lib/useDaily';
import { DailyPlan } from '../components/DailyPlan';
import { SkillCard } from '../components/SkillCard';
import { puzzleStats } from '../lib/puzzles';
import { playMoveSound } from '../lib/sound';
import { Progress } from '../components/ui';
import { GoalCoach } from './Goal';

export function runPlan(a: PlanItem['action']) {
  switch (a.kind) {
    case 'puzzles':
      return navigate(a.theme ? `taktiikka/tehtavat?teema=${a.theme}` : 'taktiikka/tehtavat');
    case 'mistakes':
      return navigate('valmentaja/virheet');
    case 'lesson':
      return navigate(`taktiikka/oppitunti/${a.id}`);
    case 'course':
      return navigate(`avaukset/${a.id}`);
    case 'play':
      return navigate(a.fen ? `pelaa?fen=${encodeURIComponent(a.fen)}${a.color ? `&vari=${a.color}` : ''}` : 'pelaa');
    case 'analyze':
      return navigate('analyysi');
    case 'daily':
      return navigate('taktiikka/paiva');
    case 'rush':
      return navigate('taktiikka/rush');
    case 'review':
      return navigate(`peli/${a.id}${a.ply ? `?siirto=${a.ply}` : ''}`);
  }
}

export function Coach({ sub }: { sub?: string }) {
  const data = useProfile();
  if (sub === 'tavoite') return <GoalCoach />;
  if (sub === 'virheet') return data ? <Drills drills={data.due.length ? data.due : []} all={data.drills.length} /> : <Spinner text="Ladataan…" />;
  if (!data) return <Spinner text="Ladataan profiilia…" />;
  const p = data.profile;
  return (
    <div className="page">
      <PageHead title="Valmentaja." grey="Tietää, mitä kannattaa treenata." art="king" />
      <HubItem solo title="Tavoitevalmentaja" sub="Aseta Elo-tavoite ja saa oma viikko-ohjelma" onClick={() => navigate('valmentaja/tavoite')} />
      <BatchImport />
      {p ? <ProfileView p={p} due={data.due.length} data={data} /> : (
        <Card title="Valmentaja tarvitsee pelejäsi">
          <p>Valmentaja oppii tuntemaan pelisi analysoitujen pelien perusteella: missä teet virheitä, mitkä taktiikat jäävät huomaamatta ja miten avauksesi toimivat. Analysoi vähintään 5–10 peliä, niin profiili alkaa olla luotettava.</p>
        </Card>
      )}
      {p && (
        <Card title="Kysy valmentajalta (AI)">
          <CoachChat
            context={() => profileContext(p)}
            suggestions={[
              'Mikä on suurin kehityskohteeni?',
              'Tee minulle viikon harjoitusohjelma.',
              'Mitä avauksia minun kannattaisi pelata?',
              'Miten pääsen 200 pistettä ylöspäin?',
            ]}
          />
        </Card>
      )}
    </div>
  );
}

export function BatchImport() {
  const s = useSettings();
  const index = useGameIndex();
  const batch = useBatch();
  const job = useJob();
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(10);
  const has = s.chesscom || s.lichess;

  async function go() {
    setErr('');
    setLoading(true);
    try {
      const lists = await Promise.all([
        s.chesscom ? fetchChessCom(s.chesscom, 50) : Promise.resolve([]),
        s.lichess ? fetchLichess(s.lichess, 50) : Promise.resolve([]),
      ]);
      const done = new Set(index.map((x) => x.id));
      const todo = lists
        .flat()
        .sort((a, b) => b.end - a.end)
        .filter((g) => !done.has(gameId(g.pgn)))
        .slice(0, count);
      if (!todo.length) setErr('Kaikki viimeisimmät pelit on jo analysoitu.');
      else void runBatch(todo, 12);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  if (batch)
    return (
      <Card title="Analysoidaan pelejä">
        <p>Peli {batch.i}/{batch.n}</p>
        <Progress value={(batch.i - 1) + (job && job.total ? job.done / job.total : 0)} max={batch.n} />
        <p className="muted small">Voit käyttää sovellusta muuten analyysin aikana. Profiili päivittyy pelien valmistuessa.</p>
        <button className="btn small" onClick={cancelBatch}>Pysäytä</button>
      </Card>
    );
  return (
    <Card title="Päivitä profiili">
      {has ? (
        <div className="row wrap">
          <span>Analysoi viimeisimmät</span>
          <select value={count} onChange={(e) => setCount(+e.target.value)}>
            {[5, 10, 20, 30].map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <span>peliä ({[s.chesscom && `Chess.com: ${s.chesscom}`, s.lichess && `Lichess: ${s.lichess}`].filter(Boolean).join(', ')})</span>
          <button className="btn primary" disabled={loading} onClick={go}>{loading ? 'Haetaan…' : 'Aloita'}</button>
        </div>
      ) : (
        <p>
          Lisää Chess.com- tai Lichess-tunnuksesi <a href="#/asetukset">asetuksiin</a>, niin voit analysoida pelisi yhdellä napilla.
        </p>
      )}
      <p className="muted small">Pika-analyysi (syvyys 12). Yksittäisiä pelejä voi analysoida syvemmin Analyysi-sivulla.</p>
      {err && <p className="error-text">{err}</p>}
    </Card>
  );
}

function Trend({ p }: { p: Profile }) {
  const t = [...p.trend].reverse();
  if (t.length < 2) return null;
  const W = 300;
  const H = 80;
  const min = Math.min(...t.map((x) => x.acc), 50);
  const max = 100;
  const x = (i: number) => (i / (t.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const d = t.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v.acc).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="trend" role="img" aria-label="Tarkkuuden kehitys">
      <path d={d} fill="none" stroke="var(--text)" strokeWidth={2} />
      {t.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v.acc)} r={3.5} className={`tr-${v.result}`} onClick={() => navigate(`peli/${v.id}`)}>
          <title>{`${n1(v.acc)} % ${v.date ?? ''}`}</title>
        </circle>
      ))}
    </svg>
  );
}

function ProfileView({ p, due, data }: { p: Profile; due: number; data: ProfileData }) {
  const st = puzzleStats.use();
  const skills = useSkills(data);
  return (
    <>
      {skills && <SkillCard sp={skills} />}

      <DailyPlan data={data} skills={skills} />

      <div className="stat-row">
        <div className="stat"><strong>{p.games}</strong><div className="muted small">analysoitua peliä</div></div>
        <div className="stat"><strong>{n1(p.avgAcc)}</strong><div className="muted small">keskitarkkuus</div></div>
        <div className="stat"><strong>{st.rating}</strong><div className="muted small">tehtävävahvuus</div></div>
      </div>

      <div className="two-col">
        <Card title="Tarkkuus peleittäin">
          <Trend p={p} />
          <p className="muted small">Vihreä = voitto, harmaa = tasapeli, punainen = tappio. Napauta pistettä avataksesi pelin.</p>
        </Card>
        <Card title="Pelin vaiheet">
          {(['opening', 'middlegame', 'endgame'] as Phase[]).map((ph) =>
            p.phaseAcc[ph] !== undefined ? (
              <div key={ph} className="bar-row">
                <span>{PHASE_FI[ph]}</span>
                <Progress value={p.phaseAcc[ph]!} max={100} label={`${p.phaseAcc[ph]!.toFixed(0)} %`} />
              </div>
            ) : null,
          )}
          <div className="err-row">
            <span><ClsIcon cls="blunder" size={16} /> {n1(p.perGame.blunder)}</span>
            <span><ClsIcon cls="mistake" size={16} /> {n1(p.perGame.mistake)}</span>
            <span><ClsIcon cls="inaccuracy" size={16} /> {n1(p.perGame.inaccuracy)}</span>
            <span><ClsIcon cls="miss" size={16} /> {n1(p.perGame.miss)}</span>
            <span className="muted small">per peli</span>
          </div>
          {p.timeTroubleShare > 0.15 && (
            <p className="small">{(p.timeTroubleShare * 100).toFixed(0)} % virheistäsi syntyy aikapulassa.</p>
          )}
        </Card>
      </div>

      <div className="two-col">
        <Card title="Kehityskohteet">
          {p.weaknesses.length === 0 && <p className="muted">Ei selviä toistuvia heikkouksia – hienoa!</p>}
          {p.weaknesses.slice(0, 6).map((w) => (
            <div key={w.key} className="weak">
              <div className="weak-h">
                <strong>{w.title}</strong>
                <span className="muted small nowrap">{w.count} kertaa</span>
              </div>
              <p className="small">{w.desc}</p>
              <div className="row wrap">
                {w.theme && <button className="btn small" onClick={() => navigate(`taktiikka/tehtavat?teema=${w.theme}`)}>Tehtäviä</button>}
                {w.lesson && <button className="btn small ghost" onClick={() => navigate(`taktiikka/oppitunti/${w.lesson}`)}>Oppitunti</button>}
              </div>
            </div>
          ))}
        </Card>
        <Card title="Vahvuudet">
          {p.strengths.length ? (
            <ul>
              {p.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">Analysoi lisää pelejä.</p>
          )}
          <button className="btn" onClick={() => navigate('valmentaja/virheet')}>
            Opi virheistäsi {due > 0 ? `(${due})` : ''}
          </button>
        </Card>
      </div>

      {p.openings.length > 0 && (
        <Card title="Avauksesi">
          <table className="op-table">
            <thead>
              <tr><th>Avaus</th><th></th><th>Pelit</th><th>V/T/H</th><th>Tarkkuus</th><th></th></tr>
            </thead>
            <tbody>
              {p.openings.slice(0, 12).map((o) => {
                const cid = courseForOpening(o.name);
                return (
                  <tr key={o.name + o.color}>
                    <td>{o.name}</td>
                    <td><span className={`pdot ${o.color}`} /></td>
                    <td>{o.n}</td>
                    <td><span className="ok-text">{o.w}</span>/{o.d}/<span className="error-text">{o.l}</span></td>
                    <td>{o.acc.toFixed(0)} %</td>
                    <td>{cid && <a href={`#/avaukset/${cid}`}>Kurssi</a>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

const PIECE_FI: Record<string, string> = { k: 'Kuningas', q: 'Kuningatar', r: 'Torni', b: 'Lähetti', n: 'Ratsu', p: 'Sotilas' };
const PIECE_GEN: Record<string, string> = { q: 'kuningattaren', r: 'tornin', b: 'lähetin', n: 'ratsun', p: 'sotilaan' };

/** "Ratsu g4 → f2" (+ "syö sotilaan" etc.) for a UCI move in `fen`. */
function moveWords(fen: string, uci: string): string {
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
    if (m.isKingsideCastle()) return 'Lyhyt linnoitus';
    if (m.isQueensideCastle()) return 'Pitkä linnoitus';
    let t = `${PIECE_FI[m.piece]} ${m.from} → ${m.to}`;
    if (m.captured) t += `, syö ${PIECE_GEN[m.captured]}`;
    if (m.promotion) t += `, korotus: ${PIECE_FI[m.promotion].toLowerCase()}`;
    return t;
  } catch {
    return uci;
  }
}

/** Engine eval that gives up after `ms` instead of hanging the drill. */
function evalOrNull(fen: string, ms = 12000) {
  return Promise.race([evalOnce(fen, 14), new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Why the played move was a mistake and why the best move is better, with the win chances side by side. */
function DrillWhy({ d }: { d: MistakeDrill }) {
  const w = d.why;
  if (!w || w.same) return <p className="small">{d.text}</p>;
  // whyBad already writes full sentences; never capitalise: "b6" → "B6" would name a bishop move
  const bad = w.bad.startsWith('Tämä ') ? `${w.playedSan} ${w.bad.slice(5)}` : w.bad;
  return (
    <div className="best-why drill-why">
      <div className="bw-cmp">
        <span className="bw good">
          <b>{w.bestSan}</b>
          <small>{Math.round(w.wpBest)} %</small>
        </span>
        <span className="bw-vs">vs</span>
        <span className="bw bad">
          <b>{w.playedSan}</b>
          <small>{Math.round(w.wpPlayed)} %</small>
        </span>
        <span className="bw-note">voitto&shy;mahdollisuus</span>
      </div>
      {bad && (
        <p className="small">
          <strong>Miksi {w.playedSan} oli virhe?</strong> {bad}
        </p>
      )}
      {w.why && (
        <p className="small">
          <strong>Miksi {w.bestSan}?</strong> {cap(w.why)}.
        </p>
      )}
    </div>
  );
}

type DrillRes = null | { ok: boolean; text: string; move?: BoardMove };
/** The round in progress: a look at the game (or any other page) comes back to the same position. */
let round: { queue: MistakeDrill[]; i: number; res: DrillRes; score: number; graded: string } | null = null;

function Drills({ drills, all }: { drills: MistakeDrill[]; all: number }) {
  const [was] = useState(round);
  const [queue] = useState(() => was?.queue ?? [...drills].sort(() => Math.random() - 0.5).slice(0, 20));
  const [i, setI] = useState(was?.i ?? 0);
  const [res, setRes] = useState<DrillRes>(was?.res ?? null);
  const [checking, setChecking] = useState(false);
  const [score, setScore] = useState(was?.score ?? 0);
  const [graded, setGraded] = useState(was?.graded ?? '');
  const d = queue[i];
  useEffect(() => {
    round = d ? { queue, i, res: checking ? null : res, score, graded } : null;
  }, [d, queue, i, res, checking, score, graded]);

  if (!d)
    return (
      <div className="page">
        <Back to="valmentaja">Valmentaja</Back>
        <PageHead title="Opi virheistäsi." grey={queue.length ? `${score}/${queue.length} oikein.` : all ? 'Kaikki on kerrattu.' : 'Ensin tarvitaan pelejä.'} art="fall" />
        <Card>
          {queue.length ? (
            <p>Kierros valmis: {score}/{queue.length} oikein. Väärin menneet asemat tulevat uudelleen kertaukseen huomenna.</p>
          ) : all ? (
            <p>Ei kerrattavia asemia juuri nyt – kaikki on kerrattu. Uusia tulee, kun analysoit lisää pelejä tai kertausväli umpeutuu.</p>
          ) : (
            <p>Analysoi pelejäsi, niin virheistäsi tehdään kertausharjoituksia.</p>
          )}
          <Go onClick={() => navigate(all ? 'taktiikka/tehtavat' : 'analyysi')}>{all ? 'Ratkaise tehtäviä' : 'Analysoi peli'}</Go>
        </Card>
      </div>
    );

  async function onMove(m: BoardMove) {
    if (res || checking) return;
    let ok = d.best.includes(m.uci) || m.san.endsWith('#');
    let text = '';
    if (ok) text = m.uci === d.best[0] || m.san === d.bestSan ? `Oikein! ${d.bestSan} on paras siirto.` : `Hyvä siirto! ${m.san} on yhtä vahva kuin moottorin ${d.bestSan}.`;
    else if (m.uci === d.playedUci) text = `${m.san} on sama siirto, jonka pelasit pelissä – ja se oli virhe. Paras oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).`;
    else {
      setChecking(true);
      setRes({ ok: false, text: 'Tarkistetaan…', move: m });
      // sequential: the live engine is latest-wins, parallel requests would starve each other
      const before = await evalOrNull(d.fen);
      const after = before ? await evalOrNull(m.fenAfter) : null;
      setChecking(false);
      const sb = before?.lines[0]?.score;
      const sa = after?.lines[0]?.score;
      if (sb && sa) {
        const loss = winPct(sb, d.color) - winPct(sa, d.color);
        ok = loss <= 4;
      }
      text = ok ? `Hyvä siirto! Myös ${m.san} pitää aseman. Moottorin ykkönen oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).` : `${m.san} ei ole paras. Oikea siirto oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).`;
    }
    playMoveSound(ok ? 'success' : 'error');
    if (graded !== d.key) {
      gradeDrill(d.key, ok);
      setGraded(d.key);
      if (ok) setScore((s) => s + 1);
    }
    setRes({ ok, text, move: m });
  }

  const fen = res?.move ? res.move.fenAfter : d.fen;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={fen}
          orientation={d.color === 'w' ? 'white' : 'black'}
          interactive={res ? false : d.color}
          onMove={onMove}
          lastMove={res?.move ? [res.move.from, res.move.to] : null}
          arrows={res ? (checking ? [] : uciArrow(d.best[0], ARROW_RGBA.green)) : uciArrow(d.playedUci, ARROW_RGBA.red)}
        />
      </div>
      <div className="side-col">
        <Back to="valmentaja">Valmentaja</Back>
        <Card title="Opi virheistäsi" actions={<span className="muted small">{score}/{queue.length} oikein</span>}>
          <p className="muted small">
            {['Asema ' + (i + 1) + '/' + queue.length, d.opponent, shortDate(d.date)].filter(Boolean).join(' · ')}
          </p>
          <p>
            Pelasit tässä <strong>{d.played}</strong> <ClsIcon cls={d.cls} size={16} />
            <br />
            <span className="muted small">{moveWords(d.fen, d.playedUci)}{res ? '' : ' · punainen nuoli laudalla'}</span>
          </p>
          {!res && <p>Löydä parempi siirto {d.color === 'w' ? 'valkeilla' : 'mustilla'}.</p>}
          {res && (
            <>
              <p className={res.ok ? 'ok-text' : checking ? 'muted' : 'error-text'}>{res.text}</p>
              {!checking && (
                <>
                  <DrillWhy d={d} />
                  {d.bestLine && <p className="small muted">Paras jatko: {d.bestLine}</p>}
                  <div className="row wrap">
                    {!res.ok && <button className="btn" onClick={() => setRes(null)}>Yritä uudelleen</button>}
                    <button className="btn primary" onClick={() => { setRes(null); setI(i + 1); }}>Seuraava</button>
                    <button className="btn ghost small" onClick={() => navigate(`peli/${d.gameId}?siirto=${d.ply}&paluu=virheet`)}>Katso pelissä</button>
                  </div>
                </>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
