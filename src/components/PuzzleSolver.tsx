import { useEffect, useMemo, useRef, useState } from 'react';
import { buzz } from '../lib/haptic';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from './Board';
import type { Puzzle } from '../lib/puzzles';
import { playMoveSound, playSan } from '../lib/sound';
import { T } from '../lib/i18n';

export type PuzzleState = 'playing' | 'solved' | 'failed';

function applyUci(fen: string, u: string): { fen: string; from: string; to: string; san: string } {
  const c = new Chess(fen);
  const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
  return { fen: c.fen(), from: m.from, to: m.to, san: m.san };
}

/**
 * Lichess-format puzzle: moves[0] is the opponent's move, the solver plays every other move after it.
 * `strict` (Puzzle Rush): the first wrong move ends the puzzle.
 */
export function PuzzleSolver({
  puzzle, onResult, strict = false, showRating = true, footer, blind = false, locked = false, skipIntro = false,
}: {
  puzzle: Puzzle;
  onResult?: (ok: boolean) => void;
  strict?: boolean;
  showRating?: boolean;
  footer?: (state: PuzzleState, reveal: () => void) => React.ReactNode;
  /** pieces hidden (blindfold); the moves are listed as text */
  blind?: boolean;
  /** no moves yet (the page asks something first) */
  locked?: boolean;
  /** start right after the opponent's first move */
  skipIntro?: boolean;
}) {
  const fens = useMemo(() => {
    const out = [puzzle.fen];
    let f = puzzle.fen;
    for (const u of puzzle.moves) {
      try {
        f = applyUci(f, u).fen;
      } catch {
        break;
      }
      out.push(f);
    }
    return out;
  }, [puzzle]);
  const solver = puzzle.fen.split(' ')[1] === 'w' ? 'b' : 'w';
  const [k, setK] = useState(skipIntro ? 1 : 0); // number of puzzle moves applied
  const [state, setState] = useState<PuzzleState>('playing');
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(0);
  const [flash, setFlash] = useState<{ fen: string; from: string; to: string } | null>(null);
  const [good, setGood] = useState<{ sq: string; n: number } | null>(null);
  // an alternative mating move ends the puzzle on the user's own move, not the stored one
  const [alt, setAlt] = useState<{ fen: string; from: string; to: string } | null>(null);
  const reported = useRef(false);
  const timers = useRef<number[]>([]);
  const later = (f: () => void, ms: number) => timers.current.push(window.setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const report = (ok: boolean) => {
    if (reported.current) return;
    reported.current = true;
    onResult?.(ok);
  };

  // play the opponent's first move
  useEffect(() => {
    if (skipIntro) return;
    later(() => {
      playSan(applyUci(fens[0], puzzle.moves[0]).san);
      setK(1);
    }, 600);
  }, []);

  const n = puzzle.moves.length;
  const sans = useMemo(() => puzzle.moves.map((u, i) => applyUci(fens[i], u).san), [puzzle, fens]);
  const fen = flash?.fen ?? (alt && k >= n ? alt.fen : fens[k]);
  const lastUci = k > 0 ? puzzle.moves[k - 1] : null;
  const myTurn = state === 'playing' && !locked && k >= 1 && k < n && k % 2 === 1 && !flash;

  const onMove = (m: BoardMove) => {
    const exp = puzzle.moves[k];
    let ok = m.uci === exp;
    if (!ok && k === n - 1) ok = new Chess(m.fenAfter).isCheckmate(); // alternative mate is fine
    if (ok) {
      const nk = k + 1;
      buzz('ok');
      setGood({ sq: m.to, n: (good?.n ?? 0) + 1 });
      later(() => setGood(null), 450);
      if (m.uci !== exp) setAlt({ fen: m.fenAfter, from: m.from, to: m.to });
      setK(nk);
      setHint(0);
      if (nk >= n) {
        setState('solved');
        playMoveSound('success');
        report(!failed);
      } else {
        later(() => {
          playSan(applyUci(fens[nk], puzzle.moves[nk]).san);
          setK(nk + 1);
        }, 380);
      }
      return;
    }
    playMoveSound('error');
    setFlash({ fen: m.fenAfter, from: m.from, to: m.to });
    later(() => setFlash(null), 550);
    if (!failed) {
      setFailed(true);
      report(false);
    }
    if (strict) setState('failed');
  };

  const reveal = () => {
    if (!failed) {
      setFailed(true);
      report(false);
    }
    setState('failed');
    let kk = k;
    const step = () => {
      if (kk >= n) return;
      playSan(applyUci(fens[kk], puzzle.moves[kk]).san);
      kk++;
      setK(kk);
      later(step, 650);
    };
    step();
  };

  const last = flash ? ([flash.from, flash.to] as [string, string]) : alt && k >= n ? ([alt.from, alt.to] as [string, string]) : lastUci ? ([lastUci.slice(0, 2), lastUci.slice(2, 4)] as [string, string]) : null;
  const hl: Record<string, React.CSSProperties> = {};
  if (flash) hl[flash.to] = { backgroundColor: 'rgba(214,58,46,0.6)' };
  if (good) hl[good.sq] = { backgroundColor: 'rgba(64,160,90,0.55)' };
  if (hint === 1 && myTurn) hl[puzzle.moves[k].slice(0, 2)] = { backgroundColor: 'rgba(233,80,31,0.55)' };

  let status: React.ReactNode;
  if (state === 'solved') status = <span className="ok-text">{failed ? T('Ratkaistu (virheen jälkeen).') : T('Oikein! Tehtävä ratkaistu.')}</span>;
  else if (state === 'failed') status = <span className="error-text">{strict ? T('Väärin.') : T('Ratkaisu näytetty.')}</span>;
  else if (flash) status = <span className="error-text">{T('Ei aivan – yritä uudelleen.')}</span>;
  else if (k === 0) status = <span className="muted">{T('Vastustaja siirtää…')}</span>;
  else if (locked && !blind) status = <span className="muted">{T('Vastaa ensin kysymykseen.')}</span>;
  else if (locked) status = <span className="muted">{T('Muista asema.')}</span>;
  else if (myTurn) status = <span>{T('Sinun vuorosi: löydä paras siirto')} {solver === 'w' ? T('valkeilla') : T('mustilla')}.</span>;
  else status = <span className="muted">…</span>;

  return (
    <div className={`puzzle ${flash ? 'nudge' : ''}`}>
      <Board
        fen={fen}
        orientation={solver === 'w' ? 'white' : 'black'}
        interactive={myTurn ? solver : false}
        onMove={onMove}
        lastMove={last}
        highlights={hl}
        arrows={hint >= 2 && myTurn ? uciArrow(puzzle.moves[k]) : []}
        blind={blind && state === 'playing'}
      />
      {blind && k > 1 && (
        <p className="blind-line small">
          {sans.slice(1, k).map((x, i) => <span key={i} className={i % 2 ? 'opp' : 'me'}>{x}</span>)}
        </p>
      )}
      <div className="puzzle-bar">
        <span className={`pdot ${solver}`} />
        <div className="grow">{status}</div>
        {showRating && <span className="muted small">{T`Vaikeus ${puzzle.rating}`}</span>}
      </div>
      {state === 'playing' && !strict && (
        <div className="row wrap">
          <button className="btn small" disabled={!myTurn} onClick={() => {
            if (hint === 1 && !failed) {
              setFailed(true);
              report(false);
            }
            setHint(Math.min(2, hint + 1));
          }}>
            {hint === 0 ? T('Vihje') : T('Näytä siirto')}
          </button>
          <button className="btn small ghost" disabled={k === 0} onClick={reveal}>{T('Näytä ratkaisu')}</button>
        </div>
      )}
      {footer?.(state, reveal)}
    </div>
  );
}
