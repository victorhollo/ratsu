import { useEffect, useMemo, useRef, useState } from 'react';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Card, HubItem, Spinner } from '../components/ui';
import { LESSONS, lessonById } from '../data/tacticLessons';
import {
  MAIN_THEMES, dailyPuzzle, loadPuzzles, pickPuzzle, puzzleStats, recordResult, rushSequence, themeFi, themeStats, todayKey,
  type Puzzle,
} from '../lib/puzzles';
import { navigate } from '../lib/router';
import { logActivity } from '../lib/activity';
import { createLocalStore } from '../lib/storage';

function usePuzzles(): Puzzle[] | null {
  const [list, setList] = useState<Puzzle[] | null>(null);
  useEffect(() => {
    loadPuzzles().then(setList);
  }, []);
  return list;
}

export const lessonProgress = createLocalStore<Record<string, { solved: number; tried: number }>>('ratsu.lessons', {});

export function Tactics({ sub, arg, query }: { sub?: string; arg?: string; query: URLSearchParams }) {
  if (sub === 'tehtavat') return <Trainer theme={query.get('teema') ?? undefined} />;
  if (sub === 'paiva') return <Daily />;
  if (sub === 'rush') return <Rush />;
  if (sub === 'oppitunti' && arg) return <Lesson id={arg} />;
  return <Hub />;
}

const LEVEL_COLOR = { Perusteet: '#30d158', Keskitaso: '#0a84ff', Edistynyt: '#bf5af2' } as const;

function Hub() {
  const st = puzzleStats.use();
  const lp = lessonProgress.use();
  const stats = useMemo(() => themeStats(), [st]);
  const weak = stats.filter((t) => t.n >= 4).sort((a, b) => a.ok / a.n - b.ok / b.n).slice(0, 3);
  return (
    <div className="page">
      <h1 className="large-title">Taktiikka</h1>
      <div className="hub">
        <HubItem
          feature
          icon="puzzle"
          color="#30d158"
          title="Tehtävät"
          sub={`${st.games} ratkaistu · putki ${st.streak}`}
          right={<span className="hub-num">{st.rating}</span>}
          onClick={() => navigate('taktiikka/tehtavat')}
        />
        <HubItem
          icon="cal"
          color="#0a84ff"
          title="Päivän tehtävä"
          sub={st.dailyDone === todayKey() ? 'Ratkaistu tänään ✓' : 'Uusi tehtävä joka päivä'}
          onClick={() => navigate('taktiikka/paiva')}
        />
        <HubItem
          icon="bolt"
          color="#ff375f"
          title="Tehtäväryntäys"
          sub={st.rushBest ? `5 min, 3 virhettä · ennätys ${st.rushBest}` : '5 minuuttia, 3 virhettä'}
          onClick={() => navigate('taktiikka/rush')}
        />
      </div>

      {weak.length > 0 && (
        <Card title="Heikoimmat teemasi">
          <div className="chips">
            {weak.map((t) => (
              <button key={t.theme} className="chip" onClick={() => navigate(`taktiikka/tehtavat?teema=${t.theme}`)}>
                {themeFi(t.theme)} · {Math.round((t.ok / t.n) * 100)} %
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card title="Harjoittele teemaa">
        <div className="chips">
          {MAIN_THEMES.map((t) => (
            <button key={t} className="chip" onClick={() => navigate(`taktiikka/tehtavat?teema=${t}`)}>
              {themeFi(t)}
            </button>
          ))}
        </div>
      </Card>

      <h3 className="sec-h">Oppitunnit</h3>
      <div className="hub">
        {LESSONS.map((l) => {
          const p = lp[l.id];
          return (
            <HubItem
              key={l.id}
              icon="bulb"
              color={LEVEL_COLOR[l.level]}
              title={l.title}
              sub={`${l.level}${p ? ` · ${p.solved}/${p.tried} oikein` : ''}`}
              onClick={() => navigate(`taktiikka/oppitunti/${l.id}`)}
            />
          );
        })}
      </div>
      <p className="muted small">Tehtävät: Lichessin avoin tehtävätietokanta (CC0).</p>
    </div>
  );
}

function Trainer({ theme }: { theme?: string }) {
  const list = usePuzzles();
  const st = puzzleStats.use();
  const [p, setP] = useState<Puzzle | null>(null);
  const [n, setN] = useState(0);
  const [delta, setDelta] = useState<number | null>(null);
  const before = useRef(st.rating);

  useEffect(() => {
    if (list) setP(pickPuzzle(list, puzzleStats.get().rating, theme));
  }, [list, theme, n]);

  if (!list) return <Spinner text="Ladataan tehtäviä…" />;
  if (!p) return <Card title="Ei tehtäviä tälle teemalle">{null}</Card>;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <PuzzleSolver
          key={p.id + n}
          puzzle={p}
          onResult={(ok) => {
            before.current = puzzleStats.get().rating;
            recordResult(p, ok);
            setDelta(puzzleStats.get().rating - before.current);
          }}
          footer={(state) =>
            state !== 'playing' && (
              <button className="btn primary big" onClick={() => { setDelta(null); setN(n + 1); }}>
                Seuraava tehtävä ›
              </button>
            )
          }
        />
      </div>
      <div className="side-col">
        <a href="#/taktiikka" className="back">‹ Taktiikka</a>
        <Card title={theme ? themeFi(theme) : 'Tehtävät'}>
          <div className="big-num">
            {st.rating}
            {delta !== null && <span className={delta >= 0 ? 'ok-text' : 'error-text'}> {delta >= 0 ? '+' : ''}{delta}</span>}
          </div>
          <p className="muted small">Tehtävävahvuus · putki {st.streak} · paras {st.best}</p>
          {delta !== null && (
            <p className="small">
              Teemat: {p.themes.filter((t) => MAIN_THEMES.includes(t)).map(themeFi).join(', ') || '–'}
            </p>
          )}
          <div className="recent-dots">
            {st.recent.slice(0, 20).map((r, i) => (
              <span key={i} className={r.ok ? 'ok' : 'bad'} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Daily() {
  const list = usePuzzles();
  const st = puzzleStats.use();
  if (!list) return <Spinner text="Ladataan…" />;
  const p = dailyPuzzle(list);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <PuzzleSolver
          puzzle={p}
          onResult={(ok) => {
            if (st.dailyDone !== todayKey()) {
              recordResult(p, ok);
              puzzleStats.set((s) => ({ ...s, dailyDone: todayKey() }));
            }
          }}
        />
      </div>
      <div className="side-col">
        <a href="#/taktiikka" className="back">‹ Taktiikka</a>
        <Card title="Päivän tehtävä">
          <p>{new Date().toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {st.dailyDone === todayKey() && <p className="ok-text">Tämän päivän tehtävä on tehty. Uusi huomenna!</p>}
        </Card>
      </div>
    </div>
  );
}

const RUSH_MS = 5 * 60 * 1000;

function Rush() {
  const list = usePuzzles();
  const st = puzzleStats.use();
  const [seq, setSeq] = useState<Puzzle[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [endAt, setEndAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [over, setOver] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);

  useEffect(() => {
    if (!endAt || over) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [endAt, over]);
  const left = Math.max(0, endAt - now);
  useEffect(() => {
    if (endAt && !over && (left <= 0 || strikes >= 3 || (seq && i >= seq.length))) {
      setOver(true);
      if (results.length > 0) logActivity('rush');
      if (score > puzzleStats.get().rushBest) puzzleStats.set((s) => ({ ...s, rushBest: score }));
    }
  }, [left, strikes, endAt, over, score, seq, i, results.length]);

  if (!list) return <Spinner text="Ladataan…" />;
  const start = () => {
    setSeq(rushSequence(list));
    setI(0);
    setScore(0);
    setStrikes(0);
    setResults([]);
    setOver(false);
    setEndAt(Date.now() + RUSH_MS);
    setNow(Date.now());
  };
  const p = seq?.[i];
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {seq && p && !over ? (
          <PuzzleSolver
            key={p.id}
            puzzle={p}
            strict
            showRating={false}
            onResult={(ok) => {
              setResults((r) => [...r, ok]);
              if (ok) setScore((s) => s + 1);
              else setStrikes((s) => s + 1);
              setTimeout(() => setI((x) => x + 1), ok ? 350 : 900);
            }}
          />
        ) : (
          <Card title="Tehtäväryntäys">
            <p>Ratkaise niin monta tehtävää kuin ehdit 5 minuutissa. Tehtävät vaikeutuvat koko ajan. Kolmas virhe päättää kierroksen.</p>
            {over && (
              <p className="big-num">
                {score} <span className="muted small">pistettä{score >= st.rushBest && score > 0 ? ' – uusi ennätys!' : ''}</span>
              </p>
            )}
            <button className="btn primary big" onClick={start}>{over ? 'Uusi kierros' : 'Aloita'}</button>
          </Card>
        )}
      </div>
      <div className="side-col">
        <a href="#/taktiikka" className="back">‹ Taktiikka</a>
        <Card title="Tilanne">
          <div className="rush-stats">
            <div>
              <div className="big-num">{score}</div>
              <div className="muted small">pisteet</div>
            </div>
            <div>
              <div className="big-num">{Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</div>
              <div className="muted small">aikaa</div>
            </div>
            <div>
              <div className="big-num strikes">{'✗'.repeat(strikes)}{'·'.repeat(3 - strikes)}</div>
              <div className="muted small">virheet</div>
            </div>
          </div>
          <div className="recent-dots">
            {results.map((r, k) => (
              <span key={k} className={r ? 'ok' : 'bad'} />
            ))}
          </div>
          <p className="muted small">Ennätys: {st.rushBest}</p>
        </Card>
      </div>
    </div>
  );
}

function Lesson({ id }: { id: string }) {
  const lesson = lessonById(id);
  const list = usePuzzles();
  const [stage, setStage] = useState<'read' | 'examples' | 'practice'>('read');
  const [ex, setEx] = useState(0);
  const [pi, setPi] = useState(0);
  const [ok, setOk] = useState(0);
  const [answered, setAnswered] = useState(0);
  const pool = useMemo(() => {
    if (!list || !lesson) return [];
    const c = list.filter((p) => lesson.themes.some((t) => p.themes.includes(t)));
    // stable shuffle per session
    return c.map((p) => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }, [list, lesson]);
  const examples = useMemo(() => pool.filter((p) => p.rating < 1500).slice(0, 3), [pool]);
  const practice = useMemo(() => {
    const rating = puzzleStats.get().rating;
    return pool
      .filter((p) => !examples.includes(p))
      .sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating))
      .slice(0, 30)
      .sort(() => Math.random() - 0.5)
      .slice(0, 8);
  }, [pool, examples]);
  if (!lesson) return <Card title="Oppituntia ei löytynyt">{null}</Card>;
  const PRACTICE_N = 8;

  return (
    <div className="analysis-layout">
      <div className="board-col">
        {stage === 'read' || !list ? (
          <Card title={lesson.title}>
            <p>{lesson.intro}</p>
            <ul>
              {lesson.points.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
            <p>
              <strong>Pelissä:</strong> {lesson.spot}
            </p>
            {!list ? <Spinner text="Ladataan esimerkkejä…" /> : (
              <button className="btn primary big" onClick={() => setStage(examples.length ? 'examples' : 'practice')}>Katso esimerkit ›</button>
            )}
          </Card>
        ) : stage === 'examples' && examples[ex] ? (
          <PuzzleSolver
            key={'ex' + ex}
            puzzle={examples[ex]}
            footer={(state, reveal) => (
              <div className="row wrap">
                {state === 'playing' && <button className="btn small" onClick={reveal}>Näytä esimerkki</button>}
                {state !== 'playing' && (
                  <button className="btn primary" onClick={() => (ex + 1 < examples.length ? setEx(ex + 1) : setStage('practice'))}>
                    {ex + 1 < examples.length ? 'Seuraava esimerkki ›' : 'Harjoittelemaan ›'}
                  </button>
                )}
              </div>
            )}
          />
        ) : pi < Math.min(PRACTICE_N, practice.length) ? (
          <PuzzleSolver
            key={'pr' + pi}
            puzzle={practice[pi]}
            onResult={(r) => {
              setAnswered((a) => a + 1);
              if (r) setOk((o) => o + 1);
              lessonProgress.set((lp) => {
                const cur = lp[lesson.id] ?? { solved: 0, tried: 0 };
                return { ...lp, [lesson.id]: { solved: cur.solved + (r ? 1 : 0), tried: cur.tried + 1 } };
              });
            }}
            footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={() => setPi(pi + 1)}>Seuraava ›</button>}
          />
        ) : (
          <Card title="Oppitunti suoritettu!">
            <p className="big-num">{ok}/{answered}</p>
            <p>{ok >= answered * 0.75 ? 'Hienoa – kuvio alkaa olla hallussa.' : 'Kertaa vielä: tee lisää tämän teeman tehtäviä.'}</p>
            <div className="row wrap">
              <button className="btn" onClick={() => { setPi(0); setOk(0); setAnswered(0); }}>Uudet tehtävät</button>
              <button className="btn primary" onClick={() => navigate(`taktiikka/tehtavat?teema=${lesson.themes[0]}`)}>Lisää tehtäviä tasollasi ›</button>
            </div>
          </Card>
        )}
      </div>
      <div className="side-col">
        <a href="#/taktiikka" className="back">‹ Taktiikka</a>
        <Card title={lesson.title}>
          <div className="seg">
            <button className={stage === 'read' ? 'on' : ''} onClick={() => setStage('read')}>1. Teoria</button>
            <button className={stage === 'examples' ? 'on' : ''} onClick={() => { setEx(0); setStage('examples'); }} disabled={!examples.length}>2. Esimerkit</button>
            <button className={stage === 'practice' ? 'on' : ''} onClick={() => setStage('practice')} disabled={!list}>3. Harjoitus</button>
          </div>
          {stage === 'examples' && <p className="muted small">Esimerkki {ex + 1}/{examples.length}. Yritä löytää ratkaisu itse tai katso se.</p>}
          {stage === 'practice' && (
            <p className="muted small">
              Tehtävä {Math.min(pi + 1, PRACTICE_N)}/{Math.min(PRACTICE_N, practice.length)} · oikein {ok}
            </p>
          )}
          {stage !== 'read' && (
            <ul className="small">
              {lesson.points.slice(0, 3).map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
