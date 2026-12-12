import { areaById, campReturn } from '../data/campaign';
import { Gloss } from '../components/Gloss';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Woodpecker } from './Woodpecker';
import { woodpeckerStore } from '../lib/woodpecker';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { Icon } from '../components/Icon';
import { Back, Card, Go, HubItem, PageHead, Spinner } from '../components/ui';
import { LESSONS, lessonById } from '../data/tacticLessons';
import {
  ALL_THEMES, MAIN_THEMES, THEME_GROUPS, dailyPuzzle, loadPuzzles, pickPuzzle, puzzleStats, recordResult, rushSequence, targetRating, themeFi, themeRatings, themeStats, todayKey,
  type Puzzle,
} from '../lib/puzzles';
import { navigate } from '../lib/router';
import { Calc, QuietTask, findQuiet, type Quiet } from './Calc';
import { logActivity } from '../lib/activity';
import { createLocalStore } from '../lib/storage';
import { T } from '../lib/i18n';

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
  if (sub === 'teemat') return <Themes />;
  if (sub === 'matti') return <MateSprint />;
  if (sub === 'uhka') return <Threat />;
  if (sub === 'suosikit') return <Favs />;
  if (sub === 'oppitunti' && arg) return <Lesson id={arg} />;
  if (sub === 'laskenta') return <Calc mode={arg} />;
  if (sub === 'woodpecker') return <Woodpecker />;
  return <Hub />;
}

function Hub() {
  const st = puzzleStats.use();
  const lp = lessonProgress.use();
  const wp = woodpeckerStore.use();
  const ratings = useMemo(() => themeRatings(3, st), [st]);
  return (
    <div className="page">
      <PageHead title={T('Taktiikka.')} grey={T('Näe isku ennen muita.')} art="knight" />
      <div className="hub">
        <HubItem
          title={T('Tehtävät')}
          sub={T`${st.games} ratkaistu · putki ${st.streak}`}
          right={<span className="hub-num">{st.rating}</span>}
          onClick={() => navigate('taktiikka/tehtavat')}
        />
        <HubItem
          title={T('Päivän tehtävä')}
          sub={st.dailyDone === todayKey() ? T('Ratkaistu tänään') : T('Uusi tehtävä joka päivä')}
          onClick={() => navigate('taktiikka/paiva')}
        />
        <HubItem
          title={T('Tehtäväryntäys')}
          sub={st.rushBest ? T`5 min, 3 virhettä · ennätys ${st.rushBest}` : T('5 minuuttia, 3 virhettä')}
          onClick={() => navigate('taktiikka/rush')}
        />
        <HubItem title={T('Mattisprintti')} sub={T`Matti yhdellä, 60 sekuntia${sprintBest.get() ? T` · ennätys ${sprintBest.get()}` : ''}`} onClick={() => navigate('taktiikka/matti')} />
        <HubItem title={T('Woodpecker')} sub={wp ? T`${wp.cycles.length}. kierros · ${wp.cycles[wp.cycles.length - 1].idx}/${wp.ids.length}` : T('Sama 100 tehtävän sarja yhä nopeammin')} onClick={() => navigate('taktiikka/woodpecker')} />
        <HubItem title={T('Laskenta')} sub={T('Sokkotehtävät, laske loppuun, ehdokassiirrot')} onClick={() => navigate('taktiikka/laskenta')} />
        <HubItem title={T('Näe uhka')} sub={T('Mitä vastustaja uhkaa? Estä möhläykset')} onClick={() => navigate('taktiikka/uhka')} />
        <HubItem title={T('Tallennetut tehtävät')} sub={T`${favPuzzles.get().length} tallennettu`} onClick={() => navigate('taktiikka/suosikit')} />
        <HubItem title={T('Tehtäväarkki')} sub={T('12 tehtävää tulostettavaksi')} onClick={() => navigate('tehtavaarkki')} />
      </div>

      {ratings.length > 0 && <ThemeRatings list={ratings} overall={st.rating} />}

      <Card title={T('Harjoittele teemaa')} actions={<button className="btn small" onClick={() => navigate('taktiikka/teemat')}>{T('Kaikki teemat')}</button>}>
        <div className="chips">
          {MAIN_THEMES.map((t) => (
            <button key={t} className="chip" onClick={() => navigate(`taktiikka/tehtavat?teema=${t}`)}>
              {themeFi(t)}
            </button>
          ))}
        </div>
      </Card>

      <h2 className="sec-h">{T('Oppitunnit')}</h2>
      <div className="hub">
        {LESSONS.map((l) => {
          const p = lp[l.id];
          return (
            <HubItem
              key={l.id}
              title={l.title}
              sub={`${l.level}${p ? ` · ${p.solved}/${p.tried} oikein` : ''}`}
              onClick={() => navigate(`taktiikka/oppitunti/${l.id}`)}
            />
          );
        })}
      </div>
      <p className="muted small">{T('Tehtävät: Lichessin avoin tehtävätietokanta (CC0).')}</p>
    </div>
  );
}

/** Your rating in each theme against your overall puzzle rating, weakest first. */
function ThemeRatings({ list, overall }: { list: { theme: string; r: number; n: number }[]; overall: number }) {
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, 6);
  const span = Math.max(300, ...list.map((t) => Math.abs(t.r - overall) + 50));
  const x = (r: number) => `${(50 + ((r - overall) / span) * 50).toFixed(1)}%`;
  const weakest = list[0];
  return (
    <Card title={T('Teemavahvuudet')}>
      <div className="tr-list">
        {shown.map((t) => (
          <button key={t.theme} className="tr-row" onClick={() => navigate(`taktiikka/tehtavat?teema=${t.theme}`)}>
            <span className="tr-name">{themeFi(t.theme)}</span>
            <span className="tr-bar" aria-hidden>
              <span className="tr-mid" />
              <span className={`tr-fill ${t.r < overall ? 'down' : 'up'}`} style={t.r < overall ? { left: x(t.r), right: '50%' } : { left: '50%', right: `calc(100% - ${x(t.r)})` }} />
            </span>
            <span className="tr-num">{t.r}<small> · {t.n}</small></span>
          </button>
        ))}
      </div>
      <p className="muted small tr-foot">{T`Keskiviiva = tehtävävahvuutesi ${overall}. Luku · ratkaistut tehtävät.`}</p>
      <div className="row wrap">
        <button className="btn primary" onClick={() => navigate(`taktiikka/tehtavat?teema=${weakest.theme}`)}>{T`Harjoittele heikointa: ${themeFi(weakest.theme)}`}</button>
        {list.length > 6 && <button className="btn" onClick={() => setAll(!all)}>{all ? T('Näytä vähemmän') : T`Näytä kaikki ${list.length}`}</button>}
      </div>
    </Card>
  );
}

/** Theme puzzles: every pattern in its own group, with puzzle counts and the user's own score. */
function Themes() {
  const list = usePuzzles();
  const st = puzzleStats.use();
  const stats = useMemo(() => new Map(themeStats().map((t) => [t.theme, t])), [st]);
  const tr = useMemo(() => new Map(themeRatings(1, st).map((t) => [t.theme, t.r])), [st]);
  const count = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of list ?? []) for (const t of p.themes) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  }, [list]);
  return (
    <div className="page">
      <Back to="taktiikka">{T('Taktiikka')}</Back>
      <PageHead title={T('Teematehtävät.')} grey={T('Yksi kuvio kerrallaan.')} sub={T('Valitse teema. Tehtävät ovat sinun tasollasi.')} />
      {THEME_GROUPS.map((g) => (
        <section key={g.title}>
          <h2 className="sec-h">{g.title}</h2>
          <div className="theme-grid">
            {g.themes.map((t) => {
              const s = stats.get(t);
              return (
                <button key={t} className="theme-tile" onClick={() => navigate(`taktiikka/tehtavat?teema=${t}`)}>
                  <strong>{themeFi(t)}</strong>
                  <span className="muted small">
                    {list ? T`${count.get(t) ?? 0} tehtävää` : '…'}
                    {s ? T` · ${Math.round((s.ok / s.n) * 100)} % oikein` : ''}
                    {tr.has(t) ? ` · ${tr.get(t)}` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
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
  // every fifth task in mixed puzzles has no tactic at all (found by the engine in the background)
  const [quiet, setQuiet] = useState<Quiet | null>(null);
  const quietNext = useRef<Quiet | null>(null);
  const looking = useRef(false);
  const quietTurn = !theme && n % 5 === 4;

  useEffect(() => {
    if (!list) return;
    if (quietTurn && quietNext.current) {
      setQuiet(quietNext.current);
      quietNext.current = null;
      return;
    }
    setQuiet(null);
    setP(pickPuzzle(list, targetRating(theme), theme));
    if (!theme && n % 5 === 2 && !quietNext.current && !looking.current) {
      looking.current = true;
      findQuiet(list, puzzleStats.get().rating).then((q) => {
        quietNext.current = q;
        looking.current = false;
      });
    }
  }, [list, theme, n]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!list) return <Spinner board text={T('Ladataan tehtäviä…')} />;
  if (!p) return <Card title={T('Ei tehtäviä tälle teemalle')}>{null}</Card>;
  const tr = theme ? st.themes?.[theme] : undefined;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {quiet ? (
          <QuietTask key={quiet.fen} q={quiet} onNext={() => { setDelta(null); setN(n + 1); }} />
        ) : (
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
                  {T('Seuraava tehtävä')}
                </button>
              )
            }
          />
        )}
      </div>
      <div className="side-col">
        {theme ? <Back to="taktiikka/teemat">{T('Teematehtävät')}</Back> : <Back to="taktiikka">{T('Taktiikka')}</Back>}
        <Card title={theme ? themeFi(theme) : T('Tehtävät')}>
          <div className="big-num">
            {st.rating}
            {delta !== null && <span className={delta >= 0 ? 'ok-text' : 'error-text'}> {delta >= 0 ? '+' : ''}{delta}</span>}
          </div>
          <p className="muted small">
            {T('Tehtävävahvuus · putki')} {st.streak} {T('· paras')} {st.best}
            {tr && <><br />{themeFi(theme!)}: {tr.r} ({tr.n} {T('tehtävää)')}</>}
          </p>
          {!quiet && <FavButton id={p.id} />}
          {delta !== null && !quiet && (
            <p className="small">
              {T('Teemat:')} {p.themes.filter((t) => ALL_THEMES.includes(t)).map(themeFi).join(', ') || '–'}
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
  if (!list) return <Spinner board text={T('Ladataan…')} />;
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
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <Card title={T('Päivän tehtävä')}>
          <p>{new Date().toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {st.dailyDone === todayKey() && <p className="ok-text">{T('Tämän päivän tehtävä on tehty. Uusi huomenna!')}</p>}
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
    // re-render only when the shown second changes
    let t = 0;
    const step = () => {
      const n = Date.now();
      setNow(n);
      t = window.setTimeout(step, ((endAt - n) % 1000 || 1000) + 5);
    };
    step();
    return () => clearTimeout(t);
  }, [endAt, over]);
  const left = Math.max(0, endAt - now);
  useEffect(() => {
    if (endAt && !over && (left <= 0 || strikes >= 3 || (seq && i >= seq.length))) {
      setOver(true);
      if (results.length > 0) logActivity('rush');
      if (score > puzzleStats.get().rushBest) puzzleStats.set((s) => ({ ...s, rushBest: score }));
    }
  }, [left, strikes, endAt, over, score, seq, i, results.length]);

  if (!list) return <Spinner board text={T('Ladataan…')} />;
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
          <Card title={T('Tehtäväryntäys')}>
            <p>{T('Ratkaise niin monta tehtävää kuin ehdit 5 minuutissa. Tehtävät vaikeutuvat koko ajan. Kolmas virhe päättää kierroksen.')}</p>
            {over && (
              <p className="big-num">
                {score} <span className="muted small">{T('pistettä')}{score >= st.rushBest && score > 0 ? T(' – uusi ennätys!') : ''}</span>
              </p>
            )}
            <Go onClick={start}>{over ? T('Uusi kierros') : T('Aloita')}</Go>
          </Card>
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <Card title={T('Tilanne')}>
          <div className="rush-stats">
            <div>
              <strong>{score}</strong>
              <div className="muted small">{T('pisteet')}</div>
            </div>
            <div>
              <strong>{Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</strong>
              <div className="muted small">{T('aikaa')}</div>
            </div>
            <div>
              <div className="strikes" role="img" aria-label={T`${strikes}/3 virhettä`}>
                {[0, 1, 2].map((k) => (
                  <i key={k} className={k < strikes ? 'on' : ''}>{k < strikes && <Icon name="close" />}</i>
                ))}
              </div>
              <div className="muted small">{T('virheet')}</div>
            </div>
          </div>
          <div className="recent-dots">
            {results.map((r, k) => (
              <span key={k} className={r ? 'ok' : 'bad'} />
            ))}
          </div>
          <p className="muted small">{T`Ennätys: ${st.rushBest}`}</p>
        </Card>
      </div>
    </div>
  );
}

function Lesson({ id }: { id: string }) {
  const lesson = lessonById(id);
  const camp = campReturn();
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
  if (!lesson) return <Card title={T('Oppituntia ei löytynyt')}>{null}</Card>;
  const PRACTICE_N = 8;

  return (
    <div className="analysis-layout">
      <div className="board-col">
        {stage === 'read' || !list ? (
          <Card title={lesson.title}>
            <p><Gloss>{lesson.intro}</Gloss></p>
            <ul>
              {lesson.points.map((x, i) => (
                <li key={i}><Gloss>{x}</Gloss></li>
              ))}
            </ul>
            <p>
              <strong>{T('Pelissä:')}</strong> {lesson.spot}
            </p>
            {!list ? <Spinner text={T('Ladataan esimerkkejä…')} /> : (
              <button className="btn primary big" onClick={() => setStage(examples.length ? 'examples' : 'practice')}>{T('Katso esimerkit')}</button>
            )}
          </Card>
        ) : stage === 'examples' && examples[ex] ? (
          <PuzzleSolver
            key={'ex' + ex}
            puzzle={examples[ex]}
            footer={(state, reveal) => (
              <div className="row wrap">
                {state === 'playing' && <button className="btn small" onClick={reveal}>{T('Näytä esimerkki')}</button>}
                {state !== 'playing' && (
                  <button className="btn primary" onClick={() => (ex + 1 < examples.length ? setEx(ex + 1) : setStage('practice'))}>
                    {ex + 1 < examples.length ? T('Seuraava esimerkki') : T('Harjoittelemaan')}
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
            footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={() => setPi(pi + 1)}>{T('Seuraava')}</button>}
          />
        ) : (
          <Card title={T('Oppitunti suoritettu!')}>
            <p className="big-num">{ok}/{answered}</p>
            <p>{ok >= answered * 0.75 ? T('Hienoa – kuvio alkaa olla hallussa.') : T('Kertaa vielä: tee lisää tämän teeman tehtäviä.')}</p>
            <div className="row wrap">
              <button className="btn" onClick={() => { setPi(0); setOk(0); setAnswered(0); }}>{T('Uudet tehtävät')}</button>
              <button className="btn primary" onClick={() => navigate(`taktiikka/tehtavat?teema=${lesson.themes[0]}`)}>{T('Lisää tehtäviä tasollasi')}</button>
            </div>
          </Card>
        )}
      </div>
      <div className="side-col">
        {camp ? <Back to={camp}>{areaById(camp.split('/')[1])?.name ?? T('Tie mestariksi')}</Back> : <Back to="taktiikka">{T('Taktiikka')}</Back>}
        <Card title={lesson.title}>
          <div className="seg">
            <button className={stage === 'read' ? 'on' : ''} onClick={() => setStage('read')}>{T('1. Teoria')}</button>
            <button className={stage === 'examples' ? 'on' : ''} onClick={() => { setEx(0); setStage('examples'); }} disabled={!examples.length}>{T('2. Esimerkit')}</button>
            <button className={stage === 'practice' ? 'on' : ''} onClick={() => setStage('practice')} disabled={!list}>{T('3. Harjoitus')}</button>
          </div>
          {stage === 'examples' && <p className="muted small">{T`Esimerkki ${ex + 1}/${examples.length}. Yritä löytää ratkaisu itse tai katso se.`}</p>}
          {stage === 'practice' && (
            <p className="muted small">
              {T`Tehtävä ${Math.min(pi + 1, PRACTICE_N)}/${Math.min(PRACTICE_N, practice.length)} · oikein ${ok}`}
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

// ---------------------------------------------------------------- saved puzzles

export const favPuzzles = createLocalStore<string[]>('ratsu.favs', []);

function FavButton({ id }: { id: string }) {
  const favs = favPuzzles.use();
  const on = favs.includes(id);
  return (
    <button className={`btn small ${on ? 'primary' : ''}`} onClick={() => favPuzzles.set((f) => (on ? f.filter((x) => x !== id) : [id, ...f]))}>
      {on ? T('★ Tallennettu') : T('☆ Tallenna tehtävä')}
    </button>
  );
}

/** Saved puzzles, one after another. Practice only: the rating does not change. */
function Favs() {
  const list = usePuzzles();
  const favs = favPuzzles.use();
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const items = useMemo(() => (list ? favs.map((id) => list.find((p) => p.id === id)).filter((p): p is Puzzle => !!p) : []), [list, favs]);
  if (!list) return <Spinner board text={T('Ladataan…')} />;
  const p = items.length ? items[i % items.length] : null;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {p ? (
          <PuzzleSolver
            key={p.id + n}
            puzzle={p}
            footer={(state) =>
              state !== 'playing' && (
                <button className="btn primary big" onClick={() => { setI(i + 1); setN(n + 1); }}>{T('Seuraava')}</button>
              )
            }
          />
        ) : (
          <Card title={T('Ei tallennettuja tehtäviä')}>
            <p className="small">{T('Tallenna tehtävä tähdellä, kun ratkaiset tehtäviä. Ne kootaan tänne kerrattaviksi.')}</p>
            <Go onClick={() => navigate('taktiikka/tehtavat')}>{T('Tehtäviin')}</Go>
          </Card>
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <PageHead title={T('Tallennetut.')} grey={T('Kertaa ne uudelleen.')} />
        {p && (
          <Card title={T`Tehtävä ${(i % items.length) + 1}/${items.length}`}>
            <p className="muted small">{T('Kertaus ei muuta tehtävävahvuutta.')}</p>
            <FavButton id={p.id} />
          </Card>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- mate-in-one sprint

export const sprintBest = createLocalStore<number>('ratsu.sprint', 0);
const SPRINT_MS = 60 * 1000;

function MateSprint() {
  const list = usePuzzles();
  const best = sprintBest.use();
  const [seq, setSeq] = useState<Puzzle[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [endAt, setEndAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [over, setOver] = useState(false);
  const [record, setRecord] = useState(false);

  useEffect(() => {
    if (!endAt || over) return;
    // re-render only when the shown second changes
    let t = 0;
    const step = () => {
      const n = Date.now();
      setNow(n);
      t = window.setTimeout(step, ((endAt - n) % 1000 || 1000) + 5);
    };
    step();
    return () => clearTimeout(t);
  }, [endAt, over]);
  const left = Math.max(0, endAt - now);
  useEffect(() => {
    if (endAt && !over && (left <= 0 || (seq && i >= seq.length))) {
      setOver(true);
      setRecord(score > sprintBest.get());
      if (score > sprintBest.get()) sprintBest.set(score);
      if (score + miss > 0) logActivity('rush', 'matti');
    }
  }, [left, endAt, over, score, miss, seq, i]);

  if (!list) return <Spinner board text={T('Ladataan…')} />;
  const start = () => {
    const mates = list.filter((p) => p.themes.includes('mateIn1'));
    for (let k = mates.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [mates[k], mates[j]] = [mates[j], mates[k]];
    }
    setSeq(mates.slice(0, 80).sort((a, b) => a.rating - b.rating));
    setI(0);
    setScore(0);
    setMiss(0);
    setOver(false);
    setEndAt(Date.now() + SPRINT_MS);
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
              if (ok) setScore((s) => s + 1);
              else setMiss((m) => m + 1);
              setTimeout(() => setI((x) => x + 1), ok ? 250 : 700);
            }}
          />
        ) : (
          <Card title={T('Mattisprintti')}>
            <p>{T('Jokaisessa asemassa on matti yhdellä siirrolla. Löydä niin monta kuin ehdit minuutissa.')}</p>
            {over && (
              <p className="big-num">
                {score} <span className="muted small">{T('mattia')}{record ? T(' – uusi ennätys!') : ''}</span>
              </p>
            )}
            <Go onClick={start}>{over ? T('Uusi kierros') : T('Aloita')}</Go>
          </Card>
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <Card title={T('Tilanne')}>
          <div className="rush-stats">
            <div>
              <strong>{score}</strong>
              <div className="muted small">{T('mattia')}</div>
            </div>
            <div>
              <strong>{Math.ceil(left / 1000)}</strong>
              <div className="muted small">{T('sekuntia')}</div>
            </div>
            <div>
              <strong>{best}</strong>
              <div className="muted small">{T('ennätys')}</div>
            </div>
          </div>
          {miss > 0 && <p className="muted small">{T`${miss} ohi`}</p>}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- threat spotting

export const threatStats = createLocalStore<{ ok: number; n: number }>('ratsu.threat', { ok: 0, n: 0 });

/** The puzzle seen from the other side: you just made the losing move. Find what it allowed. */
function Threat() {
  const list = usePuzzles();
  const stats = threatStats.use();
  const [n, setN] = useState(0);
  const [p, setP] = useState<Puzzle | null>(null);
  const [answer, setAnswer] = useState<{ ok: boolean; uci?: string } | null>(null);
  useEffect(() => {
    if (list) setP(pickPuzzle(list, puzzleStats.get().rating - 150));
    setAnswer(null);
  }, [list, n]);

  const pos = useMemo(() => {
    if (!p) return null;
    const c = new Chess(p.fen);
    const m0 = c.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4), promotion: p.moves[0][4] || undefined });
    const fen = c.fen();
    const t = p.moves[1];
    const tm = c.move({ from: t.slice(0, 2), to: t.slice(2, 4), promotion: t[4] || undefined });
    return { fen, san0: m0.san, from0: m0.from, to0: m0.to, me: m0.color, threat: tm.san, mate: p.themes.includes('mateIn1') || p.themes.includes('mateIn2') };
  }, [p]);

  if (!list || !p || !pos) return <Spinner board text={T('Ladataan…')} />;
  const settle = (ok: boolean, uci?: string) => {
    setAnswer({ ok, uci });
    threatStats.set((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }));
  };
  const onMove = (m: BoardMove) => {
    if (answer) return;
    settle(m.uci === p.moves[1] || new Chess(m.fenAfter).isCheckmate(), m.uci);
  };
  const arrows = answer ? [...(answer.uci && answer.uci !== p.moves[1] ? uciArrow(answer.uci, 'rgba(214,58,46,0.85)') : []), ...uciArrow(p.moves[1], 'rgb(62, 138, 48)')] : [];
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={pos.fen}
          orientation={pos.me === 'w' ? 'white' : 'black'}
          interactive={answer ? false : pos.me === 'w' ? 'b' : 'w'}
          onMove={onMove}
          lastMove={[pos.from0, pos.to0]}
          arrows={arrows}
        />
      </div>
      <div className="side-col">
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <PageHead title={T('Näe uhka.')} grey={T('Mitä siirtosi salli?')} />
        <Card title={answer ? (answer.ok ? T('Oikein!') : T('Ei aivan')) : T`Pelasit juuri ${pos.san0}`}>
          {answer ? (
            <p className="small">
              {T('Vastustajan isku oli')} <strong>{pos.threat}</strong>
              {pos.mate ? T(' – se johtaa mattiin.') : '.'} {T('Ennen omaa siirtoa kysy aina: mitä vastustaja voi tehdä seuraavaksi?')}
            </p>
          ) : (
            <p className="small">{T('Siirtosi salli vastustajalle iskun. Tee vastustajan paras siirto laudalla.')}</p>
          )}
          <div className="row wrap">
            {answer ? (
              <button className="btn primary" onClick={() => setN(n + 1)}>{T('Seuraava')}</button>
            ) : (
              <button className="btn ghost" onClick={() => settle(false)}>{T('Näytä uhka')}</button>
            )}
          </div>
          {stats.n > 0 && <p className="muted small">{T`${stats.ok}/${stats.n} oikein (${Math.round((stats.ok / stats.n) * 100)} %)`}</p>}
        </Card>
      </div>
    </div>
  );
}
