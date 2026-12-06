import { useEffect, useState } from 'react';
import { Art, Card, Go, HubItem, Sparkline, type ArtName } from '../components/ui';
import { PlanCard, nextItem } from '../components/DailyPlan';
import { dailyPuzzle, loadPuzzles, puzzleStats, todayKey, type Puzzle } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { createLocalStore, useGameIndex, useSettings } from '../lib/storage';
import { useProfile } from '../lib/useProfile';
import { useDaily, useSkills } from '../lib/useDaily';
import { GameList } from './Analyze';
import { runPlan } from './Coach';
import stage from '../assets/art/stage.webp';
import stageKnight from '../assets/art/stage-knight.webp';

const PUZZLE_GOAL = 10;
const WEEK_GOAL = 5;
const NUM = ['Nolla', 'Yksi', 'Kaksi', 'Kolme', 'Neljä', 'Viisi', 'Kuusi', 'Seitsemän', 'Kahdeksan'];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Hyvää yötä' : h < 10 ? 'Hyvää huomenta' : h < 17 ? 'Hyvää päivää' : 'Hyvää iltaa';
}

type Layout = 'a' | 'b' | 'c';
/** Which of the three home layouts is shown, until one is chosen. */
const layoutStore = createLocalStore<Layout>('ratsu.home', 'a');

function useHome() {
  const games = useGameIndex();
  const settings = useSettings();
  const data = useProfile();
  const stats = puzzleStats.use();
  const skills = useSkills(data);
  const d = useDaily(data, skills);
  const [daily, setDaily] = useState<Puzzle | null>(null);
  useEffect(() => {
    loadPuzzles().then((l) => setDaily(dailyPuzzle(l)));
  }, []);
  const dayStart = new Date().setHours(0, 0, 0, 0);
  const acc = data?.profile?.avgAcc;
  const left = d ? d.plan.items.length - d.done : 0;
  const empty = games.length === 0;
  const word = NUM[left] ?? String(left);
  return {
    games, d, left, empty,
    next: nextItem(d),
    named: !!(settings.chesscom || settings.lichess),
    rating: stats.rating,
    series: stats.recent.slice(0, 40).map((r) => r.r).reverse(),
    line: empty
      ? 'Aloita tuomalla peli.'
      : !d
        ? ''
        : left === 0
          ? 'Päivä on valmis.'
          : d.done > 0
            ? `${word} jäljellä tänään.`
            : `${word} ${left === 1 ? 'harjoitus' : 'harjoitusta'} tänään.`,
    stats: [
      { label: 'Pelitarkkuus', value: acc !== undefined ? acc.toFixed(1).replace('.', ',') : '–', unit: acc !== undefined ? ' %' : '' },
      { label: 'Tehtäviä tänään', value: stats.recent.filter((r) => r.ts >= dayStart).length, unit: `/${PUZZLE_GOAL}` },
      { label: 'Pelejä viikossa', value: games.filter((x) => x.analyzedAt >= Date.now() - 7 * 864e5).length, unit: `/${WEEK_GOAL}` },
    ],
    links: [
      { art: 'king', title: 'Päivän tehtävä', sub: stats.dailyDone === todayKey() ? 'Ratkaistu tänään' : daily ? `Vaikeus noin ${daily.rating}` : 'Ladataan…', to: 'taktiikka/paiva' },
      { art: 'fall', title: 'Opi virheistäsi', sub: data ? (data.due.length ? `${data.due.length} kertausta` : 'Ei kerrattavaa') : 'Ladataan…', to: 'valmentaja/virheet' },
      { art: 'queen', title: 'Analysoi peli', sub: 'Chess.com, Lichess, PGN', to: 'analyysi' },
      { art: 'pawn', title: 'Tehtäväryntäys', sub: stats.rushBest ? `Ennätys ${stats.rushBest}` : '5 min, 3 virhettä', to: 'taktiikka/rush' },
      { art: 'play', title: 'Pelaa konetta', sub: 'Tasot 400–3500', to: 'pelaa' },
    ] satisfies { art: ArtName; title: string; sub: string; to: string }[],
  };
}
type HomeData = ReturnType<typeof useHome>;

export function Home() {
  const h = useHome();
  const layout = layoutStore.use();
  return (
    <div className={`page home home-${h.empty ? 'a' : layout}`}>
      {h.empty ? <Empty h={h} /> : layout === 'b' ? <LayoutB h={h} /> : layout === 'c' ? <LayoutC h={h} /> : <LayoutA h={h} />}
      {!h.empty && (
        <div className="home-pick">
          <span className="small muted">Etusivun malli</span>
          <div className="seg full" role="group" aria-label="Etusivun malli">
            {(['a', 'b', 'c'] as Layout[]).map((x) => (
              <button key={x} className={x === layout ? 'on' : ''} aria-pressed={x === layout} onClick={() => { layoutStore.set(x); scrollTo(0, 0); }}>
                {x.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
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

function Tiles({ h }: { h: HomeData }) {
  return (
    <div className="ptiles">
      {h.links.map((l) => (
        <button key={l.to} className="ptile" onClick={() => navigate(l.to)}>
          <Art name={l.art} />
          <strong>{l.title}</strong>
          <small>{l.sub}</small>
        </button>
      ))}
    </div>
  );
}

function Rating({ h, dark }: { h: HomeData; dark?: boolean }) {
  return (
    <Card className={`rating ${dark ? 'dark' : ''}`} title="Taktiikkaluku" actions={<button className="btn small" onClick={() => navigate('taktiikka/tehtavat')}>Ratkaise</button>}>
      <div className="big-num">{h.rating}</div>
      {h.series.length > 1 ? <Sparkline values={h.series} /> : <p className="muted small">Ratkaise tehtäviä, niin näet kehityksesi tässä.</p>}
    </Card>
  );
}

function Recent({ h }: { h: HomeData }) {
  return (
    <Card title="Viimeisimmät pelit" actions={<button className="btn small" onClick={() => navigate('analyysi')}>Kaikki</button>}>
      <GameList games={h.games} limit={3} />
    </Card>
  );
}

/** No games yet: one thing to do, the starter plan and the practice modes. */
function Empty({ h }: { h: HomeData }) {
  return (
    <>
      <div className="home-two">
        <div className="col-art">
          <Head h={h} />
          <section className="card dark on-card welcome">
            <Art name="queen" />
            <h2>Tervetuloa Ratsuun</h2>
            <p>
              Analysoi pelisi Stockfishillä, opettele avauksia ja taktiikoita ja anna valmentajan kertoa, mihin kannattaa keskittyä.
              Kaikki toimii ilmaiseksi suoraan selaimessa.
            </p>
            <Go onClick={() => navigate('analyysi')}>Analysoi ensimmäinen peli</Go>
            {!h.named && <button className="btn ghost" onClick={() => navigate('asetukset')}>Lisää Chess.com- tai Lichess-tunnus</button>}
          </section>
        </div>
        <PlanCard d={h.d} />
      </div>
      <Tiles h={h} />
    </>
  );
}

// ---------------------------------------------------------------- A: the stage

function LayoutA({ h }: { h: HomeData }) {
  return (
    <>
      <div className="ha-top">
        <Head h={h} />
        <section className="stage">
          <div className="stage-bg">
            <img src={stage} alt="" width={1680} height={790} draggable={false} />
          </div>
          <img className="stage-kn" src={stageKnight} alt="" width={320} height={550} draggable={false} />
          {h.d && (
            <Go wide onClick={() => (h.next ? runPlan(h.next.action) : navigate('taktiikka/tehtavat'))}>
              <b>{h.next ? h.next.title : 'Ratkaise lisää tehtäviä'}</b>
              <small>{h.next ? `Seuraavaksi, noin ${h.next.minutes} min` : `Taktiikkaluku ${h.rating}`}</small>
            </Go>
          )}
        </section>
        <Stats h={h} />
        <div className="ha-side">
          <PlanCard d={h.d} />
          <Rating h={h} dark />
        </div>
      </div>
      <Tiles h={h} />
      <Recent h={h} />
    </>
  );
}

// ---------------------------------------------------------------- B: the black card

function LayoutB({ h }: { h: HomeData }) {
  return (
    <>
      <div className="hb-top">
        <div className="col-art">
          <Head h={h} />
          <PlanCard d={h.d} className="dark on-card" art="knight" arrow />
        </div>
        <Tiles h={h} />
      </div>
      <div className="hb-low">
        <Card>
          <Stats h={h} />
        </Card>
        <Rating h={h} />
        <Recent h={h} />
      </div>
    </>
  );
}

// ---------------------------------------------------------------- C: one big number

function LayoutC({ h }: { h: HomeData }) {
  return (
    <>
      <header className="hc-hero">
        <div className="hc-num" aria-hidden="true">{h.d ? h.left : ''}</div>
        <Art name="knight" />
        <div className="hc-text">
          <div className="eyebrow">{today()}</div>
          <h1>
            {greeting()}. <span>{h.line || ' '}</span>
          </h1>
        </div>
      </header>
      <div className="hc-cols">
        <PlanCard d={h.d} className="bare" arrow />
        <div>
          <Stats h={h} />
          <div className="hub">
            {h.links.map((l) => (
              <HubItem key={l.to} title={l.title} sub={l.sub} onClick={() => navigate(l.to)} />
            ))}
            <HubItem title="Taktiikkaluku" sub="Ratkaise lisää tehtäviä" right={<span className="hub-num">{h.rating}</span>} onClick={() => navigate('taktiikka/tehtavat')} />
          </div>
        </div>
      </div>
      <section className="hc-recent">
        <header className="card-h">
          <h2>Viimeisimmät pelit</h2>
          <button className="btn small" onClick={() => navigate('analyysi')}>Kaikki</button>
        </header>
        <GameList games={h.games} limit={3} />
      </section>
    </>
  );
}
