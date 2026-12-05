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
export interface Explanation {
  text: string;
  arrows: ExplainArrow[];
}

export const ARROW_RGBA: Record<ArrowColor, string> = {
  green: 'rgba(94, 196, 80, 0.9)',
  red: 'rgba(255, 69, 58, 0.85)',
  blue: 'rgba(10, 132, 255, 0.8)',
};

const PIECE_FI: Record<string, string> = { k: 'kuningas', q: 'kuningatar', r: 'torni', b: 'lähetti', n: 'ratsu', p: 'sotilas' };
const SQ = /^[a-h][1-8]$/;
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

function facts(a: GameAnalysis, ply: number): string {
  const p = a.plies[ply - 1];
  const side = p.color === 'w' ? 'Valkea' : 'Musta';
  const opp = p.color === 'w' ? 'b' : 'w';
  const before = a.positions[ply - 1];
  const after = a.positions[ply];
  const L = [
    `Asema ennen siirtoa (FEN): ${p.fenBefore}`,
    `${side} pelasi ${describeLine(p.fenBefore, [p.uci], 1)}. Luokitus: ${CLS_INFO[p.cls].label}. ${side.toLowerCase()}n voittomahdollisuus ${Math.round(p.wpBefore)} % → ${Math.round(p.wpAfter)} %.`,
  ];
  if (before?.lines[0]?.pv.length) L.push(`Moottorin paras jatko ennen siirtoa: ${describeLine(p.fenBefore, before.lines[0].pv)}`);
  if (before?.lines[1]?.pv.length) L.push(`Toiseksi paras: ${describeLine(p.fenBefore, before.lines[1].pv, 3)}`);
  if (after?.lines[0]?.pv.length) L.push(`Moottorin jatko pelatun siirron jälkeen (vastustaja aloittaa): ${describeLine(after.fen, after.lines[0].pv)}`);
  const h = hanging(after?.fen ?? p.fenBefore, p.color);
  if (h.length) L.push(`Siirron jälkeen suojattomina ja uhattuina (${side.toLowerCase()}n nappulat): ${h.join(', ')}`);
  const ho = after ? hanging(after.fen, opp) : [];
  if (ho.length) L.push(`Vastustajan suojattomat uhatut nappulat: ${ho.join(', ')}`);
  L.push(`Sovelluksen sääntöpohjainen huomio: ${p.text}`);
  return L.join('\n');
}

const SYSTEM = `Olet shakkivalmentaja, joka selittää YHDEN siirron puhelimen näytölle. Pelaaja näkee laudan, johon piirretään nuolesi.

Vastaa VAIN JSON-objektina, ei mitään muuta:
{"text": "...", "arrows": [{"from": "f3", "to": "d4", "color": "green"}]}

text: 1–3 lyhyttä virkettä suomeksi, enintään 45 sanaa. Puhuttele pelaajaa sinuna. Kerro konkreettinen syy: mikä nappula jää suojattomaksi, mitä vastustaja uhkaa, mikä taktiikka (haarukka, kiinnitys, avoin linja…) tai mitä parempi siirto saa aikaan. Viittaa ruutuihin ja nuoliin ("vihreä nuoli", "punainen nuoli"). Ei markdownia.
arrows: 1–3 nuolta, jotka havainnollistavat juuri tätä selitystä. green = parempi siirto tai hyvä idea, red = vastustajan uhka tai vastaisku, blue = muu tärkeä linja. Käytä vain siirtoja, jotka löytyvät annetuista moottorin jatkoista, tai ruutuja, jotka mainitaan faktoissa. Älä keksi muunnelmia itse.`;

function parse(raw: string): Explanation {
  const m = raw.match(/\{[\s\S]*\}/);
  if (m) {
    try {
      const j = JSON.parse(m[0]);
      const arrows: ExplainArrow[] = Array.isArray(j.arrows)
        ? j.arrows
            .filter((x: ExplainArrow) => x && SQ.test(x.from) && SQ.test(x.to) && x.from !== x.to)
            .slice(0, 3)
            .map((x: ExplainArrow) => ({ from: x.from, to: x.to, color: (['green', 'red', 'blue'] as const).includes(x.color) ? x.color : 'blue' }))
        : [];
      if (typeof j.text === 'string' && j.text.trim()) return { text: j.text.trim(), arrows };
    } catch {
      /* fall through */
    }
  }
  return { text: raw.replace(/[{}"]/g, '').trim(), arrows: [] };
}

const cache = new Map<string, Explanation>();
export const cachedExplanation = (key: string) => cache.get(key);

export async function explainMove(s: Settings, a: GameAnalysis, ply: number, key: string, signal?: AbortSignal): Promise<Explanation> {
  const hit = cache.get(key);
  if (hit) return hit;
  const groq = s.aiProvider === 'groq';
  const raw = await (groq ? askGroq : askCoach)({
    apiKey: groq ? s.groqKey : s.apiKey,
    model: groq ? s.groqModel : s.model,
    effort: 'low',
    system: SYSTEM,
    context: facts(a, ply),
    messages: [{ role: 'user', content: 'Selitä tämä siirto lyhyesti ja anna nuolet JSON-muodossa.' }],
    maxTokens: groq ? 2048 : 1500,
    onText: () => {},
    signal,
  });
  const e = parse(raw);
  cache.set(key, e);
  return e;
}
