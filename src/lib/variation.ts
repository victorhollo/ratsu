// Engine evaluation and move classification for the user's own lines on the review board.
// The live engine (eval bar / engine lines) already searches the position on show, so its results are
// used as they come in. A second engine only fills in positions the live one never got to.
import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Engine, type EngineResult } from './engine';
import { isHidden, onVisibility, whenVisible } from './visible';
import { buildAnalysis, terminalEval, toStored, type GameAnalysis, type ParsedGame, type PlyAnalysis, type PositionEval } from './analysis';

/** Lines kept per position: the three best moves are shown. */
export const TOP_N = 3;
/** Deep enough for a first verdict; it is refined once at full depth. */
const FIRST = 12;
/** Longest search per position on the second engine. */
const SIDE_MS = 2500;
/** The live engine gets this long with the position on show before the second engine steps in. */
const LIVE_HEAD_START = 1500;

const cache = new Map<string, PositionEval>();
const settled = new Set<string>(); // full depth, or as deep as the time limit allowed
const listeners = new Set<() => void>();
let engine: Engine | null = null;
let wanted: { fens: string[]; head: number; depth: number; live: string | null; since: number } | null = null;
let busy: string | null = null;
let cut = false; // the running search was stopped for something more urgent
let running = false;
let wake = 0;

const key = (fen: string, depth: number) => `${depth}|${fen}`;

export function cachedEval(fen: string, depth: number): PositionEval | undefined {
  return cache.get(key(fen, depth));
}

function store(r: EngineResult, depth: number, done: boolean): boolean {
  const k = key(r.fen, depth);
  const old = cache.get(k);
  if (!r.lines.length) return false;
  if (old && old.depth >= r.depth) {
    if (done) settled.add(k);
    return false;
  }
  cache.set(k, { fen: r.fen, depth: r.depth, lines: r.lines.map(toStored) });
  if (done) settled.add(k);
  listeners.forEach((f) => f());
  return true;
}

/** Use a live-engine result: a first verdict at depth 12, the final one at full depth. */
export function offerEval(r: EngineResult, depth: number) {
  const k = key(r.fen, depth);
  if (settled.has(k)) return;
  const full = r.depth >= depth;
  if (!full && (cache.has(k) || r.depth < Math.min(FIRST, depth))) return;
  store(r, depth, full);
  if (full && busy === k) engine?.stop();
}

/** Evaluate these positions in order, the first `head` ones before the rest (latest request wins; finished ones stay cached). */
function request(fens: string[], head: number, depth: number, live: string | null) {
  wanted = { fens, head, depth, live, since: performance.now() };
  if (busy && pick(wanted, true) !== busy.slice(busy.indexOf('|') + 1)) {
    cut = true;
    engine?.stop();
  }
  if (!running) void loop();
}

/** Missing positions first, then ones that only have a first verdict; the live engine's own position only if it is slow. */
function pick(w: NonNullable<typeof wanted>, peek = false): string | null {
  for (const part of [w.fens.slice(0, w.head), w.fens.slice(w.head)]) {
    const open = part.filter((f) => f !== w.live && !settled.has(key(f, w.depth)));
    const hit = open.find((f) => !cache.has(key(f, w.depth))) ?? open[0];
    if (hit) return hit;
  }
  if (!w.live || !w.fens.includes(w.live) || cache.has(key(w.live, w.depth)) || peek) return null;
  const left = LIVE_HEAD_START - (performance.now() - w.since);
  if (left <= 0) return w.live;
  clearTimeout(wake);
  wake = window.setTimeout(() => {
    if (!running) void loop();
  }, left + 20);
  return null;
}

let idle = 0;
// hidden: stop the side engine at once (the loop waits until the page is shown again)
onVisibility(() => {
  if (isHidden() && busy) {
    cut = true;
    engine?.stop();
  }
});

async function loop() {
  running = true;
  clearTimeout(idle);
  let fails = 0;
  for (;;) {
    await whenVisible();
    const w = wanted;
    const fen = w && pick(w);
    if (!w || !fen) break;
    const k = key(fen, w.depth);
    const t = terminalEval(fen);
    if (t) {
      cache.set(k, t);
      settled.add(k);
      listeners.forEach((f) => f());
      continue;
    }
    busy = k;
    cut = false;
    try {
      engine ??= new Engine();
      const r = await engine.analyze(fen, { depth: w.depth, movetime: SIDE_MS, multipv: TOP_N });
      // a search cut short by a newer request only counts if it got deep enough
      if (!cut || r.depth >= FIRST) store(r, w.depth, !cut);
      if (!cut) settled.add(k);
      fails = 0;
    } catch {
      if (++fails > 2) break;
    } finally {
      busy = null;
    }
  }
  running = false;
  // free the engine's memory once nothing has been asked for a while
  idle = window.setTimeout(() => {
    if (running) return;
    engine?.terminate();
    engine = null;
  }, 30_000);
}

/**
 * Evaluations of `fens` (undefined until the first verdict). `live`: the position the live engine is searching
 * right now; `head`: how many of the positions matter for what is on screen.
 */
export function useEvals(fens: string[], depth: number, live: string | null = null, head = fens.length): (PositionEval | undefined)[] {
  const [v, setV] = useState(0);
  const sig = fens.join('\n');
  useEffect(() => {
    const f = () => setV((x) => x + 1);
    listeners.add(f);
    request(fens, head, depth, live);
    return () => {
      listeners.delete(f);
    };
    // fens is captured through its signature
  }, [sig, depth, live, head]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => fens.map((f) => cachedEval(f, depth)), [sig, depth, v]); // eslint-disable-line react-hooks/exhaustive-deps
}

type Move = ParsedGame['moves'][number];
function parsedMove(before: string, uci: string): Move | null {
  const c = new Chess(before);
  const inCheckBefore = c.inCheck();
  const legalCount = c.moves().length;
  try {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return { san: m.san, uci, color: m.color, before, after: c.fen(), captured: m.captured, from: m.from, to: m.to, inCheckBefore, legalCount };
  } catch {
    return null;
  }
}

/**
 * Classify a line played from game ply `base`, exactly like the game's own moves.
 * `evals[i]` is the position after line move i. Returns the moves classified so far
 * (each needs the positions before and after it).
 */
export function classifyLine(a: GameAnalysis, base: number, line: { uci: string }[], evals: (PositionEval | undefined)[]): PlyAnalysis[] {
  let k = 0;
  while (k < line.length && evals[k]) k++;
  if (!k) return [];
  // one game move in front, so a "miss" after the opponent's error is recognised
  const s = Math.max(0, base - 1);
  const moves: Move[] = [];
  if (base > 0) {
    const gm = parsedMove(a.plies[base - 1].fenBefore, a.plies[base - 1].uci);
    if (gm) moves.push(gm);
  }
  const lead = moves.length;
  let fen = a.positions[base].fen;
  for (let i = 0; i < k; i++) {
    const m = parsedMove(fen, line[i].uci);
    if (!m) break;
    moves.push(m);
    fen = m.after;
  }
  const positions = [...a.positions.slice(s, base + 1), ...(evals.slice(0, moves.length - lead) as PositionEval[])];
  const g: ParsedGame = { meta: a.meta, startFen: a.positions[s].fen, moves, clocks: [] };
  const inBook = s === 0 || a.plies[s - 1]?.cls === 'book';
  return buildAnalysis(g, positions, a.depth, { ply: s, inBook }).plies.slice(lead);
}
