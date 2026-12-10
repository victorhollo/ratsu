// Facts about a position in plain words, so the AI coach doesn't have to read a FEN (free models misread it),
// and the set of moves the engine actually backs, which the answer check (aiGuard.ts) compares against.
import { Chess } from 'chess.js';
import type { GameAnalysis } from './analysis';
import { formatScore } from './analysis';
import { material, NAME, parseFen, sqName, type Board, type Color, type PieceType } from './chessutil';
import { leaks, TYPE_INFO } from './mistakeTypes';
import type { StoredGame } from './storage';

const ORDER: PieceType[] = ['k', 'q', 'r', 'b', 'n', 'p'];
const PLURAL: Record<PieceType, string> = { k: 'kuningas', q: 'kuningattaret', r: 'tornit', b: 'lähetit', n: 'ratsut', p: 'sotilaat' };
const SIDE: Record<Color, string> = { w: 'Valkea', b: 'Musta' };

/** "Valkea: kuningas g1, kuningatar d1, tornit a1 f1, …" for both sides. */
export function pieceWords(fen: string): string[] {
  const b = parseFen(fen);
  return (['w', 'b'] as Color[]).map((c) => {
    const parts: string[] = [];
    for (const t of ORDER) {
      const sq = b.flatMap((p, i) => (p && p.color === c && p.type === t ? [sqName(i)] : [])).sort();
      if (sq.length) parts.push(`${sq.length > 1 ? PLURAL[t] : NAME[t].nom} ${sq.join(' ')}`);
    }
    return `${SIDE[c]}: ${parts.join(', ')}`;
  });
}

/** Isolated, doubled and passed pawns of one side. */
export function pawnFacts(b: Board, c: Color): string[] {
  const files = (col: Color) => {
    const f: number[][] = Array.from({ length: 8 }, () => []);
    b.forEach((p, i) => p && p.type === 'p' && p.color === col && f[i % 8].push(Math.floor(i / 8)));
    return f;
  };
  const mine = files(c);
  const theirs = files(c === 'w' ? 'b' : 'w');
  const iso: string[] = [];
  const dbl: string[] = [];
  const passed: string[] = [];
  const fl = (f: number) => String.fromCharCode(97 + f);
  mine.forEach((ranks, f) => {
    if (!ranks.length) return;
    if (!mine[f - 1]?.length && !mine[f + 1]?.length) iso.push(fl(f));
    if (ranks.length > 1) dbl.push(fl(f));
    for (const r of ranks) {
      const ahead = (x: number) => (c === 'w' ? x > r : x < r);
      if (![f - 1, f, f + 1].some((g) => theirs[g]?.some(ahead))) passed.push(fl(f) + (r + 1));
    }
  });
  const out: string[] = [];
  if (iso.length) out.push(`eristetty sotilas ${iso.join(', ')}-linjalla`);
  if (dbl.length) out.push(`kaksoissotilas ${dbl.join(', ')}-linjalla`);
  if (passed.length) out.push(`vapaasotilas ${passed.join(' ')}`);
  return out;
}

/** Position described in words: pieces, material, pawn structure, who moves. */
export function positionFacts(fen: string): string[] {
  const b = parseFen(fen);
  const L = pieceWords(fen);
  const d = material(b, 'w') - material(b, 'b');
  L.push(d === 0 ? 'Materiaali: tasan.' : `Materiaali: ${d > 0 ? 'valkealla' : 'mustalla'} ${Math.abs(d)} sotilaan arvo enemmän.`);
  for (const c of ['w', 'b'] as Color[]) {
    const pf = pawnFacts(b, c);
    if (pf.length) L.push(`${SIDE[c]}lla ${pf.join(', ')}.`);
  }
  for (const col of ['w', 'b'] as Color[]) {
    const k = b.findIndex((p) => p?.type === 'k' && p.color === col);
    const f = k % 8;
    const home = Math.floor(k / 8) === (col === 'w' ? 0 : 7);
    L.push(`${SIDE[col]} kuningas: ${home && (f >= 6 || f <= 2) ? 'linnoittautunut' : home && f >= 3 && f <= 5 ? 'keskellä kotirivillä' : 'poissa kotiriviltä'}.`);
  }
  const c = new Chess(fen);
  L.push(`Siirtovuoro: ${c.turn() === 'w' ? 'valkea' : 'musta'}${c.inCheck() ? ' (shakissa)' : ''}.`);
  return L;
}

/** Engine lines of a stored position in SAN, at most 3, best first. */
export function engineLines(a: GameAnalysis, ply: number, len = 8): string[] {
  const p = a.plies[ply - 1];
  const pos = a.positions[ply - 1];
  if (!p || !pos) return [];
  return pos.lines.slice(0, 3).map((l) => `${formatScore(l.s)} ${numbered(p.fenBefore, l.pv.slice(0, len))}`);
}

/** UCI line as "12.Nf3 Nc6 13.d4" (no space after the number, as the answers are asked to write). */
export function numbered(fen: string, uci: string[]): string {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of uci) {
    let m;
    try {
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    } catch {
      break;
    }
    const n = c.moveNumber() - (m.color === 'b' ? 1 : 0);
    out.push(m.color === 'w' ? `${n}.${m.san}` : out.length ? m.san : `${n}...${m.san}`);
  }
  return out.join(' ');
}

/** Moves the engine or the game backs: "w12:Nf3" keys (numbered) and bare SANs (anywhere). */
export interface FactMoves {
  keyed: Set<string>;
  bare: Set<string>;
}

const strip = (s: string) => s.replace(/[+#!?]/g, '');
export const moveKey = (num: number, c: Color, san: string) => `${c}${num}:${strip(san)}`;

/** Every move in the game and in every stored engine line, with its move number. */
export function factMoves(a: GameAnalysis): FactMoves {
  const keyed = new Set<string>();
  const bare = new Set<string>();
  const add = (fen: string, uci: string[]) => {
    const c = new Chess(fen);
    for (const u of uci) {
      try {
        const color = c.turn();
        const num = c.moveNumber();
        const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
        keyed.add(moveKey(num, color, m.san));
        bare.add(strip(m.san));
      } catch {
        break;
      }
    }
  };
  for (const p of a.plies) {
    add(p.fenBefore, [p.uci]);
    for (const l of a.positions[p.ply - 1]?.lines ?? []) add(p.fenBefore, l.pv.slice(0, 10));
  }
  return { keyed, bare };
}

/** The user's biggest leaks as one context line for the AI, or '' without data. */
export function leakFacts(games: StoredGame[]): string {
  const top = leaks(games).slice(0, 3);
  if (!top.length) return '';
  return 'Suurimmat pistevuodot (virhetyypit, voittomahdollisuutta menetetty per peli): ' + top.map((l) => `${TYPE_INFO[l.type].title} ${l.perGame.toFixed(1)} %-yks. (${l.n} kertaa)`).join('; ') + '.';
}
