// Which general rule (src/data/principles.ts) a mistake broke, with one concrete sentence about this position.
// Only says so when the position shows it clearly; otherwise no rule.
import { Chess, type Square } from 'chess.js';
import {
  NAME, VALUE, attackersOf, formatLine, hangingPieces, materialSettle, motifsAfterMove, other, parseFen, sqIndex, uciLineToSan,
  type Board, type Color, type PieceType,
} from './chessutil';

export interface BrokenRule {
  id: string;
  text: string;
}

export interface RuleArgs {
  me: Color;
  san: string;
  uci: string;
  from: string;
  to: string;
  captured?: string;
  fenBefore: string;
  fenAfter: string;
  cls: string;
  loss: number;
  phase: 'opening' | 'middlegame' | 'endgame';
  tags: string[];
  /** engine's best move before ours */
  bestUci?: string;
  bestSan?: string;
  /** engine's best line before our move */
  bestLine?: string[];
  /** engine's best line for the opponent after our move */
  reply?: string[];
  /** earlier moves of the game (from, to, colour), oldest first */
  history: { from: string; to: string; color: Color }[];
}

const TACTICAL = new Set(['mistake', 'blunder', 'miss']);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const COUNT = ['', 'yksi', 'kaksi', 'kolme', 'neljä'];

interface Capture {
  ply: number;
  from: string;
  to: string;
  piece: PieceType;
  by: PieceType;
  san: string;
}

/** The first of our pieces the opponent takes in `line` (opponent's moves only), within `plies`. */
function firstCapture(fen: string, line: string[], plies = 3): Capture | undefined {
  const c = new Chess(fen);
  for (let i = 0; i < Math.min(plies, line.length); i++) {
    const u = line[i];
    let m;
    try {
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    } catch {
      return undefined;
    }
    if (i % 2 === 0 && m.captured) return { ply: i, from: m.from, to: m.to, piece: m.captured as PieceType, by: m.piece as PieceType, san: m.san };
  }
  return undefined;
}

/** "1... Qxd4 2. Nc3 Qxb2" up to where the material stops changing. */
function lossLine(fen: string, line: string[], me: Color): string {
  const at = materialSettle(fen, line, me, 6).at;
  return formatLine(fen, uciLineToSan(fen, line, Math.min(8, Math.max(2, at))));
}

/** Is `sq` between `a` and `b` on a straight line (rank, file or diagonal)? */
function between(a: number, b: number, sq: number): boolean {
  const af = a % 8, ar = a >> 3, bf = b % 8, br = b >> 3, sf = sq % 8, sr = sq >> 3;
  const df = Math.sign(bf - af), dr = Math.sign(br - ar);
  if (!(af === bf || ar === br || Math.abs(bf - af) === Math.abs(br - ar))) return false;
  let f = af + df, r = ar + dr;
  while (f !== bf || r !== br) {
    if (f === sf && r === sr) return true;
    f += df;
    r += dr;
  }
  return false;
}

const MINOR_HOME: Record<Color, string[]> = { w: ['b1', 'g1', 'c1', 'f1'], b: ['b8', 'g8', 'c8', 'f8'] };
function minorsHome(b: Board, me: Color): number {
  return MINOR_HOME[me].filter((sq, i) => {
    const p = b[sqIndex(sq)];
    return p && p.color === me && p.type === (i < 2 ? 'n' : 'b');
  }).length;
}

function kingSq(b: Board, c: Color): number {
  return b.findIndex((p) => p?.type === 'k' && p.color === c);
}

function isPassed(b: Board, sq: number, c: Color): boolean {
  const f = sq % 8;
  const r = sq >> 3;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || p.type !== 'p' || p.color === c) continue;
    const pf = i % 8, pr = i >> 3;
    if (Math.abs(pf - f) <= 1 && (c === 'w' ? pr > r : pr < r)) return false;
  }
  return true;
}

/** The mate the opponent gets: back-rank mate when our king dies on its first rank to a rook or queen there. */
function backRankMate(fen: string, line: string[], me: Color): boolean {
  const c = new Chess(fen);
  let last;
  for (const u of line) {
    try {
      last = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    } catch {
      return false;
    }
  }
  if (!c.isCheckmate() || !last) return false;
  const home = me === 'w' ? '1' : '8';
  const b = parseFen(c.fen());
  const k = kingSq(b, me);
  return k >= 0 && (k >> 3) === Number(home) - 1 && (last.piece === 'r' || last.piece === 'q') && last.to[1] === home;
}

const missedWhy = (t: Set<string>) =>
  t.has('missedMate') ? 'johtaa mattiin' : t.has('missedFork') ? 'on haarukka' : t.has('missedPin') ? 'tekee kiinnityksen' : t.has('missedSkewer') ? 'tekee vartauksen' : t.has('missedMaterial') ? 'voittaa materiaalia' : '';

export function brokenRule(a: RuleArgs): BrokenRule | undefined {
  const { me, tags } = a;
  const opp = other(me);
  const t = new Set(tags);
  const before = parseFen(a.fenBefore);
  const after = parseFen(a.fenAfter);
  const moved = before[sqIndex(a.from)]?.type as PieceType | undefined;
  if (!moved) return undefined;
  const reply = a.reply ?? [];
  const replySan = reply.length ? uciLineToSan(a.fenAfter, reply, 1)[0] : undefined;

  if (TACTICAL.has(a.cls)) {
    // 1. the opponent erred and we let the chance go
    if (a.cls === 'miss' && a.bestSan) {
      const why = missedWhy(t);
      return { id: 'rankaise', text: `Vastustaja erehtyi edellisellä siirrolla. ${a.bestSan} olisi rangaissut sen${why ? `: se ${why}` : ''}.` };
    }

    // 2. mate
    if (t.has('allowedMate') && reply.length) {
      const mateLine = formatLine(a.fenAfter, uciLineToSan(a.fenAfter, reply, 9));
      if (backRankMate(a.fenAfter, reply, me)) return { id: 'takarivi', text: `Kuninkaalla ei ole pakoruutua takarivillä: ${mateLine}.` };
      return { id: 'kuningas', text: `Tämä avaa tien matille: ${mateLine}.` };
    }

    // 3. material lost
    const lost = t.has('hangingPiece') || t.has('lostMaterial');
    if (lost && reply.length && replySan) {
      const hit = firstCapture(a.fenAfter, reply, 1);
      if (hit) {
        const T = sqIndex(hit.to);
        const target = NAME[hit.piece];
        if (hit.to === a.to) {
          // our capture taken back for less than we gave
          if (a.captured && VALUE[moved] > VALUE[a.captured as PieceType])
            return { id: 'vaihto', text: `${a.san} antoi ${NAME[moved].gen} ${NAME[a.captured as PieceType].gen} takia: ${lossLine(a.fenAfter, reply, me)}.` };
          if (a.captured) return { id: 'vaihto', text: `Lyöntisarja ei kannata: ${lossLine(a.fenAfter, reply, me)}.` };
          return { id: 'suojaton', text: `${cap(NAME[moved].nom)} meni ruutuun ${a.to}, jossa ${replySan} lyö sen.` };
        }
        const wasLoose = hangingPieces(before, me).some((h) => h.sq === T);
        const isLoose = hangingPieces(after, me).some((h) => h.sq === T);
        if (wasLoose && !a.captured)
          return { id: 'uhka', text: `${cap(target.nom)} ${hit.to} oli jo uhattuna. ${a.san} ei torjunut uhkaa, ja ${replySan} lyö sen.` };
        if (!wasLoose && isLoose) {
          if (attackersOf(before, T, me).includes(sqIndex(a.from)))
            return { id: 'puolustaja', text: `${cap(NAME[moved].nom)} ${a.from} puolusti ${target.part} ${hit.to}. Kun se lähti, ${replySan} lyö ${target.gen}.` };
          if (between(sqIndex(hit.from), T, sqIndex(a.from)))
            return { id: 'linja', text: `Siirto avasi linjan: ${NAME[hit.by].nom} ${hit.from} pääsee ${target.gen} ${hit.to} kimppuun, ja ${replySan} lyö sen.` };
        }
        if (a.captured && !wasLoose)
          return { id: 'ahneus', text: `${a.san} löi ${NAME[a.captured as PieceType].gen}, mutta vastustaja saa enemmän takaisin: ${lossLine(a.fenAfter, reply, me)}.` };
      }
    }
    if (reply.length && replySan && (t.has('allowedFork') || t.has('allowedPin') || t.has('allowedSkewer'))) {
      const c = new Chess(a.fenAfter);
      const rm = c.move(replySan);
      const motif = motifsAfterMove(c.fen(), rm.from, rm.to).find((x) => x.kind === 'fork' || x.kind === 'pin' || x.kind === 'skewer');
      if (motif?.kind === 'fork') return { id: 'haarukka', text: `${replySan} on ${motif.text}.` };
      if (motif) return { id: 'linjassa', text: `${replySan} tekee ${motif.text.replace(/^kiinnitys:/, 'kiinnityksen:').replace(/^vartaus:/, 'vartauksen:')}.` };
    }
    if (lost && reply.length) {
      if (a.captured) return { id: 'ahneus', text: `${a.san} löi ${NAME[a.captured as PieceType].gen}, mutta vastustaja saa enemmän takaisin: ${lossLine(a.fenAfter, reply, me)}.` };
      return { id: 'vastaus', text: `Vastustajan vastaus voittaa materiaalia: ${lossLine(a.fenAfter, reply, me)}.` };
    }

    // 4. our own tactic missed
    if (a.bestSan) {
      const why = missedWhy(t);
      if (why) return { id: 'pakottavat', text: `${a.bestSan} ${why}.` };
    }
  }

  // material won or lost a few moves later is not a positional matter
  const gain = a.bestLine?.length ? materialSettle(a.fenBefore, a.bestLine, me, 12) : undefined;
  const drop = reply.length ? materialSettle(a.fenAfter, reply, me, 12) : undefined;
  const taken = a.captured ? VALUE[a.captured as PieceType] : 0;
  if (drop && drop.swing + taken <= -1 && drop.at <= 8) {
    if (!TACTICAL.has(a.cls)) return undefined;
    const n = -(drop.swing + taken);
    return { id: 'vastaus', text: `Vastustaja voittaa ${n === 1 ? 'sotilaan' : 'materiaalia'}: ${lossLine(a.fenAfter, reply, me)}.` };
  }
  if (gain && gain.swing >= 1 && gain.at <= 8) {
    if (!TACTICAL.has(a.cls) || !a.bestSan) return undefined;
    return { id: 'pakottavat', text: `${a.bestSan} voittaa ${gain.swing === 1 ? 'sotilaan' : 'materiaalia'}.` };
  }

  // positional rules: the move cost something but no tactic was involved
  const quiet = t.has('positional') || (a.cls === 'inaccuracy' && ![...t].some((x) => x.startsWith('missed') || x.startsWith('allowed')));
  if (a.loss < 5 || !quiet || a.cls === 'miss') return undefined;
  const best = a.bestUci;
  const bestPiece = best ? before[sqIndex(best.slice(0, 2))] : null;
  const rights = a.fenBefore.split(' ')[2] ?? '-';
  const couldCastle = me === 'w' ? /[KQ]/.test(rights) : /[kq]/.test(rights);
  const castled = a.san.startsWith('O-O');

  if (a.phase !== 'endgame' && couldCastle && !castled) {
    if (moved === 'k') return { id: 'linnoitus', text: 'Kuningas liikkui, eikä se voi enää linnoittautua.' };
    if (a.bestSan?.startsWith('O-O')) return { id: 'linnoitus', text: `Linnoittautuminen (${a.bestSan}) olisi vienyt kuninkaan turvaan.` };
  }

  const myMoves = a.history.filter((h) => h.color === me);
  const home = minorsHome(before, me);
  if (a.phase === 'opening' && !a.captured) {
    if (moved === 'q' && myMoves.length < 10 && home >= 2)
      return { id: 'kuningatar', text: `Kuningatar liikkuu, vaikka ${COUNT[home]} kevyttä upseeria on vielä kotona.` };
    const attacked = attackersOf(before, sqIndex(a.from), opp).length > 0;
    if (moved !== 'p' && moved !== 'k' && !attacked && home >= 2 && myMoves.some((h) => h.to === a.from))
      return { id: 'kehitys', text: `${cap(NAME[moved].nom)} liikkuu toisen kerran, vaikka ${COUNT[home]} kevyttä upseeria on vielä kotona.` };
  }

  const k = kingSq(before, me);
  if (moved === 'p' && k >= 0 && a.phase !== 'endgame') {
    const kf = k % 8;
    const kr = k >> 3;
    const pf = sqIndex(a.from) % 8;
    const homeRank = me === 'w' ? 0 : 7;
    const shield = kr === homeRank && ((kf >= 5 && pf >= 5) || (kf <= 2 && pf <= 2));
    if (shield) return { id: 'edusta', text: `${a.san} heikentää kuninkaan edessä olevaa sotilasmuuria.` };
  }

  if (moved === 'n' && !a.captured && (a.to[0] === 'a' || a.to[0] === 'h') && a.phase !== 'endgame')
    return { id: 'reuna', text: `Ratsu ${a.to} on reunalla.${a.bestSan ? ` Parempi oli ${a.bestSan}.` : ''}` };

  if (a.phase === 'endgame' && best && bestPiece && bestPiece.color === me && moved !== bestPiece.type) {
    if (bestPiece.type === 'k' && !before[sqIndex(best.slice(2, 4))])
      return { id: 'kuningasloppu', text: `Parempi oli tuoda kuningas peliin: ${a.bestSan}.` };
    if (bestPiece.type === 'p' && isPassed(before, sqIndex(best.slice(0, 2)), me))
      return { id: 'vapaasotilas', text: `Vapaasotilas olisi pitänyt viedä eteenpäin: ${a.bestSan}.` };
  }

  if (a.phase === 'middlegame' && a.loss >= 10 && !a.captured && !castled && best && bestPiece && bestPiece.color === me && bestPiece.type !== 'p' && bestPiece.type !== 'k' && !before[sqIndex(best.slice(2, 4))]) {
    const c = new Chess(a.fenBefore);
    if (!c.inCheck()) {
      const mv = c.move({ from: best.slice(0, 2) as Square, to: best.slice(2, 4) as Square, promotion: best[4] || undefined });
      if (!mv.san.includes('+') && mv.from !== a.from)
        return { id: 'huonoin', text: `Asemassa ei ollut taktiikkaa. ${a.bestSan} olisi parantanut ${NAME[bestPiece.type].gen} paikkaa.` };
    }
  }
  return undefined;
}
