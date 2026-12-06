// Small board model + tactical motif detection used by the coach.
import { Chess, type Square } from 'chess.js';

export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export interface P {
  type: PieceType;
  color: Color;
}
export type Board = (P | null)[]; // index = rank*8 + file, rank 0 = '1'

export const VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

export const NAME: Record<PieceType, { nom: string; gen: string; part: string }> = {
  p: { nom: 'sotilas', gen: 'sotilaan', part: 'sotilasta' },
  n: { nom: 'ratsu', gen: 'ratsun', part: 'ratsua' },
  b: { nom: 'lähetti', gen: 'lähetin', part: 'lähettiä' },
  r: { nom: 'torni', gen: 'tornin', part: 'tornia' },
  q: { nom: 'kuningatar', gen: 'kuningattaren', part: 'kuningatarta' },
  k: { nom: 'kuningas', gen: 'kuninkaan', part: 'kuningasta' },
};

export const sqIndex = (sq: string) => (sq.charCodeAt(1) - 49) * 8 + (sq.charCodeAt(0) - 97);
export const sqName = (i: number) => String.fromCharCode(97 + (i % 8)) + String.fromCharCode(49 + Math.floor(i / 8));
export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');

export function parseFen(fen: string): Board {
  const b: Board = new Array(64).fill(null);
  const rows = fen.split(' ')[0].split('/');
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of rows[r]) {
      if (/\d/.test(ch)) f += +ch;
      else {
        const color: Color = ch === ch.toUpperCase() ? 'w' : 'b';
        b[(7 - r) * 8 + f] = { type: ch.toLowerCase() as PieceType, color };
        f++;
      }
    }
  }
  return b;
}

const KNIGHT = [
  [1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1],
];
const KING = [
  [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1],
];
const ROOK_DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
];
const BISHOP_DIRS = [
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

/** Squares attacked by the piece standing on `i`. */
export function attacksFrom(b: Board, i: number): number[] {
  const p = b[i];
  if (!p) return [];
  const f = i % 8;
  const r = Math.floor(i / 8);
  const out: number[] = [];
  const add = (df: number, dr: number) => {
    const nf = f + df;
    const nr = r + dr;
    if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) out.push(nr * 8 + nf);
  };
  if (p.type === 'p') {
    const d = p.color === 'w' ? 1 : -1;
    add(-1, d);
    add(1, d);
  } else if (p.type === 'n') KNIGHT.forEach(([a, c]) => add(a, c));
  else if (p.type === 'k') KING.forEach(([a, c]) => add(a, c));
  else {
    const dirs = p.type === 'r' ? ROOK_DIRS : p.type === 'b' ? BISHOP_DIRS : [...ROOK_DIRS, ...BISHOP_DIRS];
    for (const [df, dr] of dirs) {
      let nf = f + df;
      let nr = r + dr;
      while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
        const j = nr * 8 + nf;
        out.push(j);
        if (b[j]) break;
        nf += df;
        nr += dr;
      }
    }
  }
  return out;
}

export function attackersOf(b: Board, target: number, by: Color): number[] {
  const res: number[] = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (p && p.color === by && attacksFrom(b, i).includes(target)) res.push(i);
  }
  return res;
}

export function material(b: Board, c: Color): number {
  let s = 0;
  for (const p of b) if (p && p.color === c && p.type !== 'k') s += VALUE[p.type];
  return s;
}

export function pieceCount(b: Board): number {
  return b.filter((p) => p && p.type !== 'k' && p.type !== 'p').length;
}

/** Pieces of colour `c` that are en prise: undefended & attacked, or attacked by a cheaper piece. */
export function hangingPieces(b: Board, c: Color): { sq: number; p: P }[] {
  const res: { sq: number; p: P }[] = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || p.color !== c || p.type === 'k') continue;
    const att = attackersOf(b, i, other(c));
    if (!att.length) continue;
    const def = attackersOf(b, i, c);
    const cheapest = Math.min(...att.map((a) => VALUE[b[a]!.type]));
    if (!def.length || cheapest < VALUE[p.type]) res.push({ sq: i, p });
  }
  return res;
}

export interface Motif {
  kind: 'fork' | 'pin' | 'skewer' | 'discovered' | 'doubleCheck' | 'mateThreat';
  text: string;
}

/** Tactical motifs created by the piece that just moved to `to` (position is AFTER the move). */
export function motifsAfterMove(fenAfter: string, from: string, to: string): Motif[] {
  const b = parseFen(fenAfter);
  const ti = sqIndex(to);
  const piece = b[ti];
  if (!piece) return [];
  const me = piece.color;
  const opp = other(me);
  const out: Motif[] = [];

  // Fork: one piece attacks two or more valuable / loose targets
  const targets = attacksFrom(b, ti)
    .map((j) => ({ j, p: b[j] }))
    .filter((x) => x.p && x.p.color === opp)
    .filter((x) => {
      const t = x.p!;
      if (t.type === 'k') return true;
      if (t.type === 'p') return false;
      return VALUE[t.type] > VALUE[piece.type] || attackersOf(b, x.j, opp).length === 0;
    });
  const safe = attackersOf(b, ti, opp).length === 0 || piece.type === 'p' ||
    attackersOf(b, ti, opp).every((a) => VALUE[b[a]!.type] >= VALUE[piece.type]);
  if (targets.length >= 2 && safe) {
    out.push({
      kind: 'fork',
      text: `haarukka: ${NAME[piece.type].nom} uhkaa ${joinFi(targets.map((t) => NAME[t.p!.type].part))}`,
    });
  }

  // Pins & skewers along lines for sliders
  if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
    const dirs = piece.type === 'r' ? ROOK_DIRS : piece.type === 'b' ? BISHOP_DIRS : [...ROOK_DIRS, ...BISHOP_DIRS];
    const f0 = ti % 8;
    const r0 = Math.floor(ti / 8);
    for (const [df, dr] of dirs) {
      const hits: { j: number; p: P }[] = [];
      let nf = f0 + df;
      let nr = r0 + dr;
      while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8 && hits.length < 2) {
        const j = nr * 8 + nf;
        if (b[j]) hits.push({ j, p: b[j]! });
        nf += df;
        nr += dr;
      }
      if (hits.length < 2 || hits[0].p.color !== opp || hits[1].p.color !== opp) continue;
      const [a, c] = hits;
      if (a.p.type === 'k' || (a.p.type === 'q' && VALUE[c.p.type] < 9)) {
        if (c.p.type !== 'p') out.push({ kind: 'skewer', text: `vartaus: ${NAME[a.p.type].nom} joutuu väistämään ja ${NAME[c.p.type].nom} jää lyötäväksi` });
      } else if (c.p.type === 'k') {
        out.push({ kind: 'pin', text: `kiinnitys: ${NAME[a.p.type].nom} ei voi liikkua, koska kuningas on sen takana` });
      } else if (VALUE[c.p.type] > VALUE[a.p.type] && VALUE[c.p.type] > VALUE[piece.type]) {
        out.push({ kind: 'pin', text: `kiinnitys: ${NAME[a.p.type].nom} on kiinnitetty ${NAME[c.p.type].gen} eteen` });
      }
    }
  }

  // Discovered / double check
  const kingSq = b.findIndex((p) => p && p.type === 'k' && p.color === opp);
  if (kingSq >= 0) {
    const checkers = attackersOf(b, kingSq, me);
    if (checkers.length >= 2) out.push({ kind: 'doubleCheck', text: 'kaksoisshakki' });
    else if (checkers.length === 1 && checkers[0] !== ti) out.push({ kind: 'discovered', text: 'paljastettu shakki' });
  }
  void from;
  return out;
}

/** "your <piece>" in the genitive, for "… hyökkää kuningattaresi kimppuun" */
export const POSS: Record<PieceType, string> = {
  p: 'sotilaasi', n: 'ratsusi', b: 'lähettisi', r: 'tornisi', q: 'kuningattaresi', k: 'kuninkaasi',
};

export interface Battery {
  slider: PieceType;
  sliderSq: string;
  blocker: PieceType;
  blockerSq: string;
  target: PieceType;
  targetSq: string;
}

/**
 * Discovered-attack set-ups made by the line piece that just moved to `to` (position AFTER the move): it now aims at
 * a valuable enemy piece through exactly one of its own pieces, so moving that piece away uncovers the attack.
 */
export function discoveredThreats(fenAfter: string, to: string): Battery[] {
  const b = parseFen(fenAfter);
  const ti = sqIndex(to);
  const s = b[ti];
  if (!s || (s.type !== 'b' && s.type !== 'r' && s.type !== 'q')) return [];
  const opp = other(s.color);
  const dirs = s.type === 'r' ? ROOK_DIRS : s.type === 'b' ? BISHOP_DIRS : [...ROOK_DIRS, ...BISHOP_DIRS];
  const out: Battery[] = [];
  for (const [df, dr] of dirs) {
    const hits: number[] = [];
    let nf = (ti % 8) + df;
    let nr = Math.floor(ti / 8) + dr;
    while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8 && hits.length < 2) {
      if (b[nr * 8 + nf]) hits.push(nr * 8 + nf);
      nf += df;
      nr += dr;
    }
    if (hits.length < 2) continue;
    const [bl, tg] = hits.map((j) => b[j]!);
    if (bl.color !== s.color || bl.type === 'k' || tg.color !== opp) continue;
    const worth = tg.type === 'k' || (VALUE[tg.type] >= 5 && VALUE[tg.type] >= VALUE[s.type]) ||
      (tg.type !== 'p' && attackersOf(b, hits[1], opp).length === 0);
    if (!worth) continue;
    // the blocker must be able to step off the line, else nothing is uncovered (a pawn pushed along a file still blocks)
    const between = new Set<string>();
    for (let f = (ti % 8) + df, r = Math.floor(ti / 8) + dr; r * 8 + f !== hits[1]; f += df, r += dr) between.add(sqName(r * 8 + f));
    const fields = fenAfter.split(' ');
    fields[1] = s.color;
    fields[3] = '-';
    let leaves = false;
    try {
      leaves = new Chess(fields.join(' '), { skipValidation: true })
        .moves({ square: sqName(hits[0]) as Square, verbose: true })
        .some((mv) => !between.has(mv.to));
    } catch {
      leaves = false;
    }
    if (leaves) out.push({ slider: s.type, sliderSq: to, blocker: bl.type, blockerSq: sqName(hits[0]), target: tg.type, targetSq: sqName(hits[1]) });
  }
  return out;
}

export function joinFi(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' ja ' + items[items.length - 1];
}

/** Plays UCI moves from fen; returns SAN list (stops at first illegal move). */
export function uciLineToSan(fen: string, uci: string[], max = 99): string[] {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of uci.slice(0, max)) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
      out.push(m.san);
    } catch {
      break;
    }
  }
  return out;
}

/** Formats a SAN line with move numbers, e.g. "12. Nf3 Nc6 13. Bb5" or "12... Nc6 13. Bb5". */
export function formatLine(fen: string, san: string[]): string {
  const parts = fen.split(' ');
  let white = parts[1] === 'w';
  let num = +parts[5] || 1;
  const out: string[] = [];
  san.forEach((s, i) => {
    if (white) out.push(`${num}. ${s}`);
    else out.push(i === 0 ? `${num}... ${s}` : s);
    if (!white) num++;
    white = !white;
  });
  return out.join(' ');
}

export interface MaterialSwing {
  swing: number; // change in (me - opp) material after the line
  firstGain?: { ply: number; san: string; piece: PieceType }; // first capture by the side to move
}

/** Follows `uci` from `fen` for up to `plies` and measures material change for colour `me`. */
export function materialSwing(fen: string, uci: string[], me: Color, plies = 6): MaterialSwing {
  const c = new Chess(fen);
  const start = parseFen(fen);
  const base = material(start, me) - material(start, other(me));
  let firstGain: MaterialSwing['firstGain'];
  let n = 0;
  // Don't stop in the middle of a capture sequence: keep going (a few plies max) while captures continue
  for (const u of uci) {
    if (n >= plies + 4) break;
    if (n >= plies) {
      const next = c.get(u.slice(2, 4) as Square);
      if (!next) break;
    }
    let m;
    try {
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    } catch {
      break;
    }
    if (m.captured && !firstGain && n % 2 === 0) firstGain = { ply: n, san: m.san, piece: m.captured as PieceType };
    n++;
  }
  const b = parseFen(c.fen());
  const now = material(b, me) - material(b, other(me));
  return { swing: now - base, firstGain };
}

/** Like materialSwing, plus how many plies of the line it takes before the material balance stops changing. */
export function materialSettle(fen: string, uci: string[], me: Color, plies = 12): { swing: number; at: number } {
  const c = new Chess(fen);
  const diff = () => {
    const b = parseFen(c.fen());
    return material(b, me) - material(b, other(me));
  };
  const base = diff();
  const seq = [base];
  for (const u of uci.slice(0, plies + 4)) {
    if (seq.length > plies && !c.get(u.slice(2, 4) as Square)) break;
    try {
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    } catch {
      break;
    }
    seq.push(diff());
  }
  const last = seq[seq.length - 1];
  let at = seq.length - 1;
  while (at > 0 && seq[at - 1] === last) at--;
  return { swing: last - base, at };
}

export function isSquare(s: string): s is Square {
  return /^[a-h][1-8]$/.test(s);
}
