import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Card, PageHead } from '../components/ui';
import { fetchChessCom, fetchLichess, splitPgns, timeClassFi, type RemoteGame } from '../lib/import';
import { cancelJob, runAnalysis, useJob } from '../lib/jobs';
import { navigate } from '../lib/router';
import { deleteGame, gameId, saveSettings, shortDate, useGameIndex, useSettings, type GameSummary } from '../lib/storage';
import { T } from '../lib/i18n';

export const DEPTHS = [
  { d: 12, label: T('Nopea'), desc: 'n. 10–20 s' },
  { d: 16, label: T('Normaali'), desc: 'n. 30–60 s' },
  { d: 20, label: T('Syvä'), desc: T('n. 1–3 min') },
];

const resultFor = (r: string, c: 'w' | 'b') =>
  r === '1/2-1/2' ? 'd' : (r === '1-0') === (c === 'w') ? 'w' : r === '*' ? '' : 'l';
type Filter = 'all' | 'w' | 'l' | 'new';
const FILTERS: [Filter, string][] = [['all', T('Kaikki')], ['w', T('Voitot')], ['l', T('Häviöt')], ['new', T('Analysoimatta')]];
const PAGE = 10;
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const RES_FI: Record<string, string> = { w: T('Voitto'), d: T('Tasapeli'), l: T('Häviö'), '': '' };

/** Result mark: the word, or only its first letter on a phone. */
function Res({ r }: { r: string }) {
  const word = RES_FI[r];
  return (
    <span className={`res ${r}`}>
      {word.slice(0, 1)}
      <span>{word.slice(1)}</span>
    </span>
  );
}

export function JobBanner() {
  const job = useJob();
  if (!job) return null;
  if (job.error)
    return (
      <div className="job error">
        {T('Analyysi epäonnistui:')} {job.error} <button className="btn small" onClick={cancelJob}>{T('Sulje')}</button>
      </div>
    );
  if (job.finished)
    return (
      <div className="job done">
        {T('Analyysi valmis.')} <button className="btn small primary" onClick={() => { cancelJob(); navigate(`peli/${job.id}`); }}>{T('Avaa katsaus')}</button>
      </div>
    );
  return <JobProgress done={job.done} total={job.total} startedAt={job.startedAt} id={job.id} />;
}

function JobProgress({ done, total, startedAt, id }: { done: number; total: number; startedAt: number; id: string }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const el = (Date.now() - startedAt) / 1000;
  const left = done > 2 && total ? Math.max(1, Math.round((el / done) * (total - done))) : null;
  return (
    <div className="job" role="status" aria-live="polite">
      <div className="job-row">
        <span className="job-spin" aria-hidden="true" />
        <span className="job-t">
          <strong>{T('Analysoidaan peliä')}</strong>
          <small>
            {!total ? T('Käynnistetään moottoria…') : T`${done}/${total} asemaa${left !== null ? T` · noin ${left} s jäljellä` : ''}`}
          </small>
        </span>
        <b className="job-pct">{pct}%</b>
      </div>
      <div className="job-bar">
        <i style={{ width: `${pct}%` }} />
      </div>
      <button className="btn small ghost" onClick={cancelJob}>{T('Peruuta')}</button>
    </div>
  );
}

export function Analyze() {
  const s = useSettings();
  const index = useGameIndex();
  const job = useJob();
  const [user, setUser] = useState({ chesscom: s.chesscom, lichess: s.lichess });
  const [remote, setRemote] = useState<RemoteGame[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [retry, setRetry] = useState<(() => void) | null>(null);
  const [pgn, setPgn] = useState('');
  const [mode, setMode] = useState<'fetch' | 'pgn'>('fetch');
  const done = new Set(index.map((x) => x.id));
  const busy = !!job && !job.finished && !job.error;
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [more, setMore] = useState({ remote: false, own: false });
  const words = norm(q).split(/\s+/).filter(Boolean);
  const hit = (text: string, res: string) => (filter === 'all' || filter === 'new' || filter === res) && words.every((w) => norm(text).includes(w));
  const remoteShown = (remote ?? []).filter((r) => (filter !== 'new' || !done.has(gameId(r.pgn))) && hit(`${r.white} ${r.black}`, resultFor(r.result, r.userColor)));
  const ownShown = filter === 'new' ? [] : index.filter((g) => hit(`${g.white} ${g.black} ${g.opening ?? ''}`, g.userColor ? resultFor(g.result, g.userColor) : ''));

  async function fetchGames() {
    setErr('');
    setRetry(null);
    if (!user.chesscom.trim() && !user.lichess.trim()) return setErr(T('Kirjoita Chess.com- tai Lichess-tunnus.'));
    setLoading(true);
    saveSettings({ chesscom: user.chesscom.trim(), lichess: user.lichess.trim() });
    try {
      const lists = await Promise.all([
        user.chesscom.trim() ? fetchChessCom(user.chesscom.trim()) : Promise.resolve([]),
        user.lichess.trim() ? fetchLichess(user.lichess.trim()) : Promise.resolve([]),
      ]);
      const all = lists.flat().sort((a, b) => b.end - a.end);
      setRemote(all);
      if (!all.length) setErr(T('Pelejä ei löytynyt. Tarkista käyttäjätunnus.'));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setRetry(() => fetchGames);
    } finally {
      setLoading(false);
    }
  }

  async function analyze(text: string, extra?: Parameters<typeof runAnalysis>[2]) {
    setErr('');
    setRetry(null);
    try {
      const id = await runAnalysis(text, s.depth, extra);
      cancelJob();
      navigate(`peli/${id}`);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) {
        setErr(e instanceof Error ? e.message : String(e));
        setRetry(() => () => void analyze(text, extra));
      }
    }
  }

  function analyzePasted() {
    const games = splitPgns(pgn);
    if (!games.length) return setErr(T('Liitä peli PGN-muodossa.'));
    void analyze(games[0]);
  }

  return (
    <div className="page analyze">
      <JobBanner />
      <PageHead title={T('Analyysi.')} grey={T('Katso, missä peli ratkesi.')} art="queen" />
      {/* on the phone the sidebar's sub-pages are hidden, so they are reachable from here */}
      <div className="row wrap phone-links">
        <button className="btn small" onClick={() => navigate('nerokkaat')}>{T('Nerokkaat')}</button>
        <button className="btn small ghost" onClick={() => navigate('tilastot')}>{T('Tilastot')}</button>
        <button className="btn small ghost" onClick={() => navigate('repertuaari')}>{T('Repertuaari')}</button>
      </div>
      <Card title={T('Tuo peli')}>
        <div className="seg seg-row">
          <button className={mode === 'fetch' ? 'on' : ''} onClick={() => setMode('fetch')}>{T('Hae pelit')}</button>
          <button className={mode === 'pgn' ? 'on' : ''} onClick={() => setMode('pgn')}>{T('Liitä PGN')}</button>
        </div>
        {mode === 'fetch' ? (
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              void fetchGames();
            }}
          >
            <label>
              {T('Chess.com-tunnus')}
              <input value={user.chesscom} onChange={(e) => setUser({ ...user, chesscom: e.target.value })} placeholder={T('esim. hikaru')} autoCapitalize="off" autoCorrect="off" />
            </label>
            <label>
              {T('Lichess-tunnus')}
              <input value={user.lichess} onChange={(e) => setUser({ ...user, lichess: e.target.value })} placeholder={T('esim. DrNykterstein')} autoCapitalize="off" autoCorrect="off" />
            </label>
            <button className="btn primary" disabled={loading}>
              {loading ? T('Haetaan…') : T('Hae viimeisimmät pelit')}
            </button>
          </form>
        ) : (
          <div className="col">
            <textarea className="pgn-input" value={pgn} onChange={(e) => setPgn(e.target.value)} rows={7} placeholder={T('[Event "..."]\n\n1. e4 e5 2. Nf3 ...')} />
            <button className="btn primary" disabled={busy || !pgn.trim()} onClick={analyzePasted}>{T('Analysoi')}</button>
          </div>
        )}
        <div className="depth-row">
          <span className="muted small">{T('Analyysin syvyys:')}</span>
          <div className="seg">
            {DEPTHS.map((d) => (
              <button key={d.d} className={s.depth === d.d ? 'on' : ''} onClick={() => saveSettings({ depth: d.d })} title={d.desc}>
                {d.label}
              </button>
            ))}
          </div>
          <a href="#/lauta" className="tlink">{T('Tyhjä analyysilauta')}</a>
        </div>
        {err && <p className="error-text">{err}</p>}
        {err && retry && (
          <button className="btn" onClick={() => { setRetry(null); retry(); }}>
            {T('Yritä uudelleen')}
          </button>
        )}
      </Card>

      {(index.length > 0 || (remote?.length ?? 0) > 0) && (
        <div className="list-tools">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Hae vastustajaa tai avausta')} aria-label={T('Hae pelejä')} />
          <div className="seg" role="group" aria-label={T('Näytä')}>
            {FILTERS.map(([f, l]) => (
              <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{l}</button>
            ))}
          </div>
        </div>
      )}

      {(filter === 'new' || remoteShown.length > 0) && (
        <Card title={T`Viimeisimmät pelit (${remoteShown.length})`}>
          {!remoteShown.length && <p className="muted">{remote?.length ? T('Kaikki haetut pelit on analysoitu.') : T('Hae ensin pelisi yllä.')}</p>}
          <div className="game-list">
            {remoteShown.slice(0, more.remote ? undefined : PAGE).map((r) => {
              const id = gameId(r.pgn);
              const opp = r.userColor === 'w' ? r.black : r.white;
              const oppElo = r.userColor === 'w' ? r.blackElo : r.whiteElo;
              const res = resultFor(r.result, r.userColor);
              return (
                <div key={r.url ?? id} className="game-row">
                  <Res r={res} />
                  <span className="g-main">
                    <span className="g-name">
                      <span className={`pdot ${r.userColor}`} />
                      <strong>{opp}</strong>
                      {oppElo ? <span className="muted small">({oppElo})</span> : null}
                    </span>
                    <span className="muted small block">
                      {timeClassFi(r.timeClass)} · {new Date(r.end).toLocaleDateString('fi-FI')} · {r.source}
                    </span>
                  </span>
                  {done.has(id) ? (
                    <button className="btn small" onClick={() => navigate(`peli/${id}`)}>{T('Avaa')}</button>
                  ) : (
                    <button className="btn small primary" disabled={busy} onClick={() => analyze(r.pgn, { userColor: r.userColor, source: r.source, url: r.url, ref: r.ref })}>
                      {T('Analysoi')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {!more.remote && remoteShown.length > PAGE && (
            <button className="btn ghost small more-btn" onClick={() => setMore({ ...more, remote: true })}>{T`Näytä lisää (${remoteShown.length - PAGE})`}</button>
          )}
        </Card>
      )}

      {filter !== 'new' && (
        <Card title={T`Analysoidut pelit (${ownShown.length})`}>
          {index.length === 0 ? (
            <div className="empty-state">
              <p className="muted">{T('Ei vielä pelejä. Pelaa botin kanssa, niin peli tulee tähän.')}</p>
              <button className="btn" onClick={() => navigate('pelaa')}>{T('Pelaa')}</button>
            </div>
          ) : !ownShown.length ? (
            <p className="muted">{T('Ei osumia.')}</p>
          ) : (
            <GameList games={more.own ? ownShown : ownShown.slice(0, PAGE)} />
          )}
          {!more.own && ownShown.length > PAGE && (
            <button className="btn ghost small more-btn" onClick={() => setMore({ ...more, own: true })}>{T`Näytä lisää (${ownShown.length - PAGE})`}</button>
          )}
        </Card>
      )}
    </div>
  );
}

export function GameList({ games, limit }: { games: GameSummary[]; limit?: number }) {
  return (
    <div className="game-list">
      {games.slice(0, limit ?? games.length).map((g) => {
        const me = g.userColor;
        const res = me ? resultFor(g.result, me) : '';
        return (
          <div key={g.id} className="game-row clickable" onClick={() => navigate(`peli/${g.id}`)}>
            {me ? <Res r={res} /> : <span className="res">{g.result}</span>}
            <span className="g-main">
              {me ? (
                <span className="g-name">
                  <span className={`pdot ${me}`} title={me === 'w' ? T('Pelasit valkeilla') : T('Pelasit mustilla')} />
                  <strong>{me === 'w' ? g.black : g.white}</strong>
                </span>
              ) : (
                <>
                  <strong>{g.white}</strong> – <strong>{g.black}</strong>
                </>
              )}
              <span className="muted small block">
                {[shortDate(g.date), g.opening].filter(Boolean).join(' · ')}
              </span>
            </span>
            <span className="g-acc" title={T('Tarkkuus valkea / musta')}>
              <span className={me === 'w' ? 'me' : ''}>{g.accW.toFixed(0)}</span>/<span className={me === 'b' ? 'me' : ''}>{g.accB.toFixed(0)}</span>
            </span>
            {!limit && (
              <button
                className="icon-btn"
                aria-label={T('Poista')}
                title={T('Poista')}
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(T('Poistetaanko peli?'))) void deleteGame(g.id);
                }}
              >
                <Icon name="trash" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
