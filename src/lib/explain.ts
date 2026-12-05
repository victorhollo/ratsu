// Short "why" explanation for one move: AI text + arrows drawn on the board (Chessigma-style).
import { Chess, type Square } from 'chess.js';
import { askCoach, askGroq } from './ai';
import { CLS_INFO, type GameAnalysis } from './analysis';
import type { Settings } from './storage';

export type ArrowColor = 'green' | 'red' | 'blue';
export interface ExplainArrow {
  from: string;
  to: string;
  color: ArrowColor;
}

export const ARROW_RGBA: Record<ArrowColor, string> = {
  green: 'rgba(94, 196, 80, 0.9)',
  red: 'rgba(255, 69, 58, 0.85)',
  blue: 'rgba(10, 132, 255, 0.8)',
};

const PIECE_FI: Record<string, string> = { k: 'kuningas', q: 'kuningatar', r: 'torni', b: 'lähetti', n: 'ratsu', p: 'sotilas' };
const GOODISH = new Set(['best', 'book', 'forced', 'brilliant', 'great', 'excellent', 'good']);

/** "Nxd4 (ratsu f3→d4)" for each move of a UCI line. */
function describeLine(fen: string, uci: string[], max = 6): string {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of uci.slice(0, max)) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      out.push(`${m.san} (${PIECE_FI[m.piece]} ${m.from}→${m.to}${m.captured ? `, syö: ${PIECE_FI[m.captured]}` : ''})`);
    } catch {
      break;
    }
  }
  return out.join(', ');
}

/** Pieces of `color` that are attacked and not defended in `fen`. */
function hanging(fen: string, color: 'w' | 'b'): string[] {
  const c = new Chess(fen);
  const opp = color === 'w' ? 'b' : 'w';
  const out: string[] = [];
  for (const row of c.board())
    for (const sq of row)
      if (sq && sq.color === color && sq.type !== 'k' && c.isAttacked(sq.square as Square, opp) && !c.isAttacked(sq.square as Square, color))
        out.push(`${PIECE_FI[sq.type]} ${sq.square}`);
  return out;
}

/** Arrows we can always draw from engine data, even without AI. */
export function baseArrows(a: GameAnalysis, ply: number): ExplainArrow[] {
  const p = a.plies[ply - 1];
  if (!p) return [];
  const out: ExplainArrow[] = [];
  if (p.bestUci && p.bestUci !== p.uci && !GOODISH.has(p.cls)) out.push({ from: p.bestUci.slice(0, 2), to: p.bestUci.slice(2, 4), color: 'green' });
  const reply = a.positions[ply]?.lines[0]?.pv[0];
  if (reply && !GOODISH.has(p.cls)) out.push({ from: reply.slice(0, 2), to: reply.slice(2, 4), color: 'red' });
  return out;
}

export type RefLine = 'P' | 'A' | 'B' | 'C';
/** A piece of the explanation; `ref` ("A2", "B1", "P") links it to a move in one of the engine lines. */
export interface ExplainPart {
  t: string;
  ref?: string;
}

/** The move sequences an explanation may point at: P = played move, A = engine reply line, B/C = best / second-best instead. */
function lineOf(a: GameAnalysis, ply: number, l: RefLine): { fen: string; uci: string[] } | null {
  const p = a.plies[ply - 1];
  if (!p) return null;
  const before = a.positions[ply - 1];
  const after = a.positions[ply];
  if (l === 'P') return { fen: p.fenBefore, uci: [p.uci] };
  if (l === 'A') return after?.lines[0]?.pv.length ? { fen: after.fen, uci: after.lines[0].pv } : null;
  const line = before?.lines[l === 'B' ? 0 : 1];
  return line?.pv.length ? { fen: p.fenBefore, uci: line.pv } : null;
}

const MAX_REF = 6;

export interface RefView {
  fen: string;
  from: string;
  to: string;
  color: string;
}

/** Board to show while the user points at a linked phrase: the position after that move, the move drawn as an arrow. */
export function resolveRef(a: GameAnalysis, ply: number, ref: string): RefView | null {
  const l = ref[0] as RefLine;
  const k = l === 'P' ? 1 : Number(ref.slice(1));
  const line = lineOf(a, ply, l);
  if (!line || !(k >= 1 && k <= Math.min(MAX_REF, line.uci.length))) return null;
  const c = new Chess(line.fen);
  let last: { from: string; to: string; color: string } | null = null;
  for (const u of line.uci.slice(0, k)) {
    try {
      last = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
    } catch {
      return null;
    }
  }
  if (!last) return null;
  const mover = a.plies[ply - 1].color;
  return { fen: c.fen(), from: last.from, to: last.to, color: refColor(l, last.color === mover) };
}

/** Same colour for the underline and the arrow: green = better idea, red = opponent's threat, blue = the move played. */
export function refColor(l: RefLine, byMover: boolean): string {
  if (l === 'P') return ARROW_RGBA.blue;
  if (l === 'A') return byMover ? ARROW_RGBA.blue : ARROW_RGBA.red;
  return ARROW_RGBA.green;
}
export const refTone = (a: GameAnalysis, ply: number, ref: string) => {
  const v = resolveRef(a, ply, ref);
  return v?.color === ARROW_RGBA.red ? 'red' : v?.color === ARROW_RGBA.green ? 'green' : 'blue';
};

/** Labelled moves ("A1 = …") so the model can point at them. */
function labelled(fen: string, uci: string[], tag: RefLine, mover: 'w' | 'b', max = MAX_REF): string {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const [i, u] of uci.slice(0, max).entries()) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      const who = m.color === mover ? 'siirron tekijä' : 'vastapuoli';
      out.push(`${tag}${i + 1} = ${who}: ${PIECE_FI[m.piece]} ${m.from}→${m.to}${m.captured ? ` lyö ${PIECE_FI[m.captured]}n` : ''}${m.san.includes('+') ? ', shakki' : ''}${m.san.includes('#') ? ', MATTI' : ''} [${m.san}]`);
    } catch {
      break;
    }
  }
  return out.join('\n');
}

function facts(a: GameAnalysis, ply: number, me?: 'w' | 'b'): string {
  const p = a.plies[ply - 1];
  const side = p.color === 'w' ? 'Valkea' : 'Musta';
  const opp = p.color === 'w' ? 'b' : 'w';
  const before = a.positions[ply - 1];
  const after = a.positions[ply];
  const who = me ? (me === p.color ? 'Siirron teki käyttäjä itse ("sinä").' : 'Siirron teki käyttäjän VASTUSTAJA – puhu "vastustajastasi", ja "sinä" on käyttäjä.') : 'Puhuttele siirron tekijää sinuna.';
  const L = [
    `Asema ennen siirtoa (FEN): ${p.fenBefore}`,
    `${who}`,
    `${side} pelasi ${describeLine(p.fenBefore, [p.uci], 1)}. Luokitus: ${CLS_INFO[p.cls].label}. ${side.toLowerCase()}n voittomahdollisuus ${Math.round(p.wpBefore)} % → ${Math.round(p.wpAfter)} %.`,
    `\nP = pelattu siirto: ${describeLine(p.fenBefore, [p.uci], 1)}`,
  ];
  if (after?.lines[0]?.pv.length) L.push(`\nA = moottorin jatko pelatun siirron jälkeen:\n${labelled(after.fen, after.lines[0].pv, 'A', p.color)}`);
  if (before?.lines[0]?.pv.length && before.lines[0].pv[0] !== p.uci) L.push(`\nB = paras jatko pelatun siirron sijaan:\n${labelled(p.fenBefore, before.lines[0].pv, 'B', p.color)}`);
  if (before?.lines[1]?.pv.length && before.lines[1].pv[0] !== p.uci) L.push(`\nC = toinen hyvä vaihtoehto:\n${labelled(p.fenBefore, before.lines[1].pv, 'C', p.color, 3)}`);
  const h = hanging(after?.fen ?? p.fenBefore, p.color);
  if (h.length) L.push(`\nSiirron jälkeen suojattomina ja uhattuina (${side.toLowerCase()}n nappulat): ${h.join(', ')}`);
  const ho = after ? hanging(after.fen, opp) : [];
  if (ho.length) L.push(`Vastapuolen suojattomat uhatut nappulat: ${ho.join(', ')}`);
  L.push(`Sovelluksen sääntöpohjainen huomio: ${p.text}`);
  return L.join('\n');
}

const SYSTEM = `Olet lämmin ja selkeä shakkivalmentaja. Selität YHDEN siirron niin, että pelaaja ymmärtää IDEAN – ei siirtolistaa.

Kirjoita 3–5 lyhyttä virkettä suomeksi (enintään 75 sanaa): mitä siirto teki, mihin se johtaa ja miten olisi voinut pelata paremmin (tai miksi siirto oli hyvä). Kerro syyt konkreettisesti: mikä nappula jää suojattomaksi, mikä linja aukeaa, mitä vastustaja uhkaa, mikä taktiikka (haarukka, kiinnitys, avoin linja…).

TÄRKEÄÄ – linkit: faktoissa siirroilla on tunnisteet (P, A1, A2…, B1, B2…, C1…). Kun lauseen osa kuvaa jotain näistä siirroista, kääri se tunnisteella näin: <A1>vastustajasi lähetti voi lyödä c4:n sotilaan</A1>. Pelaaja näkee aseman laudalla viemällä hiiren tekstin päälle. Käytä 2–4 linkkiä, kronologisessa järjestyksessä, ja kääri kokonainen sivulause, ei yksittäistä sanaa. Linkitä vain siirtoja, jotka ovat faktoissa, äläkä keksi muunnelmia.

Älä kirjoita siirtomerkintöjä (kuten Nf3, Bxc4, e4) äläkä tunnisteita linkkien ulkopuolelle – kuvaile sanoin: "ratsusi f3:een", "lähetti lyö c4:n sotilaan". Ei markdownia, ei lainausmerkkejä, ei JSONia.`;

const TAG = /<([PABC]\d?)>([\s\S]*?)<\/\1>/g;

/** Plain text with <A1>…</A1> links → parts; links that point nowhere become plain text. */
export function parseExplanation(raw: string, a: GameAnalysis, ply: number): ExplainPart[] {
  const text = raw.replace(/```[a-z]*|```/g, '').trim();
  const parts: ExplainPart[] = [];
  let at = 0;
  const push = (t: string, ref?: string) => {
    t = t.replace(/<\/?[A-Z]\d*>/g, '');
    if (!t) return;
    const last = parts[parts.length - 1];
    if (!ref && last && !last.ref) last.t += t;
    else parts.push(ref ? { t, ref } : { t });
  };
  for (const m of text.matchAll(TAG)) {
    push(text.slice(at, m.index));
    const ref = m[1] === 'P' ? 'P' : m[1];
    push(m[2], resolveRef(a, ply, ref) ? ref : undefined);
    at = m.index! + m[0].length;
  }
  push(text.slice(at));
  return parts;
}

const cache = new Map<string, ExplainPart[]>();
export const cachedExplanation = (key: string) => cache.get(key);

export async function explainMove(s: Settings, a: GameAnalysis, ply: number, key: string, me?: 'w' | 'b', signal?: AbortSignal): Promise<ExplainPart[]> {
  const hit = cache.get(key);
  if (hit) return hit;
  const groq = s.aiProvider === 'groq';
  const raw = await (groq ? askGroq : askCoach)({
    apiKey: groq ? s.groqKey : s.apiKey,
    model: groq ? s.groqModel : s.model,
    effort: 'low',
    system: SYSTEM,
    context: facts(a, ply, me),
    messages: [{ role: 'user', content: 'Selitä tämä siirto linkkeineen.' }],
    maxTokens: groq ? 2048 : 1500,
    onText: () => {},
    signal,
  });
  const e = parseExplanation(raw, a, ply);
  if (!e.length) throw new Error('empty');
  cache.set(key, e);
  return e;
}
