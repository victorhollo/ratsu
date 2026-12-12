import { useEffect, useMemo, useState } from 'react';
import { Card, PageHead } from '../components/ui';
import { courseById } from '../data/openingCourses';
import { courseForOpening } from '../lib/coach';
import { navigate } from '../lib/router';
import { loadAllGames, n1, shortDate, useGameIndex, type GameSummary, type StoredGame } from '../lib/storage';
import { importPgn, repGaps, repStore, repToPgn } from '../lib/repertoire';
import { T } from '../lib/i18n';

interface Row {
  name: string;
  games: GameSummary[];
  w: number;
  d: number;
  l: number;
  acc: number;
}

const family = (o?: string) => (o ? o.split(':')[0].trim() : T('Tuntematon avaus'));

function outcome(g: GameSummary): 'w' | 'd' | 'l' | null {
  if (g.result === '1/2-1/2') return 'd';
  if (g.result === '1-0') return g.userColor === 'w' ? 'w' : 'l';
  if (g.result === '0-1') return g.userColor === 'b' ? 'w' : 'l';
  return null;
}

function rows(list: GameSummary[]): Row[] {
  const m = new Map<string, Row>();
  for (const g of list) {
    const k = family(g.opening);
    const r = m.get(k) ?? { name: k, games: [], w: 0, d: 0, l: 0, acc: 0 };
    r.games.push(g);
    const o = outcome(g);
    if (o) r[o]++;
    r.acc += g.userColor === 'w' ? g.accW : g.accB;
    m.set(k, r);
  }
  return [...m.values()].map((r) => ({ ...r, acc: r.acc / r.games.length })).sort((a, b) => b.games.length - a.games.length);
}

/** The user's own repertoire, built from their analysed games. */
export function Repertoire() {
  const idx = useGameIndex();
  const [side, setSide] = useState<'w' | 'b'>('w');
  const [open, setOpen] = useState<string | null>(null);
  const mine = useMemo(() => idx.filter((g) => g.userColor), [idx]);
  const list = useMemo(() => rows(mine.filter((g) => g.userColor === side)), [mine, side]);
  const [games, setGames] = useState<StoredGame[]>([]);
  useEffect(() => {
    loadAllGames(300).then(setGames);
  }, [idx.length]);
  const rep = repStore.use();
  const gaps = useMemo(() => repGaps(games, side, rep).slice(0, 5), [games, side, rep]);
  const own = Object.keys(rep[side]).length;
  return (
    <div className="page">
      <PageHead title={T('Repertuaari.')} grey={T('Mitä oikeasti pelaat.')} sub={T('Avauksesi omista analysoiduista peleistäsi.')} art="pawns" />
      <div className="row wrap rep-top">
        <div className="seg">
          <button className={side === 'w' ? 'on' : ''} onClick={() => setSide('w')}>{T('Valkeilla')}</button>
          <button className={side === 'b' ? 'on' : ''} onClick={() => setSide('b')}>{T('Mustilla')}</button>
        </div>
        <button className="btn primary" onClick={() => navigate(`repertuaari/rakenna?vari=${side}`)}>{T('Rakenna repertuaari')}</button>
        <button className="btn" onClick={() => navigate('avauspuu')}>{T('Avauspuu')}</button>
        <button className="btn ghost" onClick={() => navigate('tilastot')}>{T('Tilastot')}</button>
      </div>
      {gaps.length > 0 && (
        <Card title={T('Aukot')} actions={<span className="muted small">{T('omista peleistä')}</span>}>
          <div className="gap-list">
            {gaps.map((g) => {
              const n = g.path.length;
              const mv = `${Math.ceil(n / 2)}${n % 2 ? '.' : '...'}${g.san}`;
              return (
                <div key={g.fen} className="gap-row">
                  <p className="small">
                    {T('Vastustajat pelaavat')} <strong>{mv}</strong> {T('sinua vastaan')} {g.pct} {T('% ajasta (')}{g.n} {g.n === 1 ? T('peli') : T('peliä')}{T('), eikä sinulla ole siihen valmista vastausta.')}
                  </p>
                  <button className="btn small" onClick={() => navigate(`repertuaari/rakenna?vari=${side}&polku=${encodeURIComponent(g.path.join(' '))}`)}>{T('Lisää vastaus')}</button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      {!list.length ? (
        <Card title={T('Ei vielä pelejä')}>
          <p className="small">{T('Analysoi pelejäsi, niin näet täällä avauksesi ja niiden tulokset.')}</p>
          <button className="btn primary" onClick={() => navigate('analyysi')}>{T('Analysoi pelejä')}</button>
        </Card>
      ) : (
        <Card>
          <div className="rep-list">
            {list.map((r) => {
              const n = r.w + r.d + r.l;
              const pct = n ? Math.round(((r.w + r.d / 2) / n) * 100) : 0;
              const cid = courseForOpening(r.name);
              const on = open === r.name;
              return (
                <div key={r.name} className={`rep ${on ? 'on' : ''}`}>
                  <button className="rep-row" onClick={() => setOpen(on ? null : r.name)} aria-expanded={on}>
                    <span className="rep-name">
                      <strong>{r.name}</strong>
                      <span className="muted small">
                        {r.games.length} {r.games.length === 1 ? T('peli') : T('peliä')} · +{r.w} ={r.d} −{r.l} {T('· tarkkuus')} {n1(r.acc)}
                      </span>
                    </span>
                    <span className={`rep-pct ${pct >= 55 ? 'good' : pct < 45 ? 'bad' : ''}`}>{pct} %</span>
                  </button>
                  <div className="rep-bar" aria-hidden>
                    <i className="w" style={{ flex: r.w }} />
                    <i className="d" style={{ flex: r.d }} />
                    <i className="l" style={{ flex: r.l }} />
                  </div>
                  {on && (
                    <div className="rep-games">
                      {cid && (
                        <button className="chip on" onClick={() => navigate(`avaukset/${cid}`)}>{T`Kurssi: ${courseById(cid)?.name}`}</button>
                      )}
                      {r.games.map((g) => (
                        <a key={g.id} className="rep-game" href={`#/peli/${g.id}`}>
                          <span>{g.white} – {g.black}</span>
                          <span className="muted small">
                            {g.result} · {g.opening?.split(':')[1]?.trim() || T('pääjatko')}{g.date ? ` · ${shortDate(g.date)}` : ''}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
      <PgnCard side={side} own={own} />
    </div>
  );
}

/** Repertoire in and out as PGN (Lichess studies, ChessBase). */
function PgnCard({ side, own }: { side: 'w' | 'b'; own: number }) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const save = () => {
    const blob = new Blob([repToPgn(side)], { type: 'application/x-chess-pgn' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ratsu-repertuaari-${side === 'w' ? 'valkea' : 'musta'}.pgn`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const load = () => {
    const n = importPgn(text, side);
    setMsg(n ? T`Lisättiin ${n} siirtoa.` : T('Uusia siirtoja ei löytynyt.'));
    if (n) setText('');
  };
  return (
    <Card title={T('PGN')} actions={<span className="muted small">{own} {T('omaa siirtoa')} {side === 'w' ? T('valkeilla') : T('mustilla')}</span>}>
      <p className="small muted">{T('Tuo repertuaari Lichess-studiosta tai ChessBasesta. Muunnelmat mukaan lukien. Siirtosi')} {side === 'w' ? T('valkeilla') : T('mustilla')} {T('lisätään, olemassa olevia ei muuteta.')}</p>
      <textarea className="pgn-in" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={T('1. e4 e5 2. Nf3 (2. Bc4) Nc6 …')} />
      <div className="row wrap">
        <button className="btn" onClick={load} disabled={!text.trim()}>{T('Tuo PGN')}</button>
        <button className="btn ghost" onClick={save} disabled={!own}>{T('Vie PGN')}</button>
        {msg && <span className="small ok-text">{msg}</span>}
      </div>
    </Card>
  );
}
