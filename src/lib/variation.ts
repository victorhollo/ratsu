// Engine evaluation and move classification for the user's own lines on the review board.
// A separate engine keeps this off the live analysis (eval bar / engine lines), so both run at once.
import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Engine } from './engine';
import { buildAnalysis, terminalEval, toStored, type GameAnalysis, type ParsedGame, type PlyAnalysis, type PositionEval } from './analysis';

/** Lines kept per position: the three best moves are shown. */
export const TOP_N = 3;

const cache = new Map<string, PositionEval>();
const listeners = new Set<() => void>();
let engine: Engine | null = null;
let wanted: { fens: string[]; depth: number } | null = null;
let running = false;

const key = (fen: string, depth: number) => `${depth}|${fen}`;

export function cachedEval(fen: string, depth: number): PositionEval | undefined {
  return cache.get(key(fen, depth));
}

/** Evaluate these positions in order (latest request wins; finished ones stay cached). */
function request(fens: string[], depth: number) {
  wanted = { fens, depth };
  if (!running) void loop();
}

async function loop() {
  running = true;
  engine ??= new Engine();
  for (;;) {
    const w = wanted;
    const fen = w?.fens.find((f) => !cache.has(key(f, w.depth)));
    if (!w || !fen) break;
    let pe = terminalEval(fen);
    if (!pe) {
      const r = await engine.analyze(fen, { depth: w.depth, multipv: TOP_N });
      pe = { fen, depth: r.depth, lines: r.lines.map(toStored) };
    }
    cache.set(key(fen, w.depth), pe);
    listeners.forEach((f) => f());
  }
  running = false;
}

/** Evaluations of `fens` (undefined until done), evaluated in the given order. */
export function useEvals(fens: string[], depth: number): (PositionEval | undefined)[] {
  const [v, setV] = useState(0);
  const sig = fens.join('\n');
  useEffect(() => {
    const f = () => setV((x) => x + 1);
    listeners.add(f);
    if (fens.length) request(fens, depth);
    return () => {
      listeners.delete(f);
    };
    // fens is captured through its signature
  }, [sig, depth]); // eslint-disable-line react-hooks/exhaustive-deps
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
