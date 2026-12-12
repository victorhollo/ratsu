import { useEffect, useMemo, useState } from 'react';
import { Art, Card, Go, HubItem, Sparkline, type ArtName } from '../components/ui';
import { PlanCard, nextItem } from '../components/DailyPlan';
import { dailyPuzzle, loadPuzzles, puzzleStats, todayKey, type Puzzle } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { saveSettings, useGameIndex, useSettings } from '../lib/storage';
import { pathNext } from '../data/campaign';
import { planLen, startStore, type PlanLen, type StartLevel } from '../lib/daily';
import { useProfile } from '../lib/useProfile';
import { useReviewQueue } from '../lib/review';
import { minutesFor } from '../lib/srs';
import { useDaily, useSkills } from '../lib/useDaily';
import { useNewGames } from '../lib/newGames';
import { runBatch, useBatch } from '../lib/jobs';
import { GameList } from './Analyze';
import { runPlan } from '../lib/runPlan';
import { WeekCard } from '../components/WeekCard';
import { hasReport, weekReport } from '../lib/weekly';
import { activity } from '../lib/activity';
import { mainProblem, rateLine } from '../lib/ruleStats';
import { ruleById } from '../data/principles';
import stage from '../assets/art/stage.webp';
import { T } from '../lib/i18n';

const PUZZLE_GOAL = 10;
const WEEK_GOAL = 5;
const NUM = [T('Nolla'), T('Yksi'), T('Kaksi'), T('Kolme'), T('Neljä'), T('Viisi'), T('Kuusi'), T('Seitsemän'), T('Kahdeksan')];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? T('Hyvää yötä') : h < 10 ? T('Hyvää huomenta') : h < 17 ? T('Hyvää päivää') : T('Hyvää iltaa');
}

function useHome() {
  const games = useGameIndex();
  const settings = useSettings();
  const data = useProfile();
  const stats = puzzleStats.use();
  const skills = useSkills(data);
  const d = useDaily(data, skills);
  const queue = useReviewQueue(data);
  const [daily, setDaily] = useState<Puzzle | null>(null);
  useEffect(() => {
    loadPuzzles().then((l) => setDaily(dailyPuzzle(l)));
  }, []);
  const dayStart = new Date().setHours(0, 0, 0, 0);
  const acc = data?.profile?.avgAcc;
  const left = d ? d.plan.items.length - d.done : 0;
  const empty = games.length === 0;
  const word = NUM[left] ?? String(left);
  // Mondays: last week's report takes the rating card's place
  const acts = activity.use();
  const monday = new Date().getDay() === 1;
  const week = useMemo(() => (monday && data ? hasReport(weekReport(data.games, acts, stats)) : false), [monday, data, acts, stats]);
  return {
    games, d, empty, week, all: data?.games ?? [],
    next: nextItem(d),
    path: pathNext(startStore.get()?.level === 'new'),
    named: !!(settings.chesscom || settings.lichess),
    rating: stats.rating,
    pz: stats,
    series: stats.recent.slice(0, 40).map((r) => r.r).reverse(),
    line: empty
      ? T('Aloita tuomalla peli.')
      : !d
        ? ''
        : left === 0
          ? T('Päivä on valmis.')
          : d.done > 0
            ? T`${word} jäljellä tänään.`
            : left === 1 ? T`${word} harjoitus tänään.` : T`${word} harjoitusta tänään.`,
    stats: [
      { label: T('Pelitarkkuus'), value: acc !== undefined ? acc.toFixed(1).replace('.', ',') : '–', unit: acc !== undefined ? ' %' : '' },
      { label: T('Tehtävät tänään'), value: stats.recent.filter((r) => r.ts >= dayStart).length, unit: `/${PUZZLE_GOAL}` },
      { label: T('Pelejä viikossa'), value: games.filter((x) => x.analyzedAt >= Date.now() - 7 * 864e5).length, unit: `/${WEEK_GOAL}` },
    ],
    links: [
      { art: 'fall', title: queue?.length ? T('Kertaa nyt') : T('Kertaus'), sub: queue ? (queue.length ? T`${queue.length} korttia · n. ${minutesFor(queue)} min` : T('Ei kerrattavaa')) : T('Ladataan…'), to: 'kertaus' },
      { art: 'king', title: T('Päivän tehtävä'), sub: stats.dailyDone === todayKey() ? T('Ratkaistu tänään') : daily ? T`Vaikeus noin ${daily.rating}` : 'Ladataan…', to: 'taktiikka/paiva' },
      { art: 'queen', title: T('Analysoi peli'), sub: T('Chess.com, Lichess, PGN'), to: 'analyysi' },
      { art: 'pawn', title: T('Tehtäväryntäys'), sub: stats.rushBest ? T`Ennätys ${stats.rushBest}` : T('5 min, 3 virhettä'), to: 'taktiikka/rush' },
      { art: 'play', title: T('Pelaa konetta'), sub: T('Tasot 400–3500'), to: 'pelaa' },
    ] satisfies { art: ArtName; title: string; sub: string; to: string }[],
  };
}
type HomeData = ReturnType<typeof useHome>;

export function Home() {
  const h = useHome();
  return <div className="page home">{h.empty ? <Empty h={h} /> : <Full h={h} />}</div>;
}

// ---------------------------------------------------------------- shared parts

const today = () => new Date().toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'long' });

function Head({ h }: { h: HomeData }) {
  return (
    <header className="home-head">
      <div className="eyebrow">{today()}</div>
      <h1 className="large-title">
        {greeting()}.<span>{h.line || ' '}</span>
      </h1>
    </header>
  );
}

function Stats({ h }: { h: HomeData }) {
  return (
    <dl className="stats">
      {h.stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>
            {s.value}
            <span>{s.unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** `review={false}`: the review is already the next step above, so no tile for it. */
function Tiles({ h, review = true }: { h: HomeData; review?: boolean }) {
  const links = review ? h.links : h.links.filter((l) => l.to !== 'kertaus');
  return (
    <div className={`ptiles ${review ? '' : 'four'}`}>
      {links.map((l) => (
        <button key={l.to} className={`ptile ${l.to === 'kertaus' ? 'wide' : ''}`} onClick={() => navigate(l.to)}>
          <Art name={l.art} />
          <strong>{l.title}</strong>
          <small>{l.sub}</small>
        </button>
      ))}
    </div>
  );
}

function Rating({ h }: { h: HomeData }) {
  return (
    <Card className="rating dark" title={T('Taktiikkaluku')} actions={<button className="btn small" onClick={() => navigate('taktiikka/tehtavat')}>{T('Ratkaise')}</button>}>
      <dl className="rating-facts">
        <div><dt>{T('Päivän tehtävä')}</dt><dd>{h.pz.dailyDone === todayKey() ? T('Ratkaistu') : T('Odottaa')}</dd></div>
        <div><dt>{T('Ryntäyksen ennätys')}</dt><dd>{h.pz.rushBest || '–'}</dd></div>
        <div><dt>{T('Ratkaistu')}</dt><dd>{h.pz.games}</dd></div>
      </dl>
      <div className="rating-row">
        <div className="big-num">{h.rating}</div>
        {h.pz.games > 0 && (
          <dl className="rating-mini">
            <div><dt>{T('Ennätys')}</dt><dd>{h.pz.best}</dd></div>
          </dl>
        )}
      </div>
      {h.series.length > 1 ? <Sparkline values={h.series} /> : <p className="muted small">{T('Ratkaise tehtäviä, niin näet kehityksesi tässä.')}</p>}
    </Card>
  );
}

function Recent({ h }: { h: HomeData }) {
  const fresh = useNewGames();
  const batch = useBatch();
  const settings = useSettings();
  return (
    <Card title={T('Viimeisimmät pelit')} actions={<button className="btn small" onClick={() => navigate('analyysi')}>{T('Kaikki')}</button>}>
      {batch ? (
        <div className="new-games">
          <span><span className="spinner" /> {T('Analysoidaan peliä')} {batch.i}/{batch.n}</span>
        </div>
      ) : fresh.length > 0 && (
        <div className="new-games">
          <span><b>{fresh.length}</b> {fresh.length === 1 ? T('uusi peli') : T('uutta peliä')} {T('odottaa analyysiä')}</span>
          <button className="btn small primary" onClick={() => void runBatch(fresh, settings.depth)}>{T('Analysoi')}</button>
        </div>
      )}
      <GameList games={h.games} limit={3} />
    </Card>
  );
}

/** The rule you broke most costly in your last games: how often, the trend, and the question to ask. */
function Problem({ h }: { h: HomeData }) {
  const m = useMemo(() => mainProblem(h.all), [h.all]);
  const r = m && ruleById(m.id);
  if (!m || !r) return null;
  return (
    <Card title={T('Pääongelmasi nyt')} actions={<button className="btn small" onClick={() => navigate('saannot')}>{T('Kaikki säännöt')}</button>}>
      <div className="problem">
        <div>
          <strong>{r.rule}</strong>
          <p className="small muted">{rateLine(m)}</p>
          <p className="small">{T`Kysy ennen siirtoa: ${r.ask}`}</p>
        </div>
        <div className="row wrap">
          <button className="btn" onClick={() => navigate(`saannot/${r.id}`)}>{T('Katso omat esimerkit')}</button>
          <button className="btn primary" onClick={() => navigate(`kertaus?saanto=${r.id}`)}>{T('Harjoittele')}</button>
        </div>
      </div>
    </Card>
  );
}

const LEVELS: [StartLevel, string][] = [['new', T('En vielä')], ['rules', T('Osaan')], ['player', T('Pelaan jo')]];

/** First open: three quick questions that shape the starter plan. */
function Welcome() {
  const [level, setLevel] = useState<StartLevel>('rules');
  const [len, setLen] = useState<PlanLen>(planLen.get());
  const [name, setName] = useState('');
  const done = () => {
    planLen.set(len);
    const n = name.trim();
    if (n) saveSettings({ chesscom: n });
    startStore.set({ level, at: Date.now() });
  };
  return (
    <section className="card dark on-card welcome start">
      <h2>{T('Tervetuloa Ratsuun')}</h2>
      <p>{T('Kolme kysymystä, niin päivän suunnitelma sopii sinulle.')}</p>
      <div className="start-q">
        <span>{T('Osaatko shakin säännöt?')}</span>
        <div className="seg" role="group" aria-label={T('Säännöt')}>
          {LEVELS.map(([v, l]) => <button key={v} className={level === v ? 'on' : ''} onClick={() => setLevel(v)}>{l}</button>)}
        </div>
      </div>
      <div className="start-q">
        <span>{T('Paljonko aikaa päivässä?')}</span>
        <div className="seg" role="group" aria-label={T('Aika')}>
          {([10, 20, 45] as PlanLen[]).map((m) => <button key={m} className={len === m ? 'on' : ''} onClick={() => setLen(m)}>{T`${m} min`}</button>)}
        </div>
      </div>
      {level === 'player' && (
        <label className="start-q">
          <span>{T('Chess.com-tunnus (vapaaehtoinen)')}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={T('käyttäjänimi')} autoCapitalize="off" autoComplete="off" />
        </label>
      )}
      <div className="row wrap">
        <Go onClick={done}>{T('Valmis')}</Go>
        <button className="btn ghost" onClick={() => startStore.set({ level: 'player', at: Date.now() })}>{T('Ohita')}</button>
      </div>
    </section>
  );
}

/** No games yet: one thing to do, the starter plan and the practice modes. */
function Empty({ h }: { h: HomeData }) {
  const start = startStore.use();
  return (
    <>
      <div className="home-two">
        <div className="col-art">
          <Head h={h} />
          {!start && h.pz.games === 0 ? <Welcome /> : (
          <section className="card dark on-card welcome">
            <Art name="queen" />
            <h2>{T('Tervetuloa Ratsuun')}</h2>
            <p>
              {T('Analysoi pelisi Stockfishillä, opettele avauksia ja taktiikoita ja anna valmentajan kertoa, mihin kannattaa keskittyä. Kaikki toimii ilmaiseksi suoraan selaimessa.')}
            </p>
            {start?.level === 'new' ? <Go onClick={() => navigate('perusteet')}>{T('Aloita alusta')}</Go> : <Go onClick={() => navigate('analyysi')}>{T('Analysoi ensimmäinen peli')}</Go>}
            {!h.named && <button className="btn ghost" onClick={() => navigate('asetukset')}>{T('Lisää Chess.com- tai Lichess-tunnus')}</button>}
          </section>
          )}
        </div>
        <PlanCard d={h.d} />
      </div>
      <Tiles h={h} />
    </>
  );
}

/** "Jatka": an unfinished bot game and the opening course trained last (within a day). */
function Continue() {
  // read straight from storage: importing the game and course modules would grow the first download
  const [game, course] = useMemo(() => {
    const read = <T,>(k: string): T | null => {
      try {
        return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null;
      } catch {
        return null;
      }
    };
    const places = read<Record<string, { t: number }>>('ratsu.coursePlace') ?? {};
    return [read<{ bot: { name: string }; moves: unknown[] }>('ratsu.game'), Math.max(0, ...Object.values(places).map((p) => p.t ?? 0))] as const;
  }, []);
  const fresh = Date.now() - course < 864e5;
  if (!game?.moves?.length && !fresh) return null;
  return (
    <div className="continue">
      {game?.moves?.length ? <HubItem solo title={T`Jatka peliä: ${game.bot.name}`} sub={T`Siirto ${Math.floor(game.moves.length / 2) + 1}`} onClick={() => navigate('pelaa')} /> : null}
      {fresh && <HubItem solo title={T('Jatka avauskurssia')} sub={T('Siitä, mihin jäit')} onClick={() => navigate('avaukset')} />}
    </div>
  );
}

/** The next exercise on a stage, the day's plan beside it. */
function Full({ h }: { h: HomeData }) {
  return (
    <>
      <div className="ha-top">
        <Head h={h} />
        <section className="stage">
          <img src={stage} alt="" width={1800} height={720} draggable={false} />
          {h.d && (h.next || !h.path ? (
            <Go wide onClick={() => (h.next ? runPlan(h.next.action) : navigate('taktiikka/tehtavat'))}>
              <b>{h.next ? h.next.title : T('Ratkaise lisää tehtäviä')}</b>
              <small>{h.next ? T`Seuraavaksi, noin ${h.next.minutes} min` : T`Taktiikkaluku ${h.rating}`}</small>
            </Go>
          ) : (
            <Go wide onClick={() => navigate(h.path!.to)}>
              <b>{h.path.title}</b>
              <small>{T('Polun seuraava askel')}</small>
            </Go>
          ))}
        </section>
        <Stats h={h} />
        <div className="ha-side">
          <PlanCard d={h.d} />
          {h.week ? <WeekCard games={h.all} rows={2} /> : <Rating h={h} />}
        </div>
      </div>
      <Continue />
      <Tiles h={h} review={false} />
      <Problem h={h} />
      <Recent h={h} />
    </>
  );
}
