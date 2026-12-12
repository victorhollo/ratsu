import { useState } from 'react';
import { ARROW_RGBA } from '../lib/explain';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { materialText } from '../components/Material';
import { EngineLines, useLiveEval } from '../components/EngineLines';
import { MoveList } from '../components/MoveList';
import { Icon } from '../components/Icon';
import { Card, NavButtons, useArrowKeys, useStill } from '../components/ui';
import { navigate } from '../lib/router';
import { useStepSound } from '../lib/sound';
import { copyText, download } from '../lib/share';
import { T } from '../lib/i18n';

const START = new Chess().fen();

export function FreeBoard({ initialFen }: { initialFen?: string }) {
  const start = (() => {
    try {
      return new Chess(initialFen || START).fen();
    } catch {
      return START;
    }
  })();
  const [startFen, setStartFen] = useState(start);
  const [moves, setMoves] = useState<BoardMove[]>([]);
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  const [fenInput, setFenInput] = useState('');
  const [multipv, setMultipv] = useState(3);
  const fen = idx > 0 ? moves[idx - 1].fenAfter : startFen;
  const live = useLiveEval(fen, 24, multipv);
  useStepSound(fen, idx, moves[idx - 1]?.san);

  useArrowKeys(() => setIdx(Math.max(0, idx - 1)), () => setIdx(Math.min(moves.length, idx + 1)), () => setIdx(0), () => setIdx(moves.length));

  const onMove = (m: BoardMove) => {
    if (moves[idx]?.uci === m.uci) return setIdx(idx + 1);
    setMoves([...moves.slice(0, idx), m]);
    setIdx(idx + 1);
  };
  const playLine = (uci: string[]) => {
    const c = new Chess(fen);
    const extra: BoardMove[] = [];
    for (const u of uci) {
      try {
        const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
        extra.push({ from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci: u, fenAfter: c.fen() });
      } catch {
        break;
      }
    }
    setMoves([...moves.slice(0, idx), ...extra]);
    setIdx(idx + 1);
  };
  const [done, setDone] = useState('');
  const pgn = () => {
    const c = new Chess(startFen);
    if (startFen !== START) {
      c.setHeader('SetUp', '1');
      c.setHeader('FEN', startFen);
    }
    for (const m of moves) c.move({ from: m.from, to: m.to, promotion: m.promotion });
    return c.pgn();
  };
  const copyPgn = async () => {
    setDone((await copyText(pgn())) ? T('PGN kopioitu') : T('Kopiointi ei onnistunut'));
    window.setTimeout(() => setDone(''), 1800);
  };
  /** A pasted PGN loads the whole game; anything else is read as FEN. */
  const loadPgn = (text: string) => {
    const c = new Chess();
    try {
      c.loadPgn(text);
    } catch {
      return false;
    }
    const hist = c.history({ verbose: true });
    if (!hist.length) return false;
    const first = hist[0].before;
    const r = new Chess(first);
    const list: BoardMove[] = hist.map((m) => {
      r.move(m.san);
      return { from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci: m.from + m.to + (m.promotion ?? ''), fenAfter: r.fen() };
    });
    setStartFen(new Chess(first).fen());
    setMoves(list);
    setIdx(list.length);
    setFenInput('');
    return true;
  };
  const loadFen = () => {
    if (/\d+\.\s*\S/.test(fenInput) && loadPgn(fenInput.trim())) return;
    try {
      const f = new Chess(fenInput.trim()).fen();
      setStartFen(f);
      setMoves([]);
      setIdx(0);
      setFenInput('');
    } catch {
      alert(T('Virheellinen FEN tai PGN.'));
    }
  };
  const last = idx > 0 ? moves[idx - 1] : null;
  const turnText = fen.split(' ')[1] === 'w' ? T('Valkea siirtää') : T('Musta siirtää');
  const { side, onWheel } = useStill();

  return (
    <div className="analysis-layout still compact pinned">
      <div className="board-col" onWheel={onWheel}>
        <div className="pin">
        <div className="pstrip phone-only">
          <a className="strip-back" href="#/analyysi" aria-label={T('Takaisin peleihin')}>
            <Icon name="back" />
          </a>
          <strong>{materialText(fen)}</strong>
          <span className="acc">{turnText}</span>
        </div>
        <div className="board-row">
          <EvalBar score={live?.lines[0]?.score} orientation={flip ? 'black' : 'white'} />
          <Board fen={fen} orientation={flip ? 'black' : 'white'} interactive="both" onMove={onMove} lastMove={last ? [last.from, last.to] : null} arrows={uciArrow(live?.bestmove ?? undefined, ARROW_RGBA.blue)} />
        </div>
        <NavButtons onFirst={() => setIdx(0)} onPrev={() => setIdx(Math.max(0, idx - 1))} onNext={() => setIdx(Math.min(moves.length, idx + 1))} onLast={() => setIdx(moves.length)}>
          <button onClick={() => setFlip(!flip)} aria-label={T('Käännä lauta')}><Icon name="flip" /></button>
        </NavButtons>
        </div>
      </div>
      <div className="side-col" ref={side}>
        <Card className="fb-engine" title={T('Analyysilauta')} actions={<span className="muted small">{turnText}</span>}>
          <EngineLines fen={fen} result={live} onPlay={playLine} depthTarget={24} rows={multipv} />
          <div className="row wrap">
            <span className="muted small">{T('Linjoja:')}</span>
            <div className="seg">
              {[1, 2, 3, 5].map((k) => (
                <button key={k} className={multipv === k ? 'on' : ''} onClick={() => setMultipv(k)}>{k}</button>
              ))}
            </div>
          </div>
        </Card>
        {moves.length > 0 && (
          <Card>
            <MoveList moves={moves} ply={idx} onSelect={setIdx} startColor={startFen.split(' ')[1] as 'w' | 'b'} startNumber={+startFen.split(' ')[5] || 1} />
          </Card>
        )}
        <Card title={T('Asema')}>
          <div className="col">
          <div className="row">
            <input value={fenInput} onChange={(e) => setFenInput(e.target.value)} placeholder={T('Liitä FEN tai PGN')} className="grow" />
            <button className="btn" onClick={loadFen} disabled={!fenInput.trim()}>{T('Lataa')}</button>
          </div>
          <div className="row wrap">
            <button className="btn small" onClick={() => { setStartFen(START); setMoves([]); setIdx(0); }}>{T('Alkuasema')}</button>
            <button className="btn small" onClick={() => navigator.clipboard?.writeText(fen)}>{T('Kopioi FEN')}</button>
            <button className="btn small" onClick={copyPgn} disabled={!moves.length}>{T('Kopioi PGN')}</button>
            <button className="btn small" onClick={() => download('ratsu-lauta.pgn', pgn(), 'application/x-chess-pgn')} disabled={!moves.length}>{T('Lataa PGN')}</button>
            {done && <span className="muted small" role="status">{done}</span>}
            <button className="btn small" onClick={() => navigate(`pelaa?fen=${encodeURIComponent(fen)}`)}>{T('Pelaa tästä botteja vastaan')}</button>
          </div>
          </div>
          <p className="muted small mono fen">{fen}</p>
        </Card>
      </div>
    </div>
  );
}
