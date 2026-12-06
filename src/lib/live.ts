// Latest-wins scheduler on top of the shared live engine: rapid position
// changes never pile up a queue of searches.
import { liveEngine, type EngineResult } from './engine';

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
