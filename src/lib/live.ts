// Latest-wins scheduler on top of the shared live engine: rapid position
// changes never pile up a queue of searches.
import { liveEngine, type EngineResult } from './engine';

interface Req {
  fen: string;
  depth: number;
  multipv: number;
  cb: (r: EngineResult, final: boolean) => void;
}

let running = false;
let wanted: Req | null = null;

export function requestLive(fen: string, depth: number, multipv: number, cb: Req['cb']) {
  wanted = { fen, depth, multipv, cb };
  if (running) liveEngine().stop();
  else void loop();
}

export function cancelLive() {
  wanted = null;
  if (running) liveEngine().stop();
}

async function loop() {
  running = true;
  const eng = liveEngine();
  while (wanted) {
    const w = wanted;
    wanted = null;
    const r = await eng.analyze(w.fen, {
      depth: w.depth,
      multipv: w.multipv,
      onInfo: (x) => {
        if (!wanted) w.cb(x, false);
      },
    });
    if (!wanted) w.cb(r, true);
  }
  running = false;
}

/** One-shot evaluation (e.g. to check a training answer). Goes through the same queue. */
export function evalOnce(fen: string, depth = 14, multipv = 1): Promise<EngineResult> {
  return new Promise((resolve) => {
    requestLive(fen, depth, multipv, (r, final) => {
      if (final) resolve(r);
    });
  });
}
