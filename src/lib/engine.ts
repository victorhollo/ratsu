// Stockfish (WASM, lite single-threaded) wrapper running in a Web Worker.
// Scores are always normalised to WHITE's point of view.
import { powerProfile } from './power';

export type Score = { cp: number; mate?: undefined } | { mate: number; cp?: undefined };

export interface EngineLine {
  score: Score;
  pv: string[]; // UCI moves
  depth: number;
}

export interface EngineResult {
  fen: string;
  depth: number;
  lines: EngineLine[]; // sorted, best first
  bestmove: string | null;
}

export interface AnalyzeOptions {
  depth?: number;
  movetime?: number;
  multipv?: number;
  onInfo?: (r: EngineResult) => void;
  /** Extra UCI setoptions for this search, e.g. { 'Skill Level': 5 } */
  options?: Record<string, string | number | boolean>;
}

const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`;

/** The worker crashed or went silent (phones do this when memory runs low). */
export class EngineDied extends Error {}

const BOOT_MS = 60_000; // first load downloads the engine
const STOP_MS = 5_000; // a stopped or timed search must answer within this

export class Engine {
  private worker: Worker | null = null;
  private listeners = new Set<(line: string) => void>();
  private waiting = new Set<(e: Error) => void>();
  private ready: Promise<void> = Promise.resolve();
  private chain: Promise<unknown> = Promise.resolve();
  private current: { stop: () => void } | null = null;
  private appliedOptions: Record<string, string> = {};
  private closed = false;

  constructor() {
    this.boot();
  }

  private boot() {
    const w = new Worker(ENGINE_URL);
    this.worker = w;
    this.appliedOptions = {};
    w.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);
      for (const l of [...this.listeners]) l(line);
    };
    w.onerror = () => {
      if (this.worker === w) this.die();
    };
    this.ready = (async () => {
      await this.cmdWait('uci', (l) => l === 'uciok', BOOT_MS);
      this.send(`setoption name Hash value ${powerProfile().hash}`);
      await this.cmdWait('isready', (l) => l === 'readyok', BOOT_MS);
    })();
    this.ready.catch(() => undefined);
  }

  /** Drop a broken worker; everything waiting for it fails, the next search starts a fresh one. */
  private die() {
    this.worker?.terminate();
    this.worker = null;
    this.current = null;
    this.listeners.clear();
    const w = [...this.waiting];
    this.waiting.clear();
    w.forEach((f) => f(new EngineDied('engine')));
  }

  private send(cmd: string) {
    this.worker?.postMessage(cmd);
  }

  private cmdWait(cmd: string, done: (l: string) => boolean, ms = 8_000): Promise<string> {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => this.die(), ms);
      const fail = (e: Error) => {
        clearTimeout(t);
        reject(e);
      };
      const fn = (l: string) => {
        if (done(l)) {
          clearTimeout(t);
          this.listeners.delete(fn);
          this.waiting.delete(fail);
          resolve(l);
        }
      };
      this.listeners.add(fn);
      this.waiting.add(fail);
      this.send(cmd);
    });
  }

  private setOption(name: string, value: string | number | boolean) {
    const v = String(value);
    if (this.appliedOptions[name] === v) return;
    this.appliedOptions[name] = v;
    this.send(`setoption name ${name} value ${v}`);
  }

  /** Stops the running search (its promise resolves with what it has), also while the engine is still loading. */
  stop() {
    this.current?.stop();
  }

  newGame() {
    const p = this.chain.then(async () => {
      if (!this.worker) this.boot();
      await this.ready;
      this.send('ucinewgame');
      await this.cmdWait('isready', (l) => l === 'readyok');
    });
    this.chain = p.catch(() => undefined);
    return this.chain;
  }

  analyze(fen: string, opts: AnalyzeOptions = {}): Promise<EngineResult> {
    // a crashed worker gets one fresh try
    const run = () =>
      this.search(fen, opts).catch((e) => {
        if (this.closed || !(e instanceof EngineDied)) throw e;
        return this.search(fen, opts);
      });
    const p = this.chain.then(run, run);
    this.chain = p.catch(() => undefined);
    return p;
  }

  private async search(fen: string, opts: AnalyzeOptions): Promise<EngineResult> {
    if (this.closed) throw new EngineDied('closed');
    if (!this.worker) this.boot();
    let early = false; // stopped before the search began
    this.current = { stop: () => void (early = true) };
    await this.ready;
    const multipv = opts.multipv ?? 1;
    const white = fen.split(' ')[1] === 'w';
    const defaults: Record<string, string | number | boolean> = {
      MultiPV: multipv,
      'Skill Level': 20,
      UCI_LimitStrength: false,
    };
    for (const [k, v] of Object.entries({ ...defaults, ...(opts.options ?? {}) })) this.setOption(k, v);
    await this.cmdWait('isready', (l) => l === 'readyok');
    if (early) {
      this.current = null;
      return { fen, depth: 0, lines: [], bestmove: null };
    }

    const lines: EngineLine[] = [];
    let depth = 0;
    let lastEmit = 0;
    let emitted = 0;
    const result = (): EngineResult => ({
      fen,
      depth,
      lines: lines.filter(Boolean).slice(0, multipv),
      bestmove: lines[0]?.pv[0] ?? null,
    });

    return new Promise<EngineResult>((resolve, reject) => {
      let stopped = false;
      let guard = 0;
      const fail = (e: Error) => {
        clearTimeout(guard);
        reject(e);
      };
      const stop = () => {
        if (stopped) return;
        stopped = true;
        this.send('stop');
        clearTimeout(guard);
        guard = window.setTimeout(() => this.die(), STOP_MS);
      };
      const fn = (l: string) => {
        if (l.startsWith('info') && l.includes(' pv ') && !l.includes('bound')) {
          const parsed = parseInfo(l, white);
          if (!parsed) return;
          const idx = parsed.multipv - 1;
          lines[idx] = parsed.line;
          if (idx === 0) depth = parsed.line.depth;
          if (opts.onInfo && idx === multipv - 1) {
            const now = performance.now();
            // throttled, but every finished depth gets through (callers watch the depth)
            if (now - lastEmit > 120 || parsed.line.depth > emitted) {
              lastEmit = now;
              emitted = parsed.line.depth;
              opts.onInfo(result());
            }
          }
        } else if (l.startsWith('bestmove')) {
          clearTimeout(guard);
          this.listeners.delete(fn);
          this.waiting.delete(fail);
          this.current = null;
          const bm = l.split(' ')[1];
          const r = result();
          if (bm && bm !== '(none)') r.bestmove = bm;
          else r.bestmove = null;
          if (r.bestmove && r.lines[0] && r.lines[0].pv[0] !== r.bestmove) {
            r.lines[0] = { ...r.lines[0], pv: [r.bestmove] };
          }
          opts.onInfo?.(r);
          resolve(r);
        }
      };
      this.listeners.add(fn);
      this.waiting.add(fail);
      this.current = { stop };
      this.send(`position fen ${fen}`);
      if (opts.movetime) {
        this.send(`go movetime ${opts.movetime}${opts.depth ? ` depth ${opts.depth}` : ''}`);
        guard = window.setTimeout(stop, opts.movetime + 1500);
      } else this.send(`go depth ${opts.depth ?? 16}`);
    });
  }

  terminate() {
    this.closed = true;
    this.die();
  }
}

function parseInfo(l: string, whiteToMove: boolean): { multipv: number; line: EngineLine } | null {
  const t = l.split(' ');
  let depth = 0;
  let multipv = 1;
  let score: Score | null = null;
  let pv: string[] = [];
  for (let i = 0; i < t.length; i++) {
    switch (t[i]) {
      case 'depth':
        depth = +t[++i];
        break;
      case 'multipv':
        multipv = +t[++i];
        break;
      case 'score': {
        const kind = t[++i];
        const v = +t[++i];
        const sign = whiteToMove ? 1 : -1;
        score = kind === 'mate' ? { mate: v * sign } : { cp: v * sign };
        break;
      }
      case 'pv':
        pv = t.slice(i + 1);
        i = t.length;
        break;
    }
  }
  if (!score || !pv.length) return null;
  return { multipv, line: { score, pv, depth } };
}

// ---- Engine pool for parallel game analysis -------------------------------

let pool: Engine[] | null = null;
let poolTimer = 0;
export function enginePool(): Engine[] {
  clearTimeout(poolTimer);
  if (!pool) {
    pool = Array.from({ length: powerProfile().pool }, () => new Engine());
  }
  return pool;
}
/** Free the pool once it has been idle for a while: each engine holds tens of megabytes. */
export function releasePool(ms = 15_000) {
  clearTimeout(poolTimer);
  poolTimer = window.setTimeout(() => {
    pool?.forEach((e) => e.terminate());
    pool = null;
  }, ms);
}

let shared: Engine | null = null;
let sharedTimer = 0;
/** A single engine used for live analysis / play / checking puzzle answers. */
export function liveEngine(): Engine {
  clearTimeout(sharedTimer);
  if (!shared) shared = new Engine();
  return shared;
}
/** Free the live engine once it has been idle for a while; the next request boots a new one (~0.3 s). */
export function releaseLive(ms = 30_000) {
  clearTimeout(sharedTimer);
  sharedTimer = window.setTimeout(() => {
    shared?.terminate();
    shared = null;
  }, ms);
}
