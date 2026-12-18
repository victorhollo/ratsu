import { memo, useEffect, useMemo, useState } from 'react';
import { Back, Card, ClsIcon, Go, PageHead, Spinner } from '../components/ui';
import { BoardPic } from '../components/BoardPic';
import { CLS_INFO, PHASE_FI, type Cls, type PlyAnalysis } from '../lib/analysis';
import { navigate } from '../lib/router';
import { loadAllGames, type StoredGame } from '../lib/storage';
import { T } from '../lib/i18n';

interface Find { g: StoredGame; p: PlyAnalysis; opp: string; oppElo?: string; date?: string }

const moveNo = (p: PlyAnalysis) => `${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '...'}${p.san}`;
const fiDate = (d?: string) => {
  if (!d || d.includes('?')) return '';
  const [y, m, day] = d.split(/[.-]/).map(Number);
  return y && m && day ? `${day}.${m}.${y}` : d;
};

const DAY = 864e5;
const PERIODS = [
  ['all', T('Kaikki'), 0],
  ['year', T('Vuosi'), 365 * DAY],
  ['month', T('Kuukausi'), 30 * DAY],
  ['week', T('Viikko'), 7 * DAY],
] as const;
type Period = (typeof PERIODS)[number][0];
const SINCE: Record<Period, string> = { all: '', year: T('viimeisen vuoden aikana'), month: T('viimeisen kuukauden aikana'), week: T('viimeisen viikon aikana') };
const PAGE = 18;
const PERIOD_KEY = 'ratsu.brilPeriod';

/** When the game was played (its date tag), or when it was analysed if the date is missing. */
function playedAt(g: StoredGame): number {
  const d = g.summary.date ?? g.analysis.meta.date;
  const m = d?.match(/^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : g.summary.analyzedAt;
}

/** The squares the move left and reached, for the highlight on the little board. */
const squares = (p: PlyAnalysis) => [p.uci.slice(0, 2), p.uci.slice(2, 4)];

const Tile = memo(function Tile({ f, cls }: { f: Find; cls: Cls }) {
  const me = f.p.color;
  const open = () => navigate(`peli/${f.g.summary.id}?siirto=${f.p.ply}`);
  return (
    <button className="bril-tile" onClick={open} aria-label={T`${moveNo(f.p)} vastaan ${f.opp}`}>
      <BoardPic
        fen={f.p.fenAfter}
        orientation={me === 'w' ? 'white' : 'black'}
        hl={squares(f.p)}
        hlColor={`${CLS_INFO[cls].color}66`}
        badge={{ sq: f.p.uci.slice(2, 4), node: <ClsIcon cls={cls} size={22} title={false} /> }}
      />
      <span className="bril-move">
        <strong>{moveNo(f.p)}</strong>
        <span className="bril-sym" style={{ color: CLS_INFO[cls].color }}>{CLS_INFO[cls].sym}</span>
      </span>
      <span className="muted small bril-meta">
        {T`vs ${f.opp}`}{f.oppElo ? ` (${f.oppElo})` : ''}
      </span>
      <span className="muted small bril-meta">
        {[fiDate(f.date), T(PHASE_FI[f.p.phase])].filter(Boolean).join(' · ')}
      </span>
    </button>
  );
});

/** Every brilliant (and great) move the user has played in their analysed games, as a gallery. */
export function Brilliants() {
  const [games, setGames] = useState<StoredGame[] | null>(null);
  const [cls, setClsState] = useState<'brilliant' | 'great'>('brilliant');
  const [shown, setShown] = useState({ brilliant: PAGE, great: PAGE });
  const setCls = setClsState;
  const [period, setPeriodState] = useState<Period>(() => {
    try { return (PERIODS.find((x) => x[0] === localStorage.getItem(PERIOD_KEY))?.[0]) ?? 'all'; } catch { return 'all'; }
  });
  const setPeriod = (v: Period) => {
    setPeriodState(v);
    setShown({ brilliant: PAGE, great: PAGE });
    try { localStorage.setItem(PERIOD_KEY, v); } catch { /* private mode */ }
  };
  useEffect(() => {
    loadAllGames(1000).then((gs) => setGames(gs.filter((g) => g.summary.userColor)));
  }, []);

  const inPeriod = useMemo(() => {
    const span = PERIODS.find((x) => x[0] === period)![2];
    if (!games || !span) return games ?? [];
    // from the start of the day, so "viikko" includes all of the day a week ago
    const from = new Date(Date.now() - span).setHours(0, 0, 0, 0);
    return games.filter((g) => playedAt(g) >= from);
  }, [games, period]);

  const finds = useMemo(() => {
    const out: Record<'brilliant' | 'great', Find[]> = { brilliant: [], great: [] };
    for (const g of inPeriod) {
      const me = g.summary.userColor!;
      for (const p of g.analysis.plies) {
        if (p.color !== me || (p.cls !== 'brilliant' && p.cls !== 'great')) continue;
        out[p.cls].push({
          g, p,
          opp: me === 'w' ? g.summary.black : g.summary.white,
          oppElo: me === 'w' ? g.summary.blackElo : g.summary.whiteElo,
          date: g.summary.date ?? g.analysis.meta.date,
        });
      }
    }
    // newest game first: game date, then when it was analysed
    const key = (f: Find) => `${(f.date ?? '').replace(/[.-]/g, '')}|${String(f.g.summary.analyzedAt).padStart(15, '0')}|${String(f.p.ply).padStart(4, '0')}`;
    for (const k of ['brilliant', 'great'] as const) out[k].sort((a, b) => (key(a) < key(b) ? 1 : -1));
    return out;
  }, [inPeriod]);

  if (!games) return <Spinner text={T('Etsitään nerokkaita siirtoja…')} />;

  const head = <PageHead title={T('Nerokkaat.')} grey={T('Siirrot, joista saat olla ylpeä.')} />;
  if (!games.length)
    return (
      <div className="page narrow">
        <Back to="analyysi">{T('Pelit')}</Back>
        {head}
        <Card title={T('Ei omia pelejä')}>
          <p className="small">{T('Analysoi omia pelejäsi ja lisää käyttäjätunnus asetuksiin.')}</p>
          <Go onClick={() => navigate('analyysi')}>{T('Analysoi pelejä')}</Go>
        </Card>
      </div>
    );

  const bril = finds.brilliant;
  const withBril = new Set(bril.map((f) => f.g.summary.id)).size;
  const latest = bril[0];
  const every = bril.length ? Math.max(1, Math.round(inPeriod.length / bril.length)) : 0;

  return (
    <div className="page">
      <Back to="analyysi">{T('Pelit')}</Back>
      {head}

      <div className="row wrap bril-tools">
        <div className="seg" role="group" aria-label={T('Aikaväli')}>
          {PERIODS.map(([k, label]) => (
            <button key={k} className={period === k ? 'on' : ''} onClick={() => setPeriod(k)}>{label}</button>
          ))}
        </div>
      </div>

      <section className="card dark bril-hero">
        <div className="bril-count">
          <span className="bril-big">
            <span className="big-num">{bril.length}</span>
            <span className="bril-bang">!!</span>
          </span>
          <p className="bril-cap">{bril.length === 1 ? T('nerokas siirto') : T('nerokasta siirtoa')}{SINCE[period] ? ` ${SINCE[period]}` : ''}</p>
          <dl className="bril-facts">
            <div><dt>{T('Pelejä käyty läpi')}</dt><dd>{inPeriod.length}</dd></div>
            <div><dt>{T('Peleissä nerokas')}</dt><dd>{withBril}</dd></div>
            <div><dt>{T('Löytöjä (!)')}</dt><dd>{finds.great.length}</dd></div>
            {every > 0 && <div><dt>{T('Tahti')}</dt><dd>{every === 1 ? T('joka peli') : T`joka ${every}. peli`}</dd></div>}
          </dl>
        </div>
        {latest ? (
          <button className="bril-latest" onClick={() => navigate(`peli/${latest.g.summary.id}?siirto=${latest.p.ply}`)}>
            <BoardPic
              fen={latest.p.fenAfter}
              orientation={latest.p.color === 'w' ? 'white' : 'black'}
              hl={squares(latest.p)}
              hlColor={`${CLS_INFO.brilliant.color}77`}
              badge={{ sq: latest.p.uci.slice(2, 4), node: <ClsIcon cls="brilliant" size={30} title={false} /> }}
              px={340}
            />
            <span className="bril-latest-t">
              <span className="muted small">{T('Uusin')}</span>
              <strong>{moveNo(latest.p)}</strong>
              <span className="muted small">{T`vs ${latest.opp}`}{fiDate(latest.date) ? ` · ${fiDate(latest.date)}` : ''}</span>
            </span>
          </button>
        ) : (
          <p className="bril-none">{!inPeriod.length ? T('Tältä ajalta ei ole analysoituja pelejä.') : period !== 'all' ? T('Ei nerokkaita tällä aikavälillä.') : T('Ei vielä nerokkaita. Nerokas on toimiva uhraus: annat nappulan, ja asema paranee silti.')}</p>
        )}
      </section>

      <div className="row wrap bril-tools">
        <div className="seg" role="group" aria-label={T('Näytä')}>
          <button className={cls === 'brilliant' ? 'on' : ''} onClick={() => setCls('brilliant')}>{T`Nerokkaat (${bril.length})`}</button>
          <button className={cls === 'great' ? 'on' : ''} onClick={() => setCls('great')}>{T`Löydöt (${finds.great.length})`}</button>
        </div>
        <span className="muted small">{cls === 'brilliant' ? T('Toimiva uhraus.') : T('Ainoa siirto, joka pitää aseman.')}</span>
      </div>

      {/* both lists stay drawn; the switch only shows one, so it never redraws boards */}
      {(['brilliant', 'great'] as const).map((k) => (
        <div key={k} hidden={k !== cls}>
          {finds[k].length ? (
            <div className="bril-grid">
              {finds[k].slice(0, shown[k]).map((f) => <Tile key={`${f.g.summary.id}:${f.p.ply}`} f={f} cls={k} />)}
            </div>
          ) : (
            <Card><p className="muted">{k === 'brilliant' ? T('Ei nerokkaita siirtoja vielä.') : T('Ei löytöjä vielä.')}</p></Card>
          )}
          {finds[k].length > shown[k] && (
            <button className="btn ghost small more-btn" onClick={() => setShown({ ...shown, [k]: shown[k] + PAGE * 2 })}>{T`Näytä lisää (${finds[k].length - shown[k]})`}</button>
          )}
        </div>
      ))}
      <p className="muted small">{T('Avaa siirto, niin näet sen pelissä. Lasketaan omista analysoiduista peleistäsi.')}</p>
    </div>
  );
}
