// Latest-wins scheduler on top of the shared live engine: rapid position
// changes never pile up a queue of searches.
import { liveEngine, type EngineResult } from './engine';
import { Chess } from 'chess.js';
import { winPct } from './analysis';

interface Req {
  fen: string;
  depth: number;
  multipv: number;
  cb: (r: EngineResult, final: boolean) => void;
  /** Called instead of the final cb when a newer request replaced this one. */
  drop?: (partial: EngineResult | null) => void;
}

/** A live search gives up after this: a phone would otherwise grind on (and heat up) for minutes. */
const LIVE_MS = 20_000;

let running = false;
let wanted: Req | null = null;

export function requestLive(fen: string, depth: number, multipv: number, cb: Req['cb'], drop?: Req['drop']) {
  wanted?.drop?.(null);
  wanted = { fen, depth, multipv, cb, drop };
  if (running) liveEngine().stop();
  else void loop();
}

export function cancelLive() {
  wanted?.drop?.(null);
  wanted = null;
  if (running) liveEngine().stop();
}

async function loop() {
  running = true;
  const eng = liveEngine();
  while (wanted) {
    const w = wanted;
    wanted = null;
    try {
      const r = await eng.analyze(w.fen, {
        depth: w.depth,
        movetime: LIVE_MS,
        multipv: w.multipv,
        onInfo: (x) => {
          if (!wanted) w.cb(x, false);
        },
      });
      if (!wanted) w.cb(r, true);
      else w.drop?.(r);
    } catch {
      w.drop?.(null); // the engine crashed twice; the next request starts a fresh one
    }
  }
  running = false;
}

/**
 * One-shot evaluation (e.g. to check a training answer). Goes through the same queue.
 * Never hangs: if another request takes over, resolves with the partial result (or null if it never started).
 */
export function evalOnce(fen: string, depth = 14, multipv = 1): Promise<EngineResult | null> {
  return new Promise((resolve) => {
    requestLive(
      fen,
      depth,
      multipv,
      (r, final) => {
        if (final) resolve(r.lines.length ? r : null);
      },
      (r) => resolve(r && r.bestmove ? r : null),
    );
  });
}

/** What the opponent would play if `me` passed in `fen` (null move), when it gains at least `minGain` win %. */
export async function findThreat(fen: string, me: 'w' | 'b', minGain = 12): Promise<{ uci: string; san: string } | null> {
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-';
  const nullFen = parts.join(' ');
  let c: Chess;
  try {
    c = new Chess(nullFen);
  } catch {
    return null;
  }
  if (c.isGameOver()) return null;
  const now = await evalOnce(fen, 10);
  if (!now) return null;
  const pass = await evalOnce(nullFen, 10);
  if (!pass?.bestmove) return null;
  const opp = me === 'w' ? 'b' : 'w';
  const gain = winPct(pass.lines[0].score, opp) - (100 - winPct(now.lines[0].score, me));
  if (gain < minGain) return null;
  const u = pass.bestmove;
  try {
    const mv = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    return { uci: u, san: mv.san };
  } catch {
    return null;
  }
}
