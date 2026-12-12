import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { formatScore } from '../lib/analysis';
import { formatLine, uciLineToSan } from '../lib/chessutil';
import type { EngineResult } from '../lib/engine';
import { cancelLive, requestLive } from '../lib/live';
import { powerProfile } from '../lib/power';
import { T } from '../lib/i18n';

/** Live Stockfish evaluation of `fen` (null = off). Latest position always wins. */
export function useLiveEval(fen: string | null, depth = 22, multipv = 3): EngineResult | null {
  const [res, setRes] = useState<EngineResult | null>(null);
  useEffect(() => {
    setRes(null);
    if (!fen) return;
    let over = false;
    try {
      over = new Chess(fen).isGameOver();
    } catch {
      over = true;
    }
    if (over) return;
    requestLive(fen, depth, multipv, (r) => setRes(r));
    return () => cancelLive();
  }, [fen, depth, multipv]);
  return res && res.fen === fen ? res : null;
}

export function EngineLines({
  fen, result, onPlay, depthTarget, rows,
}: {
  fen: string;
  result: EngineResult | null;
  onPlay?: (uci: string[]) => void;
  depthTarget?: number;
  /** Keep room for this many lines, so that nothing below moves while the next position is being searched. */
  rows?: number;
}) {
  // the power mode caps live searches; show what this one will actually reach
  const pw = powerProfile();
  if (depthTarget) depthTarget = Math.min(depthTarget, pw.depth);
  if (rows) rows = Math.min(rows, pw.multipv);
  let over: string | null = null;
  try {
    const c = new Chess(fen);
    if (c.isCheckmate()) over = 'Matti.';
    else if (c.isStalemate()) over = 'Patti – tasapeli.';
    else if (c.isDraw()) over = 'Tasapeli.';
  } catch {
    over = T('Virheellinen asema.');
  }
  const style = rows ? { minHeight: `calc(1.5em + 4px + ${rows * 45}px)` } : undefined;
  if (over) return <div className="elines muted" style={style}>{over}</div>;
  if (!result || !result.lines.length) return <div className="elines muted" style={style}><span><span className="spinner" /> {T('Moottori laskee…')}</span></div>;
  return (
    <div className="elines" style={style}>
      <div className="elines-h">
        {T('Stockfish 19 · syvyys')} {result.depth}
        {depthTarget ? `/${depthTarget}` : ''}
      </div>
      {result.lines.map((l, i) => {
        const san = uciLineToSan(fen, l.pv, 12);
        return (
          <button key={i} className="eline" onClick={() => onPlay?.(l.pv)} title={T('Pelaa tämä jatko laudalla')}>
            <span className={`escore ${(l.score.mate ?? l.score.cp ?? 0) >= 0 ? 'pos' : 'neg'}`}>{formatScore(l.score)}</span>
            <span className="epv">{formatLine(fen, san)}</span>
          </button>
        );
      })}
    </div>
  );
}
