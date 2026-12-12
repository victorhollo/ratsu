import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { Back, Card } from '../components/ui';
import { formatScore } from '../lib/analysis';
import { ARROW_RGBA } from '../lib/explain';
import { evalOnce } from '../lib/live';
import { fiOpeningName, loadOpenings, lookupOpening } from '../lib/openings';
import { navigate } from '../lib/router';
import { playMoveSound, playSan } from '../lib/sound';
import { loadAllGames, type StoredGame } from '../lib/storage';
import { removeRepMove, repMoveAt, repStore, seenReplies, setRepMove, type Side } from '../lib/repertoire';
import { T } from '../lib/i18n';

const START = new Chess().fen();

function play(path: string[]) {
  const c = new Chess();
  let last: [string, string] | null = null;
  for (const s of path) {
    const m = c.move(s);
    last = [m.from, m.to];
  }
  return { fen: c.fen(), last, turn: c.turn() as Side };
}

const numbered = (path: string[]) => path.map((s, i) => (i % 2 ? s : `${i / 2 + 1}.${s}`)).join(' ');

/** Build your repertoire move by move: your move in each position, answers to what opponents play. */
export function RepBuilder({ query }: { query: URLSearchParams }) {
  const [side, setSide] = useState<Side>(query.get('vari') === 'b' ? 'b' : 'w');
  const [path, setPath] = useState<string[]>(() => {
    const p = (query.get('polku') ?? '').split(' ').filter(Boolean);
    try {
      play(p);
      return p;
    } catch {
      return [];
    }
  });
  const [drill, setDrill] = useState(false);
  const [games, setGames] = useState<StoredGame[]>([]);
  const [dbOk, setOk] = useState(false);
  useEffect(() => {
    loadAllGames(300).then(setGames);
    loadOpenings().then(() => setOk(true));
  }, []);
  const rep = repStore.use();
  const pos = useMemo(() => play(path), [path]);
  const mine = pos.turn === side;
  const ans = repMoveAt(side, pos.fen, rep);
  const own = rep[side];

  // engine candidates for the position (local engine, no AI)
  const [eng, setEng] = useState<{ fen: string; rows: { san: string; uci: string; s: string }[] } | null>(null);
  useEffect(() => {
    if (drill) return;
    let live = true;
    evalOnce(pos.fen, 14, 3).then((r) => {
      if (!live || !r) return;
      const rows = r.lines.flatMap((l) => {
        try {
          const m = new Chess(pos.fen).move({ from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), promotion: l.pv[0][4] || undefined });
          return [{ san: m.san, uci: l.pv[0], s: formatScore(l.score) }];
        } catch {
          return [];
        }
      });
      setEng({ fen: pos.fen, rows });
    });
    return () => {
      live = false;
    };
  }, [pos.fen, drill]);
  const engine = eng?.fen === pos.fen ? eng.rows : null;

  const go = (san: string) => {
    playSan(san);
    setPath([...path, san]);
  };
  const choose = (san: string) => {
    const m = new Chess(pos.fen).move(san);
    setRepMove(side, pos.fen, m.san, m.from + m.to + (m.promotion ?? ''), path);
    go(m.san);
  };
  const onMove = (m: BoardMove) => (mine ? choose(m.san) : go(m.san));

  const name = useMemo(() => {
    for (let k = path.length; k >= 0; k--) {
      const o = lookupOpening(play(path.slice(0, k)).fen);
      if (o) return fiOpeningName(o.name);
    }
    return undefined;
  }, [path, dbOk]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchSide = (s: Side) => {
    setSide(s);
    setPath([]);
    setDrill(false);
  };

  if (drill) return <Drill side={side} games={games} onExit={() => setDrill(false)} />;

  const seen = seenReplies(games, side, pos.fen);
  const replies = mine
    ? []
    : [...new Set([...seen.map((x) => x.san), ...(engine ?? []).map((x) => x.san)])].map((san) => {
        const after = new Chess(pos.fen);
        after.move(san);
        return { san, n: seen.find((x) => x.san === san)?.n ?? 0, eng: engine?.find((x) => x.san === san)?.s, ready: !!repMoveAt(side, after.fen(), rep) };
      });
  const total = seen.reduce((n, x) => n + x.n, 0);
  const count = Object.keys(own).length;

  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={pos.fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive="both"
          onMove={onMove}
          lastMove={pos.last}
          arrows={mine && ans ? uciArrow(ans.uci, ARROW_RGBA.green) : []}
        />
      </div>
      <div className="side-col">
        <Back to="repertuaari">{T('Repertuaari')}</Back>
        <div className="row wrap">
          <div className="seg">
            <button className={side === 'w' ? 'on' : ''} onClick={() => switchSide('w')}>{T('Valkeilla')}</button>
            <button className={side === 'b' ? 'on' : ''} onClick={() => switchSide('b')}>{T('Mustilla')}</button>
          </div>
          <button className="btn" onClick={() => setDrill(true)} disabled={!repMoveAt(side, START, rep) && side === 'w'}>{T('Harjoittele')}</button>
        </div>
        <Card
          title={name ?? (path.length ? T('Oma asema') : T('Alkuasema'))}
          actions={
            <div className="row">
              <button className="btn small" disabled={!path.length} onClick={() => setPath(path.slice(0, -1))}>{T('Takaisin')}</button>
              <button className="btn small ghost" disabled={!path.length} onClick={() => setPath([])}>{T('Alkuun')}</button>
            </div>
          }
        >
          <p className="muted small">{path.length ? numbered(path) : T`${count} omaa siirtoa ${side === 'w' ? T('valkeilla') : T('mustilla')}.`}</p>
          {mine ? (
            <>
              {ans ? (
                <div className="row wrap rb-ans">
                  <span>
                    {T('Siirtosi:')} <strong>{ans.san}</strong> <span className="muted small">{ans.from === 'own' ? '' : T`· kurssi ${ans.from}`}</span>
                  </span>
                  <button className="btn small primary" onClick={() => go(ans.san)}>{T('Jatka')}</button>
                  {ans.from === 'own' && <button className="btn small ghost" onClick={() => removeRepMove(side, pos.fen)}>{T('Poista')}</button>}
                </div>
              ) : (
                <p className="small">{T('Sinun vuorosi. Siirto laudalla tallentuu repertuaariisi.')}</p>
              )}
              <h3 className="rb-h">{T('Ehdotukset')}</h3>
              <div className="tree-list">
                {!engine && <p className="muted small">{T('Moottori laskee…')}</p>}
                {(engine ?? []).map((e) => (
                  <button key={e.uci} className="tree-row rb-row" onClick={() => choose(e.san)}>
                    <strong>{e.san}</strong>
                    <span className="muted small">{e.s}</span>
                    <span className="small">{seenMine(games, side, pos.fen, e.san)}</span>
                    <span className="small rb-pick">{ans?.san === e.san ? '✓' : T('Valitse')}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="small">{T('Vastustajan vuoro. Valitse siirto, johon haluat vastauksen.')}</p>
              <div className="tree-list">
                {!replies.length && <p className="muted small">{T('Moottori laskee…')}</p>}
                {replies.map((r) => (
                  <button key={r.san} className="tree-row rb-row" onClick={() => go(r.san)}>
                    <strong>{r.san}</strong>
                    <span className="muted small">{r.eng ?? ''}</span>
                    <span className="small">{r.n ? T`${Math.round((r.n / total) * 100)} % peleistäsi` : ''}</span>
                    <span className={`small ${r.ready ? 'ok-text' : 'error-text'}`}>{r.ready ? T('Valmis') : T('Aukko')}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function seenMine(games: StoredGame[], side: Side, fen: string, san: string) {
  let n = 0;
  const k = fen.split(' ').slice(0, 4).join(' ');
  for (const g of games) {
    if (g.summary.userColor !== side) continue;
    const p = g.analysis.plies.slice(0, 30).find((x) => x.fenBefore.split(' ').slice(0, 4).join(' ') === k);
    if (p?.san === san) n++;
  }
  return n ? `pelannut ${n}×` : '';
}

/** Repertoire practice: the opponent picks replies you have answers to, the common ones more often. */
function Drill({ side, games, onExit }: { side: Side; games: StoredGame[]; onExit: () => void }) {
  const rep = repStore.use();
  const [path, setPath] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [score, setScore] = useState({ ok: 0, n: 0 });
  const [flash, setFlash] = useState<BoardMove | null>(null);
  const pos = useMemo(() => play(path), [path]);
  const mine = pos.turn === side;
  const ans = mine ? repMoveAt(side, pos.fen, rep) : undefined;
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  // opponent: a legal reply that leads to a position you have a move for, weighted by your games
  const replies = useMemo(() => {
    if (mine) return [];
    const seen = seenReplies(games, side, pos.fen);
    return new Chess(pos.fen)
      .moves()
      .filter((san) => {
        const c = new Chess(pos.fen);
        c.move(san);
        return !!repMoveAt(side, c.fen(), rep);
      })
      .map((san) => ({ san, w: 1 + 3 * (seen.find((x) => x.san === san)?.n ?? 0) }));
  }, [pos.fen, mine]); // eslint-disable-line react-hooks/exhaustive-deps
  const over = mine ? !ans : !replies.length;

  useEffect(() => {
    if (mine || over) return;
    timer.current = window.setTimeout(() => {
      let r = Math.random() * replies.reduce((n, x) => n + x.w, 0);
      const pick = replies.find((x) => (r -= x.w) < 0) ?? replies[0];
      playSan(pick.san);
      setPath((p) => [...p, pick.san]);
    }, path.length ? 450 : 600);
  }, [pos.fen, mine, over]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (m: BoardMove) => {
    if (!ans) return;
    if (m.uci === ans.uci || m.san === ans.san) {
      playSan(m.san);
      setScore((s) => ({ ok: s.ok + (misses ? 0 : 1), n: s.n + 1 }));
      setMisses(0);
      setPath([...path, m.san]);
      return;
    }
    playMoveSound('error');
    setMisses(misses + 1);
    setFlash(m);
    timer.current = window.setTimeout(() => setFlash(null), 550);
  };
  const again = () => {
    setPath([]);
    setMisses(0);
  };

  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={flash?.fenAfter ?? pos.fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive={mine && !over && !flash ? side : false}
          onMove={onMove}
          lastMove={flash ? [flash.from, flash.to] : pos.last}
          highlights={flash ? { [flash.to]: { backgroundColor: 'rgba(214,58,46,0.6)' } } : undefined}
          arrows={misses && ans && !flash ? uciArrow(ans.uci, ARROW_RGBA.green) : []}
        />
      </div>
      <div className="side-col">
        <button className="btn ghost small" onClick={onExit} style={{ alignSelf: 'flex-start' }}>{T('Takaisin rakentajaan')}</button>
        <Card title={T('Harjoittele repertuaaria')} actions={<span className="muted small">{T`${score.ok}/${score.n} oikein`}</span>}>
          <p className="muted small">{path.length ? numbered(path) : T('Alkuasema')}</p>
          {over ? (
            <>
              <p className="ok-text">{path.length ? T('Linja loppui. Hyvin pelattu!') : T('Repertuaarissa ei vielä ole siirtoja tälle värille.')}</p>
              <div className="row wrap">
                <button className="btn primary" onClick={again} disabled={!path.length}>{T('Uusi kierros')}</button>
                <button className="btn" onClick={() => navigate(`repertuaari/rakenna?vari=${side}&polku=${encodeURIComponent(path.join(' '))}`)} disabled={!path.length}>{T('Jatka tästä rakentajassa')}</button>
              </div>
            </>
          ) : (
            <p>{mine ? (misses ? <span className="error-text">{T('Ei tämä – nuoli näyttää siirtosi.')}</span> : T('Pelaa oma siirtosi.')) : <span className="muted">{T('Vastustaja siirtää…')}</span>}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
