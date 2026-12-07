// Why a move was good or bad, written from the engine's own lines: every claim is checked against them.
// Moves in the text are links: pointing at one shows it on the board.
import { Chess, type Move } from 'chess.js';
import { mateScoreFor, type Cls, type GameAnalysis, type PlyAnalysis, type PositionEval } from './analysis';
import { NAME, POSS, VALUE, attackersOf, attacksFrom, joinFi, material, other, parseFen, sqIndex, sqName, type Board, type Color, type PieceType } from './chessutil';

export type ArrowColor = 'green' | 'red' | 'blue';
export const ARROW_RGBA: Record<ArrowColor, string> = {
  green: 'rgba(62, 138, 48, 0.9)',
  red: 'rgba(214, 58, 46, 0.85)',
  blue: 'rgba(52, 98, 163, 0.8)',
};

/** A piece of the text; `ref` links it to a move: A1… = the engine's line after the played move, B1… = the best line instead of it. */
export interface ExplainPart {
  t: string;
  ref?: string;
}

/** A move with the evaluations before and after it; `prev`: the move before it, when known. */
export interface Explained {
  p: PlyAnalysis;
  before?: PositionEval;
  after?: PositionEval;
  prev?: PlyAnalysis;
}

export interface RefView {
  fen: string;
  from: string;
  to: string;
  color: ArrowColor;
}

/** Board to show while the user points at a linked phrase: the position after that move, the move drawn as an arrow. */
export function resolveRef({ p, before, after }: Explained, ref: string): RefView | null {
  const isA = ref[0] === 'A';
  const s = walk(isA ? p.fenAfter : p.fenBefore, (isA ? after : before)?.lines[0]?.pv ?? [])[Number(ref.slice(1)) - 1];
  return s ? { fen: s.after, from: s.m.from, to: s.m.to, color: !isA ? 'green' : s.m.color === p.color ? 'blue' : 'red' } : null;
}

export interface ShowStep extends RefView {
  san: string;
  /** pieces that the moved one now attacks, when that is the point of the move */
  hits: string[];
}

/** The explanation in two halves, why the move was bad and what was better, each with the moves that show it on the board. */
export function lesson(x: Explained, you?: Color): Record<'bad' | 'good', { text: string; steps: ShowStep[] }> {
  const parts = explain(x, you);
  const k = parts.findIndex((q) => q.ref?.[0] === 'B');
  const text = parts.map((q) => q.t).join('');
  const head = k < 0 ? text : parts.slice(0, k).map((q) => q.t).join('');
  const cut = k < 0 ? text.length : head.lastIndexOf('. ') + 1 && head.lastIndexOf('. ') + 2;
  const half = (side: 'A' | 'B', t: string, e: PositionEval | undefined, mater: Color) => {
    const mate = e?.lines[0] ? mateScoreFor(e.lines[0].s, mater) : null;
    const refs = parts.filter((q) => q.ref?.[0] === side).map((q) => Number(q.ref!.slice(1)));
    const far = Math.max(0, ...refs);
    // a short mate is played to the end, otherwise up to the last move the text mentions
    const n = mate !== null && mate > 0 && mate <= 3 ? mate * 2 - 1 : far > 5 ? 1 : far;
    const line = walk(side === 'A' ? x.p.fenAfter : x.p.fenBefore, e?.lines[0]?.pv ?? []).slice(0, n);
    const steps = line.map((s, i): ShowStep => ({
      ...resolveRef(x, `${side}${i + 1}`)!,
      // in the better line only the mover's own moves are green
      ...(side === 'B' && s.m.color !== x.p.color ? { color: 'blue' as const } : {}),
      san: s.m.san,
      hits: i === 0 && n === 1 && /uhkaa|uhannut/.test(t) && !/mattia/.test(t) ? targets(parseFen(s.after), sqIndex(s.m.to)).slice(0, 3).map((q) => sqName(q.sq)) : [],
    }));
    return { text: t.trim(), steps };
  };
  return { bad: half('A', text.slice(0, cut), x.after, other(x.p.color)), good: half('B', text.slice(cut), x.before, x.p.color) };
}

// ---------------------------------------------------------------- engine lines

interface Step {
  m: Move;
  before: string;
  after: string;
}

/** The line's moves (about 12 plies; an exchange still going on is played out). */
function walk(fen: string, uci: string[]): Step[] {
  const c = new Chess(fen);
  const out: Step[] = [];
  for (const u of uci) {
    const before = c.fen();
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      if (out.length >= 12 && !m.captured) break;
      out.push({ m, before, after: c.fen() });
    } catch {
      break;
    }
  }
  return out;
}

interface Win {
  /** index of the capture (or promotion) in the line */
  i: number;
  piece: PieceType;
  sq: string;
  captured: boolean;
}

/** What a line does to the material of `side`, compared with the position before the move (`base`). */
function outcome(line: Step[], start: string, base: number, side: Color): { net: number; won?: Win } {
  const bal = (fen: string) => {
    const b = parseFen(fen);
    return material(b, side) - material(b, other(side)) - base;
  };
  const seq = [bal(start), ...line.map((s) => bal(s.after))];
  let net = seq[seq.length - 1];
  // the line may stop in the middle of an exchange: the last piece that took something can still be taken back
  const end = line[line.length - 1];
  if (end?.m.captured && threatened(parseFen(end.after), sqIndex(end.m.to))) {
    const was = seq[seq.length - 2];
    const v = VALUE[(end.m.promotion ?? end.m.piece) as PieceType];
    net = end.m.color === side ? Math.min(net, Math.max(was, net - v)) : Math.max(net, Math.min(was, net + v));
  }
  for (const [i, s] of line.entries()) {
    if (s.m.color !== side || (!s.m.captured && !s.m.promotion)) continue;
    // for good: nothing later in the line gives it back; and more than taking back what was just lost
    if (Math.min(...seq.slice(i + 1)) <= Math.max(seq[i], 0)) continue;
    if (i === line.length - 1 && attackersOf(parseFen(s.after), sqIndex(s.m.to), other(side)).length) continue;
    return { net, won: { i, piece: (s.m.captured ?? s.m.promotion) as PieceType, sq: s.m.to, captured: !!s.m.captured } };
  }
  return { net };
}

/** Can the other side take the piece on `i` with profit? */
function threatened(b: Board, i: number): boolean {
  const x = b[i];
  if (!x || x.type === 'k') return false;
  const own = attackersOf(b, i, x.color).length;
  const att = attackersOf(b, i, other(x.color)).filter((a) => b[a]!.type !== 'k' || !own);
  return att.length > 0 && (!own || Math.min(...att.map((a) => VALUE[b[a]!.type])) < VALUE[x.type]);
}

/** Pieces that the one on `i` attacks and that can't just stay there: the king, loose pieces and more valuable ones. */
function targets(b: Board, i: number): { sq: number; type: PieceType }[] {
  const x = b[i]!;
  return attacksFrom(b, i)
    .filter((j) => b[j] && b[j]!.color !== x.color && b[j]!.type !== 'p')
    .filter((j) => b[j]!.type === 'k' || VALUE[b[j]!.type] > VALUE[x.type] || !attackersOf(b, j, b[j]!.color).length)
    .map((j) => ({ sq: j, type: b[j]!.type }))
    .sort((p, q) => VALUE[q.type] - VALUE[p.type]);
}

/** Would the side that just moved mate at once if it could move again? */
function threatensMate(fen: string): boolean {
  if (new Chess(fen).inCheck()) return false;
  const f = fen.split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w';
  f[3] = '-';
  try {
    return new Chess(f.join(' ')).moves().some((m) => m.endsWith('#'));
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Finnish

const WITH: Record<PieceType, string> = { k: 'kuninkaalla', q: 'kuningattarella', r: 'tornilla', b: 'lähetillä', n: 'ratsulla', p: 'sotilaalla' };
const FOR: Record<PieceType, string> = { k: 'kuninkaaseen', q: 'kuningattareen', r: 'torniin', b: 'lähettiin', n: 'ratsuun', p: 'sotilaaseen' };
const PLURAL: Record<PieceType, string> = { k: 'kuninkaat', q: 'kuningattaret', r: 'tornit', b: 'lähetit', n: 'ratsut', p: 'sotilaat' };
const BECOME: Record<string, string> = { q: 'kuningattareksi', r: 'torniksi', b: 'lähetiksi', n: 'ratsuksi' };
const POSS_PART: Record<PieceType, string> = { k: 'kuningastasi', q: 'kuningatartasi', r: 'torniasi', b: 'lähettiäsi', n: 'ratsuasi', p: 'sotilastasi' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The words for one side: "sinä", "vastustaja", or the colour when nobody in the game is the user. */
function person(c: Color, you?: Color) {
  const me = c === you;
  const nom = you ? 'vastustaja' : c === 'w' ? 'valkea' : 'musta';
  const gen = you ? 'vastustajan' : c === 'w' ? 'valkean' : 'mustan';
  return {
    me,
    /** "voit" / "vastustaja voi" */
    verb: (mine: string, theirs: string) => (me ? mine : `${nom} ${theirs}`),
    /** the same when the side has just been mentioned: "et" / "hän ei" */
    again: (mine: string, theirs: string) => (me ? mine : `${you ? 'hän' : nom} ${theirs}`),
    gen: me ? 'sinun' : gen,
    /** "tornisi" / "vastustajan torni" */
    piece: (t: PieceType) => (me ? POSS[t] : `${gen} ${NAME[t].nom}`),
    /** "torniasi" / "vastustajan tornia" */
    part: (t: PieceType) => (me ? POSS_PART[t] : `${gen} ${NAME[t].part}`),
    own: (mine: string, theirs: string) => (me ? mine : `${gen} ${theirs}`),
  };
}

type Took = { to: string; captured?: string };
interface Say {
  /** case of the object */
  obj: 'nom' | 'gen';
  you?: Color;
  /** the move before the line's first one */
  prev?: Took;
  /** the captured piece has just been mentioned */
  it?: boolean;
  safe?: boolean;
}

const isRetake = (m: Move, prev?: Took) => !!m.captured && !!prev?.captured && prev.to === m.to;
/** An even trade: the capture is answered by taking a piece of the same value back. */
const isTrade = (line: Step[], i: number) => {
  const m = line[i].m;
  const r = line[i + 1]?.m;
  return !!m.captured && !!r?.captured && r.to === m.to && !m.promotion && VALUE[m.captured as PieceType] === VALUE[m.piece as PieceType];
};

/** Move `i` of a line as an infinitive phrase: "siirtää torni(n) ruutuun h6". */
function doing(line: Step[], i: number, { obj, you, prev, it, safe }: Say): string {
  const m = line[i].m;
  const t = m.piece as PieceType;
  const word = (nom: string, gen: string) => (obj === 'nom' ? nom : gen);
  if (m.san.includes('#')) return `tehdä ${word('matti', 'matin')} ${m.san.startsWith('O-O') ? 'linnoittautumalla' : `${WITH[t]} ruudussa ${m.to}`}`;
  const check = m.san.includes('+') ? ` ja antaa ${m.captured ? 'samalla ' : ''}${word('shakki', 'shakin')}` : '';
  if (m.san.startsWith('O-O')) return `linnoittautua ${m.san.startsWith('O-O-O') ? 'pitkälle' : 'lyhyelle'} puolelle${check}`;
  if (m.captured) {
    const x = m.captured as PieceType;
    // of two pieces that could take, name the one that does
    const by = `${/^[RNBQ][a-h1-8]{1,2}x/.test(m.san) ? `ruudun ${m.from} ` : ''}${WITH[t]}`;
    const promo = m.promotion ? ` ja korottaa ${NAME.p[obj]} ${BECOME[m.promotion]}` : '';
    const what = it ? word('se', 'sen') : you && m.color !== you ? POSS[x] : NAME[x][obj];
    if (m.flags.includes('e')) return `lyödä ${what} ohestalyönnillä${check}`;
    if (it) return `lyödä ${what} ${by}${promo}${check}`;
    if (isRetake(m, line[i - 1]?.m ?? prev)) return `lyödä takaisin ${by}${promo}${check}`;
    if (isTrade(line, i)) return `vaihtaa ${x === t ? PLURAL[t] : `${NAME[t][obj]} ${FOR[x]}`} ruudussa ${m.to}`;
    return `lyödä ${by} ${what} ruudussa ${m.to}${promo}${check}`;
  }
  if (m.promotion) return `korottaa ${NAME.p[obj]} ${BECOME[m.promotion]} ruudussa ${m.to}${check}`;
  const from = /^[RNBQ][a-h1-8]{1,2}[a-h][1-8]/.test(m.san) ? ` ruudusta ${m.from}` : '';
  return `siirtää ${NAME[t][obj]}${from}${safe ? ' turvaan' : ''} ruutuun ${m.to}${check}`;
}

const worth = (n: number) => (n === 1 ? 'sotilaan verran materiaalia' : n >= 5 ? 'paljon materiaalia' : `materiaalia noin ${n} sotilaan arvosta`);

/** The pieces hit by a double attack that the line shows to work: "kuningastasi ja torniasi". */
function fork(line: Step[], won: Win | undefined, you?: Color): string | null {
  if (!won?.captured || won.i !== 2) return null;
  const [a, , c] = line;
  if (c.m.from !== a.m.to) return null;
  const x = targets(parseFen(a.after), sqIndex(a.m.to));
  return x.some((t) => sqIndex(won.sq) === t.sq) ? both(x, other(a.m.color), you) : null;
}
function both(x: { type: PieceType }[], victim: Color, you?: Color): string | null {
  const list = x.slice(0, 3).map((t) => (victim === you ? POSS_PART[t.type] : NAME[t.type].part));
  return list.length < 2 || new Set(list).size < list.length ? null : joinFi(list);
}

/** What a quiet move threatens: "mattia", "torniasi". */
function threat(s: Step, you?: Color): string | null {
  if (s.m.san.includes('+')) return null;
  if (threatensMate(s.after)) return 'mattia';
  const b = parseFen(s.after);
  const to = sqIndex(s.m.to);
  const was = s.m.piece === 'p' ? [] : targets(parseFen(s.before), sqIndex(s.m.from)).map((t) => t.sq);
  if (s.m.captured || threatened(b, to)) return null;
  const all = targets(b, to).filter((q) => q.type !== 'k');
  const t = all.find((q) => !was.includes(q.sq));
  return t ? (all.length > 1 && both(all, other(s.m.color), you)) || person(other(s.m.color), you).part(t.type) : null;
}

/** Can the piece won at `won` be pointed at on the board the reader sees, i.e. does it stand there after the line's first move? */
function plain(line: Step[], won: Win): boolean {
  if (won.i === 0) return true;
  const m = line[won.i].m;
  if (!won.captured) return line.slice(0, won.i).every((s) => !s.m.promotion);
  const x = parseFen(line[0].after)[sqIndex(won.sq)];
  return !isRetake(m, line[won.i - 1].m) && !isTrade(line, won.i) && !!x && x.color !== m.color && x.type === won.piece;
}

// ---------------------------------------------------------------- the text

const GOODISH = new Set<Cls>(['best', 'book', 'forced', 'brilliant', 'great', 'excellent', 'good']);

/** `you`: the user's colour. Links are written as <A1>…</A1> and split into parts at the end. */
export function explain(x: Explained, you?: Color): ExplainPart[] {
  return split(GOODISH.has(x.p.cls) ? praise(x, you) : critique(x, you));
}
/** The game move at `ply` (1-based) with the engine's lines around it. */
export const gameMove = (a: GameAnalysis, ply: number): Explained => ({ p: a.plies[ply - 1], before: a.positions[ply - 1], after: a.positions[ply], prev: a.plies[ply - 2] });
export const explainText = (x: Explained, you?: Color) => explain(x, you).map((q) => q.t).join('');

/** Does the engine's score agree that `side` wins this much material? (`base`: its balance before) */
function backed(e: PositionEval | undefined, side: Color, base: number, n: number, need = n * 0.5 - 0.3): boolean {
  const s = e?.lines[0]?.s;
  if (!s || s.mate !== undefined || s.cp === undefined) return !!s;
  return (side === 'w' ? s.cp : -s.cp) / 100 - base >= need;
}

function setup({ p, before, after, prev }: Explained) {
  const start = parseFen(p.fenBefore);
  const base = material(start, p.color) - material(start, other(p.color));
  const A = walk(p.fenAfter, after?.lines[0]?.pv ?? []);
  const bestPv = before?.lines[0]?.pv ?? [];
  const B = bestPv[0] && bestPv[0] !== p.uci ? walk(p.fenBefore, bestPv) : [];
  return {
    start,
    base,
    end: parseFen(p.fenAfter),
    A,
    B,
    played: new Chess(p.fenBefore).move({ from: p.uci.slice(0, 2), to: p.uci.slice(2, 4), promotion: p.uci[4] || 'q' }),
    last: prev && { to: prev.uci.slice(2, 4), captured: prev.san.includes('x') ? 'x' : undefined },
    /** material for the mover after the played move / after the best one */
    gainA: outcome(A, p.fenAfter, base, p.color),
    lossA: outcome(A, p.fenAfter, -base, other(p.color)),
    gainB: outcome(B, p.fenBefore, base, p.color),
  };
}

/** What the first moves of a line do to the king of `c`, while the other side has a queen to attack it with. */
function kingIn(line: Step[], c: Color) {
  const near = line.slice(0, 9);
  const queen = (n: number) => !!(line[n] ?? line[line.length - 1])?.after.split(' ')[0].includes(c === 'w' ? 'q' : 'Q');
  const king = line.slice(0, 6).find((q) => q.m.color === c && q.m.piece === 'k');
  return {
    checks: queen(8) && !near.some((q) => q.m.promotion) ? near.filter((q) => q.m.color !== c && /[+#]/.test(q.m.san)).length : 0,
    queen: queen(5),
    walks: !!king && !king.m.san.startsWith('O-O'),
  };
}

function critique(x: Explained, you?: Color): string {
  const { p, before, after } = x;
  const me = person(p.color, you);
  const opp = person(other(p.color), you);
  const { start, base, end, A, B, played, last, lossA, gainB } = setup(x);
  const out: string[] = [];
  const can = cap(opp.verb('voit', 'voi'));
  /** link to a move of the opponent's best line */
  const a = (i: number, obj: 'nom' | 'gen', o: Partial<Say> = {}) => `<A${i + 1}>${doing(A, i, { obj, you, prev: played, ...o })}</A${i + 1}>`;
  const first = A[0]?.m;
  const loss = lossA.net;
  /** what the best move would have cost anyway, if the score agrees */
  const anyway = gainB.net < 0 && !backed(before, other(p.color), -base, -gainB.net, -gainB.net * 0.7) ? 0 : gainB.net;
  const better = B.length ? anyway + loss : 0;
  const mated = after?.lines[0] ? mateScoreFor(after.lines[0].s, other(p.color)) : null;
  /** the mate the best move would have led to (negative: the mover was being mated) */
  const mate = before?.lines[0] ? mateScoreFor(before.lines[0].s, p.color) : null;
  const losing = loss >= 1 && better >= 1 && !!first && backed(after, other(p.color), -base, loss);
  const win = lossA.won && lossA.won.i <= 8 ? lossA.won : undefined;
  const gain = better >= 1 && gainB.net >= 1 && !isRetake(B[0].m, last) && backed(before, p.color, base, gainB.net);
  /** the best move simply takes something that the other side can't win back */
  const free = !losing && !!B[0]?.m.captured && !played.captured && !isRetake(B[0].m, last) && gainB.net >= 0 && B[1]?.m.to !== B[0].m.to && !threatened(parseFen(B[0].after), sqIndex(B[0].m.to));
  /** the opponent's first capture: what it takes, and how the captures on that square add up */
  const took = first?.captured ? (first.captured as PieceType) : null;
  const ex: PieceType[] = [];
  for (const q of A) {
    if (!q.m.captured || q.m.to !== first.to) break;
    ex.push(q.m.captured as PieceType);
  }
  const back = ex.length === 2 ? ex[1] : null;
  const deal = ex.reduce((n, t, i) => n + (i % 2 ? -VALUE[t] : VALUE[t]), 0);
  const got = played.captured as PieceType | undefined;
  const known = deal - (got ? VALUE[got] : 0);
  const wrongPiece = isRetake(played, last) && !!B.length && isRetake(B[0].m, last);
  /** the piece lost at once; `from`: where it stood before the move */
  let lost: { sq: number; type: PieceType; from: number } | null = null;
  const total = (said: number) => {
    // past the first piece the rest of a lost game adds up to odd numbers
    if (loss < said || (said < 3 && loss > said)) out.push(`Yhteensä ${me.verb('menetät', 'menettää')} ${worth(loss)}.`);
  };

  if (new Chess(p.fenAfter).isStalemate()) out.push('Siirto johti pattiin, joten peli päättyi tasapeliin.');
  else if (mated !== null && mated > 0 && first) {
    if (mated === 1) out.push(`${can} nyt ${a(0, 'gen')}.`);
    else out.push(`${can} nyt pakottaa matin${mated <= 8 ? ` ${mated} siirrolla` : ''}. ${opp.me ? 'Ensin kannattaa' : `${you ? 'Hänen' : cap(opp.gen)} kannattaa ensin`} ${a(0, 'nom')}.`);
  } else if (losing && took && known >= 1) {
    const sq = first.flags.includes('e') ? first.to[0] + first.from[1] : first.to;
    const i = sqIndex(sq);
    const moved = i === sqIndex(played.to);
    const tail = back ? `, ja ${me.verb('saat', 'saa')} tilalle vain ${NAME[back].gen}` : '';
    lost = { sq: i, type: took, from: moved ? sqIndex(played.from) : i };
    if (moved && got) out.push(`Lyönti ei kannata: ${me.verb('saat', 'saa')} ${NAME[got].gen}, mutta ${opp.verb('voit', 'voi')} ${a(0, 'gen', { prev: undefined })}${tail}.`);
    else {
      const where = `${cap(me.piece(took))} ruudussa ${sq}`;
      if (moved) out.push(`${cap(me.piece(took))} ei ole turvassa ruudussa ${sq}.`);
      else if (threatened(start, i)) out.push(`${where} oli uhattuna, mutta ${me.again('et', 'ei')} pelastanut sitä.`);
      else if (attackersOf(start, i, p.color).includes(sqIndex(played.from)) && !attackersOf(end, i, p.color).includes(sqIndex(played.to)))
        out.push(`${where} jäi ilman riittävää suojaa, kun ${NAME[played.piece as PieceType].nom} siirtyi.`);
      else if (attackersOf(start, i, p.color).length > attackersOf(end, i, p.color).length) out.push(`${where} jäi ilman riittävää suojaa.`);
      else out.push(`${where} jäi lyötäväksi.`);
      out.push(`${can} ${a(0, 'gen', { it: true })}${tail}.`);
    }
    total(known);
  } else if (losing) {
    const two = fork(A, win, you);
    const t = threat(A[0], you);
    const sure = `Parhaallakin puolustuksella ${me.verb('menetät', 'menettää')}`;
    if (two) {
      out.push(`${can} ${a(0, 'gen')}, jolloin ${NAME[first.piece as PieceType].nom} uhkaa yhtä aikaa ${two}.`);
      total(VALUE[win!.piece]);
    } else if (win?.i === 0) {
      out.push(`${can} nyt ${a(0, 'gen')}.`);
    } else if (win && t !== 'mattia' && plain(A, win)) {
      out.push(`${can} ensin ${a(0, 'gen')} ja ${win.i > 4 ? 'myöhemmin' : 'sitten'} ${a(win.i, 'gen')}.`);
      if (win.captured) total(VALUE[win.piece]);
    } else {
      out.push(`${can} ${a(0, 'gen')}${t ? `, mikä uhkaa ${t}` : ''}.`);
      out.push(`${sure} ${win?.captured && VALUE[win.piece] === loss ? NAME[win.piece].gen : worth(loss)}.`);
    }
  } else if (mate !== null && mate > 0 && mate <= 8 && B.length) {
    out.push(`${cap(me.verb('jätit', 'jätti'))} matin tekemättä.`);
  } else if (better >= 1 && !wrongPiece && isRetake(B[0].m, last)) {
    out.push(`${cap(me.verb('et', 'ei'))} lyönyt takaisin.`);
  } else if ((gain && (gainB.net >= 2 || B[0].m.captured)) || free) {
    out.push(`${cap(me.verb('jätit', 'jätti'))} ${loss <= -1 ? 'paremman' : 'hyvän'} tilaisuuden käyttämättä.`);
  } else {
    const gone = p.wpBefore >= 70 && p.wpAfter < 62;
    const wins = !wrongPiece && loss <= -1 && !!got && !isRetake(played, last);
    const even = wrongPiece
      ? `${me.verb('löit', 'löi')} takaisin väärällä nappulalla, ja `
      : loss >= 1
        ? ''
        : wins
          ? `${me.verb('voitat', 'voittaa')} materiaalia, mutta `
          : !took && !got && p.cls !== 'inaccuracy' && !A.some((q) => q.m.promotion)
            ? 'nappuloita ei häviä, mutta '
            : back || isRetake(first, played)
              ? 'vaihto menee tasan, mutta '
              : '';
    /** "asemasi" / "vastustajan asema", or "hänen asemansa" when the sentence already began with the opponent */
    const own = (mine: string, theirs: string, his: string) => (!me.me && you && (wrongPiece || wins) ? `hänen ${his}` : me.own(mine, theirs));
    const now = kingIn(A, p.color);
    const alt = kingIn(B, p.color);
    const king = () => (!me.me && you && (gone || p.cls === 'inaccuracy') ? 'hänen kuninkaansa' : own('kuninkaasi', 'kuningas', 'kuninkaansa'));
    const rights = (p.color === 'w' ? /[KQ]/ : /[kq]/).test(p.fenBefore.split(' ')[2]);
    const stuck = rights && !alt.walks && !played.san.startsWith('O-O') && (played.piece === 'k' || now.walks) && now.queen;
    const seen = !B.length
      ? ''
      : now.checks >= 2 && now.checks > alt.checks
        ? `${king()} joutuu hyökkäyksen kohteeksi`
        : stuck
          ? `${king()} ei pääse enää linnoittautumaan`
          : '';
    const worse = gone ? `${own('etusi', 'etu', 'etunsa')} katoaa` : seen && p.cls !== 'inaccuracy' ? '' : `${own('asemasi', 'asema', 'asemansa')} huononee${p.cls === 'inaccuracy' ? ' hieman' : ''}`;
    out.push(cap(`${even}${worse}${worse && seen ? ', ja ' : ''}${seen}.`));
    const queens = A.filter((q) => q.m.promotion).map((q) => q.m.color);
    if (queens.includes(other(p.color)))
      out.push(queens.includes(p.color) ? 'Molemmat ehtivät korottaa sotilaan.' : `${cap(opp.gen)} sotilas ehtii korottua.`.replace('Sinun sotilas', 'Sotilaasi'));
    if (first) {
      const t = threat(A[0], you);
      out.push(`${opp.me ? 'Paras vastauksesi' : `${cap(opp.gen)} paras vastaus`} on ${a(0, 'nom')}${t ? `, mikä uhkaa ${t}` : ''}.`);
    }
  }

  if (B.length) {
    const b = B[0].m;
    const now = parseFen(B[0].after);
    const to = sqIndex(b.to);
    const w = gain ? gainB.won : undefined;
    const link = (i: number, obj: 'nom' | 'gen', safe = false) => `<B${i + 1}>${doing(B, i, { obj, you, prev: last, safe })}</B${i + 1}>`;
    const two = fork(B, w, you);
    let why = '';
    let safe = false;
    if (mate !== null && mate > 0) why = mate === 1 ? '' : mate <= 8 ? `, mikä olisi johtanut mattiin ${mate} siirrolla` : ', mikä olisi johtanut varmaan voittoon';
    else if (mated !== null && mated > 0) why = mate === null ? ', mikä olisi estänyt matin' : -mate > mated ? ', mikä olisi viivyttänyt mattia' : '';
    else if (w?.i === 0 && w.captured && gainB.net === VALUE[w.piece]) why = attackersOf(start, to, other(p.color)).length ? '' : ', koska se oli suojaamatta';
    else if (two) why = `, jolloin ${NAME[b.piece as PieceType].nom} olisi uhannut yhtä aikaa ${two}`;
    else if (w && w.i > 0 && w.i <= 6 && plain(B, w) && (!w.captured || gainB.net < VALUE[w.piece] + 2)) why = `, minkä jälkeen ${me.again('olisit', 'olisi')} voinut ${link(w.i, 'gen')}`;
    else if (gain && (gainB.net >= 2 || b.captured)) why = `, mikä olisi voittanut ${worth(gainB.net)}`;
    else if (lost && sqIndex(b.from) === lost.from && !b.captured && gainB.net >= 0 && !threatened(now, to)) {
      if (lost.from === lost.sq) safe = true;
      else why = ', jossa se olisi ollut turvassa';
    } else if (lost && lost.from === lost.sq && gainB.net >= 0 && attackersOf(now, lost.sq, p.color).includes(to) && !attackersOf(start, lost.sq, p.color).includes(sqIndex(b.from)))
      why = `, jolloin ${NAME[lost.type].nom} olisi ollut suojattu`;
    else if (losing) why = `, jolloin ${me.again('et olisi', 'ei olisi')} menettänyt ${lost && VALUE[lost.type] >= 3 && gainB.net > -2 ? NAME[lost.type].part : gainB.net >= 0 ? 'materiaalia' : 'yhtä paljon'}`;
    else if (b.san.startsWith('O-O')) why = ', jolloin kuningas olisi päässyt turvaan';
    else {
      const t = threat(B[0], you);
      const home = p.color === 'w' ? '1' : '8';
      if (t) why = `, mikä olisi uhannut ${t}`;
      else if (p.ply <= 30 && !b.captured && b.from[1] === home && ((b.piece === 'n' && 'bg'.includes(b.from[0])) || (b.piece === 'b' && 'cf'.includes(b.from[0]))))
        why = ', jolloin se olisi päässyt peliin';
    }
    out.push(`${cap(me.gen)} olisi kannattanut ${link(0, 'nom', safe)}${why}.`);
  }
  return out.join(' ');
}

/** What the class name itself ("Paras", "Hyvä") doesn't say. */
const LEAD: Partial<Record<Cls, string>> = {
  brilliant: 'Hieno uhraus, joka toimii.',
  great: 'Ainoa hyvä siirto tässä asemassa.',
};

function praise(x: Explained, you?: Color): string {
  const { p, after } = x;
  if (p.san.includes('#')) return 'Matti!';
  if (p.cls === 'book') return 'Tunnettu avaussiirto.';
  if (p.cls === 'forced') return 'Ainoa laillinen siirto.';
  const me = person(p.color, you);
  const opp = person(other(p.color), you);
  const { start, base, end, A, B, played, last, gainA } = setup(x);
  const out = LEAD[p.cls] ? [LEAD[p.cls]!] : [];
  const it = out.length ? 'Se' : 'Siirto';
  const piece = cap(NAME[played.piece as PieceType].nom);
  const to = sqIndex(played.to);
  const mate = after?.lines[0] ? mateScoreFor(after.lines[0].s, p.color) : null;
  const hit = targets(end, to);
  const safe = !threatened(end, to);
  const two = safe && gainA.net >= 1 ? both(hit, other(p.color), you) : null;
  const t = threat({ m: played, before: p.fenBefore, after: p.fenAfter }, you);
  if (mate !== null && mate > 0) out.push(mate <= 8 ? `${it} johtaa mattiin ${mate} siirrolla.` : `${it} johtaa varmaan voittoon.`);
  else if (p.cls === 'brilliant') return out[0];
  else if (played.promotion) out.push(`Sotilas korottui ${BECOME[played.promotion]}.`);
  else if (isRetake(played, last)) out.push(`${cap(me.verb('löit', 'löi'))} takaisin.`);
  else if (played.captured && !attackersOf(start, to, other(p.color)).length && gainA.net >= VALUE[played.captured as PieceType]) out.push(`${cap(opp.piece(played.captured as PieceType))} oli suojaamatta.`);
  else if (played.captured && gainA.net >= 1 && backed(after, p.color, base, gainA.net))
    out.push(`${it} voittaa ${gainA.net === VALUE[played.captured as PieceType] ? NAME[played.captured as PieceType].gen : worth(gainA.net)}.`);
  else if (two) out.push(`${piece} uhkaa yhtä aikaa ${two}.`);
  else if (!played.captured && threatened(start, sqIndex(played.from)) && safe) out.push(`${cap(me.piece(played.piece as PieceType))} oli uhattuna, ja nyt se on turvassa.`);
  else if (t) out.push(`${it} uhkaa ${t}.`);
  else if (played.san.startsWith('O-O')) out.push('Kuningas on paremmassa turvassa ja torni pääsee peliin.');
  if (B.length && (p.cls === 'excellent' || p.cls === 'good')) out.push(`${p.cls === 'good' ? 'Parempi' : 'Vielä hieman parempi'} olisi ollut <B1>${doing(B, 0, { obj: 'nom', you, prev: last })}</B1>.`);
  if (!out.length) out.push(A.length ? `${opp.me ? 'Paras vastauksesi' : `${cap(opp.gen)} paras vastaus`} on <A1>${doing(A, 0, { obj: 'nom', you, prev: played })}</A1>.` : 'Tässä asemassa ei ollut parempaa siirtoa.');
  return out.join(' ');
}

function split(text: string): ExplainPart[] {
  const out: ExplainPart[] = [];
  let at = 0;
  for (const m of text.matchAll(/<([AB]\d+)>(.*?)<\/\1>/g)) {
    if (m.index! > at) out.push({ t: text.slice(at, m.index) });
    out.push({ t: m[2], ref: m[1] });
    at = m.index! + m[0].length;
  }
  if (at < text.length) out.push({ t: text.slice(at) });
  return out;
}
