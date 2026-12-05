// Stockfish (WASM, lite single-threaded) wrapper running in a Web Worker.
// Scores are always normalised to WHITE's point of view.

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

export class Engine {
  private worker: Worker;
  private listeners = new Set<(line: string) => void>();
  private ready: Promise<void>;
  private chain: Promise<unknown> = Promise.resolve();
  private current: { stop: () => void } | null = null;
  private appliedOptions: Record<string, string> = {};

  constructor() {
    this.worker = new Worker(ENGINE_URL);
    this.worker.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);
      for (const l of this.listeners) l(line);
    };
    this.ready = (async () => {
      await this.cmdWait('uci', (l) => l === 'uciok');
      this.send('setoption name Hash value 32');
      await this.cmdWait('isready', (l) => l === 'readyok');
    })();
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  private cmdWait(cmd: string, done: (l: string) => boolean): Promise<string> {
    return new Promise((resolve) => {
      const fn = (l: string) => {
        if (done(l)) {
          this.listeners.delete(fn);
          resolve(l);
        }
      };
      this.listeners.add(fn);
      this.send(cmd);
    });
  }

  private setOption(name: string, value: string | number | boolean) {
    const v = String(value);
    if (this.appliedOptions[name] === v) return;
    this.appliedOptions[name] = v;
    this.send(`setoption name ${name} value ${v}`);
  }

  /** Stops the running search (its promise resolves with what it has). */
  stop() {
    this.current?.stop();
  }

  newGame() {
    this.chain = this.chain.then(async () => {
      await this.ready;
      this.send('ucinewgame');
      await this.cmdWait('isready', (l) => l === 'readyok');
    });
    return this.chain;
  }

  analyze(fen: string, opts: AnalyzeOptions = {}): Promise<EngineResult> {
    const run = async (): Promise<EngineResult> => {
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

      const lines: EngineLine[] = [];
      let depth = 0;
      let lastEmit = 0;
      const result = (): EngineResult => ({
        fen,
        depth,
        lines: lines.filter(Boolean).slice(0, multipv),
        bestmove: lines[0]?.pv[0] ?? null,
      });

      return new Promise<EngineResult>((resolve) => {
        let stopped = false;
        const fn = (l: string) => {
          if (l.startsWith('info') && l.includes(' pv ') && !l.includes('bound')) {
            const parsed = parseInfo(l, white);
            if (!parsed) return;
            const idx = parsed.multipv - 1;
            lines[idx] = parsed.line;
            if (idx === 0) depth = parsed.line.depth;
            if (opts.onInfo && idx === multipv - 1) {
              const now = performance.now();
              if (now - lastEmit > 120) {
                lastEmit = now;
                opts.onInfo(result());
              }
            }
          } else if (l.startsWith('bestmove')) {
            this.listeners.delete(fn);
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
        this.current = {
          stop: () => {
            if (!stopped) {
              stopped = true;
              this.send('stop');
            }
          },
        };
        this.send(`position fen ${fen}`);
        if (opts.movetime) this.send(`go movetime ${opts.movetime}${opts.depth ? ` depth ${opts.depth}` : ''}`);
        else this.send(`go depth ${opts.depth ?? 16}`);
      });
    };
    const p = this.chain.then(run, run);
    this.chain = p.catch(() => undefined);
    return p;
  }

  terminate() {
    this.worker.terminate();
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
export function enginePool(): Engine[] {
  if (!pool) {
    const cores = navigator.hardwareConcurrency || 2;
    const n = Math.max(1, Math.min(cores >= 10 ? 6 : 4, cores - 1));
    pool = Array.from({ length: n }, () => new Engine());
  }
  return pool;
}

let shared: Engine | null = null;
/** A single engine used for live analysis / play / checking puzzle answers. */
export function liveEngine(): Engine {
  if (!shared) shared = new Engine();
  return shared;
}
