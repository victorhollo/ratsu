import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, type BoardMove } from '../components/Board';
import { Back, Card, Go, PageHead, Spinner } from '../components/ui';
import { fiOpeningName, loadOpenings, lookupOpening } from '../lib/openings';
import { navigate } from '../lib/router';
import { loadAllGames } from '../lib/storage';
import { userResult } from './Stats';
import { T } from '../lib/i18n';

const START = new Chess().fen();
interface G { id: string; me: 'w' | 'b'; ucis: string[]; r: 'w' | 'd' | 'l' }

/** Opening tree of your own games: what you and your opponents played, move by move, with results. */
export function Tree() {
  const [games, setGames] = useState<G[] | null>(null);
  const [color, setColor] = useState<'w' | 'b'>('w');
  const [path, setPath] = useState<string[]>([]);
  const [, setOk] = useState(false);
  useEffect(() => {
    loadOpenings().then(() => setOk(true));
    loadAllGames(300).then((gs) =>
      setGames(
        gs.flatMap((g) => {
          const me = g.summary.userColor;
          const r = me && userResult(g.summary.result, me);
          if (!me || !r || g.analysis.startFen.split(' ')[0] !== START.split(' ')[0]) return [];
          return [{ id: g.summary.id, me, ucis: g.analysis.plies.map((p) => p.uci), r }];
        }),
      ),
    );
  }, []);

  const pos = useMemo(() => {
    const c = new Chess();
    const sans: string[] = [];
    let last: [string, string] | null = null;
    for (const u of path) {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
      sans.push(m.san);
      last = [m.from, m.to];
    }
    return { fen: c.fen(), sans, last, turn: c.turn() };
  }, [path]);

  const here = useMemo(() => (games ?? []).filter((g) => g.me === color && path.every((u, i) => g.ucis[i] === u)), [games, color, path]);
  const next = useMemo(() => {
    const m = new Map<string, { uci: string; w: number; d: number; l: number }>();
    for (const g of here) {
      const u = g.ucis[path.length];
      if (!u) continue;
      const e = m.get(u) ?? { uci: u, w: 0, d: 0, l: 0 };
      e[g.r]++;
      m.set(u, e);
    }
    const c = new Chess(pos.fen);
    return [...m.values()]
      .map((e) => {
        let san = e.uci;
        try {
          san = new Chess(c.fen()).move({ from: e.uci.slice(0, 2), to: e.uci.slice(2, 4), promotion: e.uci[4] || undefined }).san;
        } catch {
          /* keep uci */
        }
        return { ...e, san, n: e.w + e.d + e.l };
      })
      .sort((a, b) => b.n - a.n);
  }, [here, path.length, pos.fen]);

  if (!games) return <Spinner text={T('Ladataan pelejä…')} />;
  if (!games.length)
    return (
      <div className="page narrow">
        <Back to="repertuaari">{T('Repertuaari')}</Back>
        <PageHead title={T('Avauspuu.')} grey={T('Omat siirtosi.')} />
        <Card title={T('Ei omia pelejä')}>
          <p className="small">{T('Analysoi omia pelejäsi ja lisää käyttäjätunnus asetuksiin.')}</p>
          <Go onClick={() => navigate('analyysi')}>{T('Analysoi pelejä')}</Go>
        </Card>
      </div>
    );
  const name = [...Array(path.length + 1).keys()].reverse().map((k) => {
    const c = new Chess();
    for (const u of path.slice(0, k)) c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    return lookupOpening(c.fen());
  }).find(Boolean);
  const mine = pos.turn === color;
  const onMove = (m: BoardMove) => setPath([...path, m.uci]);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={pos.fen} orientation={color === 'w' ? 'white' : 'black'} interactive="both" onMove={onMove} lastMove={pos.last} />
      </div>
      <div className="side-col">
        <Back to="repertuaari">{T('Repertuaari')}</Back>
        <PageHead title={T('Avauspuu.')} grey={T('Mitä olet pelannut.')} />
        <div>
          <div className="seg">
            <button className={color === 'w' ? 'on' : ''} onClick={() => { setColor('w'); setPath([]); }}>{T('Valkeilla')}</button>
            <button className={color === 'b' ? 'on' : ''} onClick={() => { setColor('b'); setPath([]); }}>{T('Mustilla')}</button>
          </div>
        </div>
        <Card
          title={name ? fiOpeningName(name.name) : T('Alkuasema')}
          actions={
            <div className="row">
              <button className="btn small" disabled={!path.length} onClick={() => setPath(path.slice(0, -1))}>{T('Takaisin')}</button>
              <button className="btn small ghost" disabled={!path.length} onClick={() => setPath([])}>{T('Alkuun')}</button>
            </div>
          }
        >
          <p className="muted small">
            {pos.sans.length ? pos.sans.map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${s}` : s)).join(' ') : T('Valitse siirto listasta tai laudalta.')}
          </p>
          <p className="small">{here.length} {T('peliä tästä asemasta ·')} {mine ? T('sinun siirtosi') : T('vastustajan siirto')}</p>
          {next.length ? (
            <div className="tree-list">
              {next.map((e) => {
                const pct = Math.round(((e.w + e.d / 2) / e.n) * 100);
                return (
                  <button key={e.uci} className="tree-row" onClick={() => setPath([...path, e.uci])}>
                    <strong>{e.san}</strong>
                    <span className="muted small">{e.n}</span>
                    <span className="rep-bar stat-bar">
                      <i className="w" style={{ flex: e.w }} />
                      <i className="d" style={{ flex: e.d }} />
                      <i className="l" style={{ flex: e.l }} />
                    </span>
                    <span className={`rep-pct ${pct >= 55 ? 'good' : pct < 45 ? 'bad' : ''}`}>{pct} %</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="muted small">{T('Ei pelejä tästä eteenpäin.')}</p>
          )}
        </Card>
        {here.length > 0 && here.length <= 8 && path.length > 0 && (
          <Card title={T('Pelit')}>
            <div className="chips">
              {here.map((g, i) => (
                <button key={g.id} className="chip" onClick={() => navigate(`peli/${g.id}?siirto=${path.length}`)}>
                  {T('Peli')} {i + 1} · {g.r === 'w' ? T('voitto') : g.r === 'd' ? T('tasapeli') : T('tappio')}
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
