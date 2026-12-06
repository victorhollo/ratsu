// Short "why" explanation for one move: AI text + arrows drawn on the board (Chessigma-style).
import { Chess, type Square } from 'chess.js';
import { askAI } from './ai';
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

/** Pieces of `color` that are attacked and not defended in `fen`. */
function hanging(fen: string, color: 'w' | 'b'): { type: string; square: string }[] {
  const c = new Chess(fen);
  const opp = color === 'w' ? 'b' : 'w';
  const out: { type: string; square: string }[] = [];
  for (const row of c.board())
    for (const sq of row)
      if (sq && sq.color === color && sq.type !== 'k' && c.isAttacked(sq.square as Square, opp) && !c.isAttacked(sq.square as Square, color))
        out.push({ type: sq.type, square: sq.square });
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

const POSS: Record<string, string> = { k: 'kuninkaasi', q: 'kuningattaresi', r: 'tornisi', b: 'lähettisi', n: 'ratsusi', p: 'sotilaasi' };
const ACC: Record<string, string> = { k: 'kuninkaan', q: 'kuningattaren', r: 'tornin', b: 'lähetin', n: 'ratsun', p: 'sotilaan' };
const PIECE_ESS: Record<string, string> = { q: 'kuningattareksi', r: 'torniksi', b: 'lähetiksi', n: 'ratsuksi' };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** One move as a plain Finnish sentence from the user's point of view ("sinä" = `you`). */
function sayMove(m: { color: string; piece: string; from: string; to: string; san: string; captured?: string; promotion?: string }, you: 'w' | 'b'): string {
  const mine = m.color === you;
  let t: string;
  if (m.san.startsWith('O-O')) t = `${mine ? 'linnoitat' : 'vastustaja linnoittaa'} ${m.san.startsWith('O-O-O') ? 'pitkästi' : 'lyhyesti'}`;
  else {
    const who = mine ? POSS[m.piece] : `vastustajan ${PIECE_FI[m.piece]}`;
    t = m.captured
      ? `${who} lyö ${mine ? `vastustajan ${ACC[m.captured]}` : POSS[m.captured]} ruudussa ${m.to}`
      : `${who} siirtyy ruutuun ${m.to}`;
    if (m.promotion) t += ` ja korottuu ${PIECE_ESS[m.promotion]}`;
  }
  if (m.san.includes('#')) t += ' – MATTI';
  else if (m.san.includes('+')) t += ' shakaten';
  return t;
}

/** Material of `you` minus the opponent's, in pawns. */
function material(c: Chess, you: 'w' | 'b'): number {
  let v = 0;
  for (const row of c.board()) for (const sq of row) if (sq) v += (sq.color === you ? 1 : -1) * VALUE[sq.type];
  return v;
}

const signed = (d: number) => (d > 0 ? `+${d}` : String(d));

/** Material balance at the end of a line; a capture sequence still going on is played out (up to 4 extra plies). */
function lineMaterial(fen: string, uci: string[], you: 'w' | 'b', max: number): number {
  const c = new Chess(fen);
  for (const [i, u] of uci.entries()) {
    if (i >= max && (i >= max + 4 || !c.get(u.slice(2, 4) as Square))) break;
    try {
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
    } catch {
      break;
    }
  }
  return material(c, you);
}

/** Labelled moves ("A1 = …") so the model can point at them, plus the material result of the line. */
function labelled(fen: string, uci: string[], tag: RefLine, you: 'w' | 'b', base: number, max = MAX_REF): { text: string; mat: number } {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const [i, u] of uci.slice(0, max).entries()) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      out.push(`${tag}${i + 1}: ${sayMove(m, you)}`);
    } catch {
      break;
    }
  }
  const mat = lineMaterial(fen, uci, you, max);
  const d = mat - base;
  out.push(`→ Materiaali linjan jälkeen verrattuna tilanteeseen ennen siirtoa: ${d === 0 ? 'ennallaan' : `${signed(d)} (${d > 0 ? 'sinä voitat' : 'sinä menetät'} ${Math.abs(d)} sotilaan arvon)`}.`);
  return { text: out.join('\n'), mat };
}

function facts(a: GameAnalysis, ply: number, me?: 'w' | 'b'): string {
  const p = a.plies[ply - 1];
  const you = me ?? p.color;
  const yours = p.color === you;
  const before = a.positions[ply - 1];
  const after = a.positions[ply];
  const base = material(new Chess(p.fenBefore), you);
  const played = new Chess(p.fenBefore).move({ from: p.uci.slice(0, 2), to: p.uci.slice(2, 4), promotion: p.uci[4] || 'q' });
  const L = [
    yours ? 'Selitettävän siirron teit SINÄ (käyttäjä).' : 'Selitettävän siirron teki VASTUSTAJASI. "Sinä" on käyttäjä, joka pelaa toisella värillä.',
    `Sinä pelaat ${you === 'w' ? 'valkeilla' : 'mustilla'}.`,
    `P (pelattu siirto): ${sayMove(played, you)}.`,
    `Luokitus: ${CLS_INFO[p.cls].label}. Siirron tekijän voittomahdollisuus ${Math.round(p.wpBefore)} % → ${Math.round(p.wpAfter)} %.`,
    `Sovelluksen tarkistettu havainto (luota tähän): ${p.text}`,
  ];
  const A = after?.lines[0]?.pv.length ? labelled(after.fen, after.lines[0].pv, 'A', you, base) : null;
  if (A) L.push(`\nA = moottorin todennäköisin jatko pelatun siirron jälkeen:\n${A.text}`);
  if (before?.lines[0]?.pv.length && before.lines[0].pv[0] !== p.uci) {
    const B = labelled(p.fenBefore, before.lines[0].pv, 'B', you, base);
    const cmp = A && B.mat !== A.mat ? `\n→ B-linjan jälkeen ${yours ? 'sinulla' : 'vastustajallasi'} on ${Math.abs(B.mat - A.mat)} sotilaan arvon verran ${(B.mat > A.mat) === yours ? 'enemmän' : 'vähemmän'} materiaalia kuin A-linjan jälkeen.` : '';
    L.push(`\nB = paras siirto pelatun sijaan (voittomahdollisuus olisi pysynyt noin ${Math.round(p.wpBefore)} %:ssa):\n${B.text}${cmp}`);
  }
  if (!before?.lines[0]?.pv.length || before.lines[0].pv[0] === p.uci)
    L.push('\nPelattu siirto OLI moottorin paras siirto, B-linjaa ei ole. Kirjoita vain 1–2 lyhyttä virkettä: että siirto oli paras ja mitä A-linjassa tapahtuu seuraavaksi. ÄLÄ keksi siirrolle tarkoitusta, suunnitelmaa tai uhkia.');
  if (before?.lines[1]?.pv.length && before.lines[1].pv[0] !== p.uci) L.push(`\nC = toinen hyvä vaihtoehto:\n${labelled(p.fenBefore, before.lines[1].pv, 'C', you, base, 3).text}`);
  const own = (c: 'w' | 'b', list: { type: string; square: string }[]) =>
    list.map((x) => `${c === you ? POSS[x.type] : `vastustajan ${PIECE_FI[x.type]}`} ruudussa ${x.square}`);
  const fenAfter = after?.fen ?? p.fenBefore;
  const h1 = hanging(fenAfter, p.color);
  const h2 = hanging(fenAfter, p.color === 'w' ? 'b' : 'w');
  if (h1.length || h2.length) L.push(`\nSiirron jälkeen uhattuina ja suojaamatta: ${[...own(p.color, h1), ...own(p.color === 'w' ? 'b' : 'w', h2)].join(', ')}.`);
  return L.join('\n');
}

const SYSTEM = `Olet lämmin ja selkeä shakkivalmentaja. Muotoilet annetut FAKTAT lyhyeksi, luontevaksi selitykseksi YHDESTÄ siirrosta.

Ehdottomat säännöt:
- Kirjoita vain asioita, jotka lukevat faktoissa. Älä keksi linjoja, diagonaaleja, suunnitelmia, uhkia tai syitä, joita faktoissa ei ole. Älä päättele asemaa itse.
- Pidä tarkasti huolta siitä, kuka tekee minkäkin siirron: faktoissa "sinä/-si" on käyttäjä ja "vastustaja" on hänen vastustajansa.
- 2–4 lyhyttä virkettä suomeksi, enintään 60 sanaa (jos siirto oli paras, 1–2 virkettä). Ensin mitä pelatun siirron jälkeen tapahtuu (A-linja ja materiaali), sitten mikä olisi ollut parempi (B) ja miksi.
- Älä toista prosentteja äläkä luokitusta, ne näkyvät jo käyttäjälle.

Linkit: faktojen siirroilla on tunnisteet (P, A1, A2…, B1…, C1…). Kun lauseen osa kuvaa jotain niistä, kääri se näin: <A1>vastustajan kuningatar lyö sotilaasi c4:ssä</A1>. Käytä 2–4 linkkiä kronologisessa järjestyksessä ja kääri kokonainen sivulause.

Kuvaile siirrot sanoin kuten faktoissa (ei siirtomerkintöjä kuten Nf3 tai Bxc4, ei nuolia kuten b4→d6). Ei markdownia, ei lainausmerkkejä.`;

const TAG = /<([PABC]\d?)>([\s\S]*?)<\/\1>/g;

/** Weak models ramble: keep whole sentences up to ~60 words (at most 4), dropping the made-up tail. */
function clip(text: string, maxWords = 60, maxSentences = 4): string {
  const sentences = text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) ?? [text];
  let out = '';
  let words = 0;
  for (const [i, x] of sentences.entries()) {
    const w = x.replace(/<[^>]+>/g, '').trim().split(/\s+/).length;
    if (i > 0 && (i >= maxSentences || words + w > maxWords)) break;
    out += x;
    words += w;
  }
  return out.trim();
}

/** Plain text with <A1>…</A1> links → parts; links that point nowhere become plain text. */
export function parseExplanation(raw: string, a: GameAnalysis, ply: number): ExplainPart[] {
  const text = clip(raw.replace(/```[a-z]*|```/g, '').trim());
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
  const raw = await askAI(s, {
    effort: s.aiProvider === 'anthropic' ? 'low' : 'medium',
    system: SYSTEM,
    context: facts(a, ply, me),
    messages: [{ role: 'user', content: 'Selitä tämä siirto linkkeineen.' }],
    maxTokens: 1500,
    onText: () => {},
    signal,
  });
  const e = parseExplanation(raw, a, ply);
  if (!e.length) throw new Error('empty');
  cache.set(key, e);
  return e;
}
