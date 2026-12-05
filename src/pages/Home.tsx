import { useEffect, useState } from 'react';
import { Card, HubItem, Spinner, Sparkline } from '../components/ui';
import { Icon, type IconName } from '../components/Icon';
import { trainingPlan } from '../lib/coach';
import { dailyPuzzle, loadPuzzles, puzzleStats, todayKey, type Puzzle } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { useGameIndex, useSettings } from '../lib/storage';
import { useProfile } from '../lib/useProfile';
import { GameList } from './Analyze';
import { PlanList } from './Coach';

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Hyvää yötä' : h < 10 ? 'Hyvää huomenta' : h < 17 ? 'Hyvää päivää' : 'Hyvää iltaa';
}

const PUZZLE_GOAL = 10;
const WEEK_GOAL = 5;

/** Apple Activity–style concentric rings. Values are 0..1. */
function Rings({ rings }: { rings: { v: number; color: string }[] }) {
  const S = 132;
  const sw = 14;
  return (
    <svg className="rings" width={S} height={S} viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
      {rings.map((r, i) => {
        const rad = S / 2 - sw / 2 - i * (sw + 3);
        const c = 2 * Math.PI * rad;
        const v = Math.max(0.001, Math.min(1, r.v));
        return (
          <g key={i} transform={`rotate(-90 ${S / 2} ${S / 2})`}>
            <circle cx={S / 2} cy={S / 2} r={rad} stroke={r.color} strokeOpacity={0.2} strokeWidth={sw} />
            <circle className="arc" cx={S / 2} cy={S / 2} r={rad} stroke={r.color} strokeWidth={sw} strokeDasharray={c} strokeDashoffset={c * (1 - v)} />
          </g>
        );
      })}
    </svg>
  );
}

function QuickTile({ icon, color, title, sub, to }: { icon: IconName; color: string; title: string; sub: string; to: string }) {
  return (
    <button className="quick-tile" onClick={() => navigate(to)}>
      <span className="hub-ic" style={{ background: color }}>
        <Icon name={icon} />
      </span>
      <strong>{title}</strong>
      <small>{sub}</small>
    </button>
  );
}

export function Home() {
  const games = useGameIndex();
  const settings = useSettings();
  const data = useProfile();
  const stats = puzzleStats.use();
  const [daily, setDaily] = useState<Puzzle | null>(null);
  useEffect(() => {
    loadPuzzles().then((l) => setDaily(dailyPuzzle(l)));
  }, []);
  const dailyDone = stats.dailyDone === todayKey();
  const plan = trainingPlan(data?.profile ?? null, data?.due.length ?? 0);
  const name = settings.chesscom || settings.lichess;

  const dayStart = new Date().setHours(0, 0, 0, 0);
  const today = stats.recent.filter((r) => r.ts >= dayStart);
  const weekGames = games.filter((x) => x.analyzedAt >= Date.now() - 7 * 864e5).length;
  const acc = data?.profile?.avgAcc;
  const date = new Date().toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'long' });
  const ratingSeries = stats.recent.slice(0, 40).map((r) => r.r).reverse();

  return (
    <div className="page home">
      <div>
        <div className="eyebrow">{date}</div>
        <h1 className="large-title">
          {greeting()}
          {name ? `, ${name}` : ''}
        </h1>
      </div>

      {games.length === 0 && (
        <Card className="hero">
          <h2>Tervetuloa Ratsuun</h2>
          <p>
            Analysoi pelisi Stockfishillä, opettele avauksia ja taktiikoita ja anna valmentajan kertoa, mihin kannattaa keskittyä.
            Kaikki toimii ilmaiseksi suoraan selaimessa.
          </p>
          <div className="row wrap">
            <button className="btn primary" onClick={() => navigate('analyysi')}>Analysoi ensimmäinen peli</button>
            {!name && <button className="btn" onClick={() => navigate('asetukset')}>Lisää Chess.com / Lichess -tunnus</button>}
          </div>
        </Card>
      )}

      <div className="home-grid">
        <div>
          <Card className="rings-card">
            <Rings
              rings={[
                { v: (acc ?? 0) / 100, color: '#30d158' },
                { v: today.length / PUZZLE_GOAL, color: '#0a84ff' },
                { v: weekGames / WEEK_GOAL, color: '#bf5af2' },
              ]}
            />
            <div className="legend">
              <div>
                <small>Pelitarkkuus</small>
                <b style={{ color: '#30d158' }}>
                  {acc !== undefined ? acc.toFixed(1) : '–'}
                  <span> %</span>
                </b>
              </div>
              <div>
                <small>Tehtävät tänään</small>
                <b style={{ color: '#0a84ff' }}>
                  {today.length}
                  <span>/{PUZZLE_GOAL}</span>
                </b>
              </div>
              <div>
                <small>Pelejä tällä viikolla</small>
                <b style={{ color: '#bf5af2' }}>
                  {weekGames}
                  <span>/{WEEK_GOAL}</span>
                </b>
              </div>
            </div>
          </Card>

          <Card className="coach-grad">
            <div className="coach-who" style={{ marginBottom: '0.8rem' }}>
              <i>
                <Icon name="spark" />
              </i>
              <span>
                Tämän päivän harjoitus
                <small>Valmentaja valitsi pelisi perusteella</small>
              </span>
            </div>
            {data === null && games.length > 0 ? <Spinner /> : <PlanList plan={plan} />}
          </Card>

        </div>

        <div>
          <HubItem
            feature
            icon="puzzle"
            color="#30d158"
            title="Päivän tehtävä"
            sub={dailyDone ? 'Ratkaistu tänään ✓' : daily ? `Vaikeus noin ${daily.rating}` : 'Ladataan…'}
            onClick={() => navigate('taktiikka/paiva')}
          />

          <Card>
            <div className="tile-h">
              <strong>Taktiikkaluku</strong>
              <button className="btn small ghost" onClick={() => navigate('taktiikka/tehtavat')}>Ratkaise</button>
            </div>
            <div className="big-num">{stats.rating}</div>
            {ratingSeries.length > 1 ? (
              <Sparkline values={ratingSeries} />
            ) : (
              <p className="muted small" style={{ margin: 0 }}>Ratkaise tehtäviä, niin näet kehityksesi tässä.</p>
            )}
          </Card>

          <div className="quick">
            <QuickTile
              icon="target"
              color="#ff9f0a"
              title="Opi virheistäsi"
              sub={data ? (data.due.length ? `${data.due.length} kertausta` : 'Ei kerrattavaa') : '…'}
              to="valmentaja/virheet"
            />
            <QuickTile icon="games" color="#0a84ff" title="Analysoi peli" sub="Chess.com, Lichess, PGN" to="analyysi" />
            <QuickTile icon="bolt" color="#ff375f" title="Tehtäväryntäys" sub={stats.rushBest ? `Ennätys ${stats.rushBest}` : '5 min, 3 virhettä'} to="taktiikka/rush" />
            <QuickTile icon="cpu" color="#5e5ce6" title="Pelaa konetta" sub="Tasot 400–3500" to="pelaa" />
          </div>

          {games.length > 0 && (
            <Card className="home-recent" title="Viimeisimmät pelit" actions={<button className="btn small ghost" onClick={() => navigate('analyysi')}>Kaikki</button>}>
              <GameList games={games} limit={3} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
