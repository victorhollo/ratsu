import { Chess } from 'chess.js';
import { enginePool, releasePool, type EngineLine, type EngineResult, type Score } from './engine';
import {
  NAME, POSS, VALUE, discoveredThreats, formatLine, hangingPieces, materialSettle, materialSwing, motifsAfterMove, parseFen, pieceCount, sqIndex,
  uciLineToSan, type Color, type PieceType,
} from './chessutil';
import { fiOpeningName, loadOpenings, lookupOpening } from './openings';

export type Cls =
  | 'brilliant' | 'great' | 'best' | 'excellent' | 'good' | 'book'
  | 'inaccuracy' | 'mistake' | 'miss' | 'blunder' | 'forced';

export const CLS_INFO: Record<Cls, { label: string; sym: string; color: string }> = {
  brilliant: { label: 'Briljantti', sym: '!!', color: '#1ec8b6' },
  great: { label: 'Loistava', sym: '!', color: '#3d8ef0' },
  best: { label: 'Paras', sym: '★', color: '#5ac447' },
  excellent: { label: 'Erinomainen', sym: '👍', color: '#82c341' },
  good: { label: 'Hyvä', sym: '✓', color: '#93ad87' },
  book: { label: 'Teoria', sym: '📖', color: '#b98c5c' },
  inaccuracy: { label: 'Epätarkkuus', sym: '?!', color: '#f7c331' },
  mistake: { label: 'Virhe', sym: '?', color: '#ff9500' },
  miss: { label: 'Huti', sym: '✗', color: '#ff6b5a' },
  blunder: { label: 'Möhläys', sym: '??', color: '#ff3b30' },
  forced: { label: 'Pakkosiirto', sym: '□', color: '#8e8e93' },
};

export const CLS_ORDER: Cls[] = [
  'brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder',
];

export type Phase = 'opening' | 'middlegame' | 'endgame';
export const PHASE_FI: Record<Phase, string> = { opening: 'Avaus', middlegame: 'Keskipeli', endgame: 'Loppupeli' };

export interface StoredLine {
  s: Score;
  pv: string[];
}
export interface PositionEval {
  fen: string;
  lines: StoredLine[];
  depth: number;
  terminal?: 'mate' | 'draw';
}

export interface PlyAnalysis {
  ply: number; // 1-based
  san: string;
  uci: string;
  color: Color;
  fenBefore: string;
  fenAfter: string;
  wpBefore: number; // mover POV, best play
  wpAfter: number; // mover POV
  loss: number;
  accuracy: number;
  cls: Cls;
  tags: string[];
  text: string;
  bestSan?: string;
  bestUci?: string;
  bestLine?: string; // formatted
  phase: Phase;
  clock?: number;
  opening?: string;
}

export interface GameMeta {
  white: string;
  black: string;
  whiteElo?: string;
  blackElo?: string;
  result: string;
  date?: string;
  event?: string;
  timeControl?: string;
  url?: string;
  termination?: string;
}

export interface GameAnalysis {
  version: number;
  depth: number;
  meta: GameMeta;
  startFen: string;
  positions: PositionEval[];
  plies: PlyAnalysis[];
  accuracy: { w: number; b: number };
  rating: { w: number; b: number };
  counts: { w: Partial<Record<Cls, number>>; b: Partial<Record<Cls, number>> };
  phaseAcc: { w: Partial<Record<Phase, number>>; b: Partial<Record<Phase, number>> };
  opening?: { eco: string; name: string };
}

// ---------------------------------------------------------------- math

export function winPctWhite(s: Score): number {
  if (s.mate !== undefined) return s.mate > 0 ? 100 : s.mate < 0 ? 0 : 50;
  const cp = Math.max(-1000, Math.min(1000, s.cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}
export const winPct = (s: Score, c: Color) => (c === 'w' ? winPctWhite(s) : 100 - winPctWhite(s));

// Accuracy is calibrated against chess.com on 60 rated games (mean error 8.4 → 4.1 points, bias +2.7 → +0.7):
// a flatter win% curve, a steeper per-move curve, a power mean that forgives a lone blunder in a clean game,
// and a stretch away from 100 so the average matches (no systematic over-estimate).
const ACC_K = 0.003;
const ACC_POW = 0.5;
const ACC_STRETCH = 1.4;
/** Win% used only for accuracy (white POV). */
function accWinPctWhite(s: Score): number {
  if (s.mate !== undefined) return s.mate > 0 ? 100 : s.mate < 0 ? 0 : 50;
  const cp = Math.max(-1000, Math.min(1000, s.cp));
  return 50 + 50 * (2 / (1 + Math.exp(-ACC_K * cp)) - 1);
}

export function moveAccuracy(loss: number): number {
  const a = 103.1668 * Math.exp(-0.07 * loss) - 3.1669 + 1;
  return Math.max(0, Math.min(100, a));
}

export function formatScore(s: Score | undefined, pov: Color = 'w'): string {
  if (!s) return '…';
  const sign = pov === 'w' ? 1 : -1;
  if (s.mate !== undefined) {
    const m = s.mate * sign;
    return m === 0 ? '#' : m > 0 ? `M${m}` : `-M${-m}`;
  }
  const v = (s.cp * sign) / 100;
  return (v > 0 ? '+' : '') + v.toFixed(1);
}

/** Game accuracy: stretched power mean (p = 0.5) of the per-move accuracies, forced moves left out. */
function gameAccuracy(plies: PlyAnalysis[], color: Color): number {
  const own = plies.filter((p) => p.color === color && p.cls !== 'forced');
  if (!own.length) return 100;
  const m = own.reduce((t, p) => t + Math.max(1, p.accuracy) ** ACC_POW, 0) / own.length;
  return Math.max(0, 100 - ACC_STRETCH * (100 - m ** (1 / ACC_POW)));
}

/** Very rough "played like" rating from accuracy and number of serious errors. */
export function estimateRating(acc: number, blunders: number, mistakes: number): number {
  const pts: [number, number][] = [
    [40, 400], [50, 650], [60, 900], [70, 1250], [75, 1450], [80, 1650], [85, 1900], [90, 2200], [95, 2550], [100, 2900],
  ];
  let r = 400;
  for (let i = 1; i < pts.length; i++) {
    if (acc <= pts[i][0]) {
      const [a0, r0] = pts[i - 1];
      const [a1, r1] = pts[i];
      r = r0 + ((Math.max(acc, a0) - a0) / (a1 - a0)) * (r1 - r0);
      break;
    }
    r = pts[i][1];
  }
  r -= blunders * 60 + mistakes * 20;
  return Math.max(100, Math.round(r / 25) * 25);
}

// ---------------------------------------------------------------- parsing

export interface ParsedGame {
  meta: GameMeta;
  startFen: string;
  moves: { san: string; uci: string; color: Color; before: string; after: string; captured?: string; from: string; to: string; inCheckBefore: boolean; legalCount: number }[];
  clocks: (number | undefined)[]; // clock after each ply (seconds)
}

export function parsePgn(pgn: string): ParsedGame {
  const c = new Chess();
  c.loadPgn(pgn.trim());
  const h = c.getHeaders();
  const comments = new Map(c.getComments().map((x) => [x.fen, x.comment ?? '']));
  const verbose = c.history({ verbose: true });
  const startFen = h.FEN || (verbose[0]?.before ?? new Chess().fen());
  const replay = new Chess(startFen);
  const moves: ParsedGame['moves'] = [];
  const clocks: (number | undefined)[] = [];
  for (const m of verbose) {
    const inCheckBefore = replay.inCheck();
    const legalCount = replay.moves().length;
    replay.move(m.san);
    moves.push({
      san: m.san, uci: m.from + m.to + (m.promotion ?? ''), color: m.color as Color, before: m.before, after: m.after,
      captured: m.captured, from: m.from, to: m.to, inCheckBefore, legalCount,
    });
    const com = comments.get(m.after) ?? '';
    const clk = /\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/.exec(com);
    clocks.push(clk ? +clk[1] * 3600 + +clk[2] * 60 + +clk[3] : undefined);
  }
  const meta: GameMeta = {
    white: h.White || 'Valkea',
    black: h.Black || 'Musta',
    whiteElo: h.WhiteElo,
    blackElo: h.BlackElo,
    result: h.Result || '*',
    date: h.UTCDate || h.Date,
    event: h.Event,
    timeControl: h.TimeControl,
    url: h.Link || h.Site,
    termination: h.Termination,
  };
  return { meta, startFen, moves, clocks };
}

// ---------------------------------------------------------------- engine pass

export const toStored = (l: EngineLine): StoredLine => ({ s: l.score, pv: l.pv.slice(0, 14) });

export function terminalEval(fen: string): PositionEval | null {
  const c = new Chess(fen);
  if (c.isCheckmate()) {
    return { fen, depth: 0, lines: [{ s: { mate: 0 }, pv: [] }], terminal: 'mate' };
  }
  if (c.isStalemate() || c.isInsufficientMaterial() || c.isDrawByFiftyMoves()) {
    return { fen, depth: 0, lines: [{ s: { cp: 0 }, pv: [] }], terminal: 'draw' };
  }
  return null;
}

let poolUsers = 0;

/**
 * Evaluate all positions in parallel with the engine pool.
 * Each engine walks a contiguous run of positions (consecutive positions share most of the
 * search tree, so the engine's hash table carries over); idle engines steal the back half of the
 * largest remaining run. `depthAt(i)` lets cheap positions (e.g. known opening theory) use less depth.
 */
export async function evaluatePositions(
  fens: string[],
  depth: number,
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
  depthAt?: (i: number) => number,
): Promise<PositionEval[]> {
  const engines = enginePool();
  poolUsers++;
  await Promise.all(engines.map((e) => e.newGame()));
  const out: PositionEval[] = new Array(fens.length);
  const k = engines.length;
  const ranges = engines.map((_, j) => ({ lo: Math.floor((j * fens.length) / k), hi: Math.floor(((j + 1) * fens.length) / k) }));
  let done = 0;
  const take = (j: number): number | null => {
    const r = ranges[j];
    if (r.lo >= r.hi) {
      let best = -1;
      for (let x = 0; x < k; x++) if (ranges[x].hi - ranges[x].lo > 1 && (best < 0 || ranges[x].hi - ranges[x].lo > ranges[best].hi - ranges[best].lo)) best = x;
      if (best < 0) return null;
      const v = ranges[best];
      const mid = v.lo + Math.ceil((v.hi - v.lo) / 2);
      r.lo = mid;
      r.hi = v.hi;
      v.hi = mid;
    }
    return r.lo++;
  };
  const worker = async (e: (typeof engines)[number], j: number) => {
    for (let i = take(j); i !== null; i = take(j)) {
      if (signal?.aborted) return;
      const t = terminalEval(fens[i]);
      if (t) out[i] = t;
      else {
        const r: EngineResult = await e.analyze(fens[i], { depth: depthAt?.(i) ?? depth, multipv: 2 });
        out[i] = { fen: fens[i], depth: r.depth, lines: r.lines.map(toStored) };
      }
      done++;
      onProgress?.(done, fens.length);
    }
  };
  try {
    await Promise.all(engines.map(worker));
  } finally {
    if (!--poolUsers) releasePool();
  }
  if (signal?.aborted) throw new DOMException('aborted', 'AbortError');
  return out;
}

// ---------------------------------------------------------------- classification

function mateScoreFor(s: Score, c: Color): number | null {
  if (s.mate === undefined) return null;
  const m = c === 'w' ? s.mate : -s.mate;
  return m;
}

/** Score of a terminal mate position: side to move is mated. */
function normScore(pe: PositionEval): Score {
  const s = pe.lines[0]?.s ?? { cp: 0 };
  if (pe.terminal === 'mate') {
    const toMove = pe.fen.split(' ')[1] as Color;
    return { mate: toMove === 'w' ? -0.5 : 0.5 } as Score; // ±0.5 => winPct 0/100
  }
  return s;
}

export async function analyzeGame(
  pgn: string,
  depth: number,
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<GameAnalysis> {
  const g = parsePgn(pgn);
  await loadOpenings();
  const fens = [g.startFen, ...g.moves.map((m) => m.after)];
  // Positions whose next move is still opening theory only need a quick look: those moves are
  // classified as book regardless, the eval just feeds the graph.
  let book = 0;
  while (book < g.moves.length && lookupOpening(g.moves[book].after)) book++;
  const shallow = Math.min(depth, 10);
  const positions = await evaluatePositions(fens, depth, onProgress, signal, (i) => (i < book ? shallow : depth));
  return buildAnalysis(g, positions, depth);
}

/** Bump when move classification changes: stored games are re-classified from their saved evals. */
export const ANALYSIS_VERSION = 5;
const accWp = (s: Score, c: Color) => (c === 'w' ? accWinPctWhite(s) : 100 - accWinPctWhite(s));

/** Re-run classification on a stored analysis (no engine work: the saved evals are reused). */
export async function reclassify(pgn: string, a: GameAnalysis): Promise<GameAnalysis> {
  await loadOpenings();
  return buildAnalysis(parsePgn(pgn), a.positions, a.depth);
}

/** `from`: the moves continue a game from this many plies in (used for variations off a game). */
export function buildAnalysis(g: ParsedGame, positions: PositionEval[], depth: number, from?: { ply: number; inBook: boolean }): GameAnalysis {
  const plies: PlyAnalysis[] = [];
  const off = from?.ply ?? 0;
  const baseTime = g.meta.timeControl && /^\d+/.test(g.meta.timeControl) ? parseInt(g.meta.timeControl, 10) : undefined;

  let inBook = from?.inBook ?? true;
  let openingName: { eco: string; name: string } | undefined;

  g.moves.forEach((m, i) => {
    const before = positions[i];
    const after = positions[i + 1];
    const me = m.color;
    const sBefore = normScore(before);
    const sAfter = normScore(after);
    const wpBefore = winPct(sBefore, me);
    const wpAfterRaw = winPct(sAfter, me);
    const best = before.lines[0];
    const second = before.lines[1];
    const playedBest = best?.pv[0] === m.uci;
    const wpAfter = playedBest ? Math.max(wpAfterRaw, wpBefore - 1) : wpAfterRaw;
    const book = inBook ? lookupOpening(m.after) : null;
    const loss = playedBest || book ? 0 : Math.max(0, wpBefore - wpAfter);
    const accLoss = loss === 0 ? 0 : Math.max(0, accWp(sBefore, me) - accWp(sAfter, me));
    const accuracy = moveAccuracy(accLoss);

    const boardBefore = parseFen(m.before);
    const pc = pieceCount(boardBefore);
    const phase: Phase = pc <= 6 ? 'endgame' : i + off < 20 ? 'opening' : 'middlegame';

    let cls: Cls;
    if (book) {
      openingName = book;
      cls = 'book';
    } else {
      inBook = false;
      if (m.legalCount === 1) cls = 'forced';
      else if (playedBest || loss < 0.5) cls = 'best';
      else if (loss < 2) cls = 'excellent';
      else if (loss < 5) cls = 'good';
      else if (loss < 10) cls = 'inaccuracy';
      else if (loss < 20) cls = 'mistake';
      else cls = 'blunder';

      // Miss: the opponent just handed us a chance and we gave it back. It is a miss (not a
      // mistake/blunder) as long as we didn't end up clearly worse than before their error.
      const prev = plies[i - 1];
      if (loss >= 10 && prev && i >= 1) {
        const wpBeforeGift = winPct(normScore(positions[i - 1]), me);
        const gift = wpBefore - wpBeforeGift;
        if (
          (gift >= 10 && wpAfter >= wpBeforeGift - 8) ||
          ((prev.cls === 'mistake' || prev.cls === 'blunder' || prev.cls === 'miss') && wpBefore >= 65 && wpAfter >= 35)
        ) cls = 'miss';
      }

      if (cls === 'best' || cls === 'excellent') {
        const afterPv = after.lines[0]?.pv ?? [];
        // Brilliant: a real sacrifice that still keeps a good position
        const sac = materialSwing(m.before, [m.uci, ...afterPv], me, 7);
        const recapture = i > 0 && g.moves[i - 1].captured && g.moves[i - 1].to === m.to;
        // The move must actually leave a piece (not a pawn) en prise, worth clearly more than what
        // it just took. A drifting PV that happens to lose material later is not a sacrifice.
        const gained = m.captured ? VALUE[m.captured as PieceType] : 0;
        const offered = hangingPieces(parseFen(m.after), me)
          .filter((h) => h.p.type !== 'p' && VALUE[h.p.type] - gained >= 2);
        if (
          playedBest && !m.inCheckBefore && !recapture && afterPv.length >= 3 && sac.swing <= -2 &&
          offered.length > 0 && wpAfter >= 50 && wpBefore <= 80 && !m.uci[4]
        ) cls = 'brilliant';
        else if (
          second && playedBest && !m.inCheckBefore && !recapture &&
          wpBefore - winPct(second.s, me) >= 15 && wpBefore >= 20 && wpBefore <= 97
        ) cls = 'great';
      }
    }

    const tags: string[] = [phase];
    const clock = g.clocks[i];
    if (clock !== undefined && baseTime && (clock < 30 || clock < baseTime * 0.1)) tags.push('timeTrouble');

    const bestSan = best ? uciLineToSan(m.before, [best.pv[0]])[0] : undefined;
    const bestLineSan = best ? uciLineToSan(m.before, best.pv, 8) : [];

    const text = explainMove({
      m, me, cls, before, after, wpBefore, wpAfter, bestSan, tags, openingName: book?.name,
    });

    plies.push({
      ply: i + 1 + off, san: m.san, uci: m.uci, color: me, fenBefore: m.before, fenAfter: m.after,
      wpBefore, wpAfter, loss, accuracy, cls, tags, text,
      bestSan, bestUci: best?.pv[0], bestLine: bestLineSan.length ? formatLine(m.before, bestLineSan) : undefined,
      phase, clock, opening: book ? fiOpeningName(book.name) : undefined,
    });
  });

  const counts: GameAnalysis['counts'] = { w: {}, b: {} };
  const phaseAccSum: Record<Color, Partial<Record<Phase, [number, number]>>> = { w: {}, b: {} };
  for (const p of plies) {
    counts[p.color][p.cls] = (counts[p.color][p.cls] ?? 0) + 1;
    if (p.cls === 'forced' || p.cls === 'book') continue;
    const cur = phaseAccSum[p.color][p.phase] ?? [0, 0];
    phaseAccSum[p.color][p.phase] = [cur[0] + p.accuracy, cur[1] + 1];
  }
  const phaseAcc: GameAnalysis['phaseAcc'] = { w: {}, b: {} };
  for (const c of ['w', 'b'] as Color[])
    for (const [ph, [s, n]] of Object.entries(phaseAccSum[c]) as [Phase, [number, number]][])
      phaseAcc[c][ph] = s / n;

  const accuracy = { w: gameAccuracy(plies, 'w'), b: gameAccuracy(plies, 'b') };
  const rating = {
    w: estimateRating(accuracy.w, counts.w.blunder ?? 0, counts.w.mistake ?? 0),
    b: estimateRating(accuracy.b, counts.b.blunder ?? 0, counts.b.mistake ?? 0),
  };
  return {
    version: ANALYSIS_VERSION, depth, meta: g.meta, startFen: g.startFen, positions, plies, accuracy, rating, counts, phaseAcc,
    opening: openingName ? { eco: openingName.eco, name: fiOpeningName(openingName.name) } : undefined,
  };
}

// ---------------------------------------------------------------- coach text

interface ExplainArgs {
  m: ParsedGame['moves'][number];
  me: Color;
  cls: Cls;
  before: PositionEval;
  after: PositionEval;
  wpBefore: number;
  wpAfter: number;
  bestSan?: string;
  tags: string[];
  openingName?: string;
}

/** "materiaalia (2 sotilaan arvosta)" */
const materialWord = (n: number) => `materiaalia (${n} sotilaan arvosta)`;

/** "kiinnitys: …" → "kiinnityksen: …" after "tekee" */
const objective = (t: string) => t.replace(/^kiinnitys:/, 'kiinnityksen:').replace(/^vartaus:/, 'vartauksen:');

/** Why is the best move good? */
function whyBest(fen: string, line: StoredLine | undefined, me: Color, tags?: string[]): string {
  if (!line || !line.pv.length) return '';
  const mate = mateScoreFor(line.s, me);
  if (mate !== null && mate > 0) {
    tags?.push('missedMate');
    return `se johtaa mattiin ${mate} siirrossa`;
  }
  const san = uciLineToSan(fen, line.pv, 1)[0];
  const c = new Chess(fen);
  const mv = c.move(san);
  const motifs = motifsAfterMove(c.fen(), mv.from, mv.to);
  const sw = materialSwing(fen, line.pv, me, 6);
  const parts: string[] = [];
  const fork = motifs.find((x) => x.kind === 'fork');
  if (fork) {
    tags?.push('missedFork');
    parts.push(`se on ${fork.text}`);
  }
  const pin = motifs.find((x) => x.kind === 'pin' || x.kind === 'skewer');
  if (pin && !fork) {
    tags?.push(pin.kind === 'pin' ? 'missedPin' : 'missedSkewer');
    parts.push(`se tekee ${objective(pin.text)}`);
  }
  if (sw.swing >= 2) {
    tags?.push('missedMaterial');
    const g = sw.firstGain?.piece;
    parts.push(`se voittaa ${g && VALUE[g] === sw.swing ? NAME[g].gen : materialWord(sw.swing)}`);
  }
  const disc = !parts.length ? discoveredThreats(c.fen(), mv.to)[0] : undefined;
  if (disc)
    parts.push(
      disc.target === 'k'
        ? `se valmistelee paljastetun shakin (${NAME[disc.blocker].nom} ${disc.blockerSq} siirtyy ja ${NAME[disc.slider].nom} ${disc.sliderSq} antaa shakin)`
        : `se valmistelee paljastetun hyökkäyksen (${NAME[disc.blocker].nom} ${disc.blockerSq} siirtyy ja ${NAME[disc.slider].nom} ${disc.sliderSq} hyökkää vastustajan ${NAME[disc.target].gen} kimppuun)`,
    );
  if (!parts.length) {
    const long = materialSettle(fen, line.pv, me, 12);
    if (long.swing >= 1 && long.at <= 8) parts.push(long.swing === 1 ? 'se voittaa sotilaan' : 'se voittaa materiaalia');
  }
  if (!parts.length && mv.san.startsWith('O-O')) parts.push('linnoittautuminen vie kuninkaan turvaan ja tuo tornin peliin');
  if (!parts.length && mv.san.includes('+')) parts.push('shakki pitää aloitteen');
  // nothing concrete found: say nothing rather than a filler reason
  return parts.join(' ja ');
}

/** What does the opponent get after our move? */
function whyBad(a: ExplainArgs): string {
  const { m, me, after } = a;
  const reply = after.lines[0];
  if (!reply || !reply.pv.length) return '';
  const mate = mateScoreFor(reply.s, me === 'w' ? 'b' : 'w');
  const line = uciLineToSan(m.after, reply.pv, 6);
  if (mate !== null && mate > 0) {
    a.tags.push('allowedMate');
    return `Tämä sallii matin ${mate} siirrossa: ${formatLine(m.after, line.slice(0, Math.min(line.length, mate * 2 - 1)))}.`;
  }
  const boardAfter = parseFen(m.after);
  const hanging = hangingPieces(boardAfter, me);
  const sw = materialSwing(m.after, reply.pv, me, 6);
  // the played capture's own gain counts: re-taking after Qxd8 is a trade, not a loss
  const gain = m.captured ? VALUE[m.captured as PieceType] : 0;
  const net = sw.swing + gain;
  const replySan = line[0];
  const c = new Chess(m.after);
  const rm = c.move(replySan);
  const motifs = motifsAfterMove(c.fen(), rm.from, rm.to);
  const parts: string[] = [];
  // show the line up to where the material is actually won
  const lossLine = () => formatLine(m.after, uciLineToSan(m.after, reply.pv, Math.min(10, Math.max(4, materialSettle(m.after, reply.pv, me, 6).at))));
  if (net <= -2 && sw.firstGain) {
    const lost = sw.firstGain.piece;
    const wasHanging = hanging.some((h) => h.p.type === lost);
    // after a capture, being taken back is a trade: then the loss shows in the line, not as a hanging piece
    const retaken = !!m.captured && reply.pv[0].slice(2, 4) === m.to;
    if (wasHanging && sw.firstGain.ply === 0 && !retaken) {
      a.tags.push('hangingPiece');
      parts.push(`Tämä jättää ${NAME[lost].gen} suojattomaksi – ${replySan} lyö sen.`);
    } else {
      parts.push(`Vastustaja voittaa ${-net === VALUE[lost] ? NAME[lost].gen : materialWord(-net)}: ${lossLine()}.`);
      a.tags.push('lostMaterial');
    }
  } else if (net <= -2) {
    parts.push(`Vastustaja voittaa ${materialWord(-net)}: ${lossLine()}.`);
    a.tags.push('lostMaterial');
  }
  const fork = motifs.find((x) => x.kind === 'fork');
  if (fork) {
    a.tags.push('allowedFork');
    parts.push(`${replySan} on ${fork.text}.`);
  }
  const pin = motifs.find((x) => x.kind === 'pin' || x.kind === 'skewer');
  if (pin && !fork) {
    a.tags.push(pin.kind === 'pin' ? 'allowedPin' : 'allowedSkewer');
    parts.push(`${replySan} tekee ${objective(pin.text)}.`);
  }
  const tactical = parts.length > 0;
  if (!parts.length) {
    const disc = discoveredThreats(c.fen(), rm.to)[0];
    if (disc)
      parts.push(
        disc.target === 'k'
          ? `Vastustajan ${replySan} valmistelee paljastetun shakin: kun ${NAME[disc.blocker].nom} ${disc.blockerSq} siirtyy, ${NAME[disc.slider].nom} ${disc.sliderSq} antaa shakin.`
          : `Vastustajan ${replySan} valmistelee paljastetun hyökkäyksen: kun ${NAME[disc.blocker].nom} ${disc.blockerSq} siirtyy, ${NAME[disc.slider].nom} ${disc.sliderSq} hyökkää ${POSS[disc.target]} kimppuun.`,
      );
  }
  if (!parts.length) {
    // material that goes a bit later in the line (a pawn, or after a longer exchange)
    const long = materialSettle(m.after, reply.pv, me, 12);
    const lost = -(long.swing + gain);
    if (lost >= 1 && long.at <= 8) {
      const shown = uciLineToSan(m.after, reply.pv, Math.max(4, long.at));
      parts.push(`Vastustaja voittaa ${lost === 1 ? 'sotilaan' : materialWord(lost)}: ${formatLine(m.after, shown)}.`);
    }
  }
  if (!parts.length) {
    const pieceMoved = parseFen(m.before)[sqIndex(m.from)]?.type as PieceType | undefined;
    const rights = m.before.split(' ')[2] ?? '-';
    const couldCastle = me === 'w' ? /[KQ]/.test(rights) : /[kq]/.test(rights);
    if (pieceMoved === 'k' && !m.san.startsWith('O-O') && couldCastle) {
      parts.push('Kuninkaan siirto vie linnoittautumisen mahdollisuuden ja jättää kuninkaan alttiiksi.');
    } else if (pieceMoved && m.captured && VALUE[m.captured as PieceType] < VALUE[pieceMoved]) {
      parts.push(`Lyönti ${m.san} ei kannata.`);
    }
    parts.push(
      `${parts.length ? '' : 'Materiaalia ei menetetä suoraan, mutta asemasi heikkenee. '}Vastustajan paras jatko: ${formatLine(m.after, line.slice(0, 3))}.`,
    );
  }
  if (!tactical) a.tags.push('positional');
  return parts.join(' ');
}

function explainMove(a: ExplainArgs): string {
  const { cls, me, before, m, bestSan } = a;
  const pct = (x: number) => `${Math.round(x)} %`;
  const bestWhy = () => whyBest(m.before, before.lines[0], me, a.tags);
  switch (cls) {
    case 'book':
      return `Teoriasiirto${a.openingName ? ` – ${fiOpeningName(a.openingName)}` : ''}.`;
    case 'forced':
      return 'Ainoa laillinen siirto.';
    case 'brilliant':
      return `Briljantti uhraus! ${m.san} antaa materiaalia, mutta asema pysyy erinomaisena.`;
    case 'great': {
      const motifs = motifsAfterMove(m.after, m.from, m.to);
      return `Loistava siirto – ainoa hyvä vaihtoehto tässä asemassa${motifs[0] ? ` (${motifs[0].text})` : ''}.`;
    }
    case 'best': {
      const motifs = motifsAfterMove(m.after, m.from, m.to);
      return motifs[0] ? `Paras siirto: ${motifs[0].text}!` : 'Paras siirto.';
    }
    case 'excellent':
      return `Erinomainen siirto. ${bestSan && bestSan !== m.san ? `Moottori pitää ${bestSan} hieman parempana.` : ''}`.trim();
    case 'good':
      return `Hyvä siirto, mutta ${bestSan} oli tarkempi.`;
    case 'inaccuracy': {
      const why = bestWhy();
      return `Epätarkkuus. Parempi oli ${bestSan}${why ? ` – ${why}` : ''}. Voittomahdollisuus ${pct(a.wpBefore)} → ${pct(a.wpAfter)}.`;
    }
    case 'miss': {
      const why = bestWhy();
      a.tags.push('missedChance');
      return `Huti! Vastustaja teki virheen, mutta et rankaissut sitä. ${bestSan}${why ? ` olisi ollut vahva, koska ${why}` : ' olisi ollut paljon parempi'}.`;
    }
    case 'mistake':
    case 'blunder': {
      const bad = whyBad(a);
      const why = bestWhy();
      const head = cls === 'blunder' ? 'Möhläys!' : 'Virhe.';
      return `${head} ${bad} Parempi oli ${bestSan}${why ? `, koska ${why}` : ''}. Voittomahdollisuus ${pct(a.wpBefore)} → ${pct(a.wpAfter)}.`;
    }
  }
}

export interface BetterWhy {
  bestSan: string;
  playedSan: string;
  /** Played move was the engine's top choice. */
  same: boolean;
  /** Why the best move works, e.g. "se voittaa lähetin". */
  why: string;
  /** What the played move allowed (full sentences), empty when it was fine. */
  bad: string;
  wpBest: number;
  wpPlayed: number;
}

/** Short, engine-backed reason why the best move beats the move played at `ply` (1-based). */
export function whyBetter(a: GameAnalysis, ply: number): BetterWhy | null {
  const p = a.plies[ply - 1];
  const before = a.positions[ply - 1];
  const after = a.positions[ply];
  const best = before?.lines[0];
  if (!p || !best?.pv.length) return null;
  const bestSan = p.bestSan ?? uciLineToSan(p.fenBefore, best.pv, 1)[0];
  const same = best.pv[0] === p.uci;
  const why = whyBest(p.fenBefore, best, p.color);
  let bad = '';
  if (!same && after && p.loss >= 5) {
    const m = {
      san: p.san, uci: p.uci, color: p.color, before: p.fenBefore, after: p.fenAfter, from: p.uci.slice(0, 2), to: p.uci.slice(2, 4),
      captured: parseFen(p.fenBefore)[sqIndex(p.uci.slice(2, 4))]?.type, inCheckBefore: false, legalCount: 0,
    };
    bad = whyBad({ m, me: p.color, cls: p.cls, before, after, wpBefore: p.wpBefore, wpAfter: p.wpAfter, bestSan, tags: [] });
  }
  return { bestSan, playedSan: p.san, same, why, bad, wpBest: p.wpBefore, wpPlayed: p.wpAfter };
}
