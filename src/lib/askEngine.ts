// "Miksi ei Nf3?" / "Mitä jos Nf3?" answered by the engine alone: no AI key needed, nothing invented.
import { Chess } from 'chess.js';
import { winPctWhite, type GameAnalysis } from './analysis';
import { materialSwing } from './chessutil';
import type { EngineResult, Score } from './engine';
import { numbered } from './facts';
import { SAN } from './moveLinks';

const Q = new RegExp(`^\\s*(?:miksi\\s+ei|miksen|mitä\\s+jos|mitäs\\s+jos|entä(?:s)?(?:\\s+jos)?|entäpä)\\s+(?:(\\d{1,3})\\s?(\\.{3}|…|\\.)\\s?)?(${SAN})\\s*(?:\\?\\s*)?$`, 'iu');

export interface EngineQ {
  num?: number;
  white?: boolean;
  san: string;
}

export function parseEngineQ(q: string): EngineQ | null {
  const m = Q.exec(q);
  if (!m) return null;
  const san = /^[nrqk][a-h1-8x]{2}/.test(m[3]) ? m[3][0].toUpperCase() + m[3].slice(1) : m[3];
  return { num: m[1] ? +m[1] : undefined, white: m[1] ? m[2] === '.' : undefined, san };
}

type Eval = (fen: string) => Promise<EngineResult | null>;

const pct = (s: Score, white: boolean) => Math.round(white ? winPctWhite(s) : 100 - winPctWhite(s));

/** The engine's answer as text with numbered moves (they link to the board), or null when `q` isn't such a question. */
export async function engineAnswer(a: GameAnalysis, ply: number, q: string, evalFen: Eval): Promise<string | null> {
  const eq = parseEngineQ(q);
  if (!eq) return null;
  // the move asked about replaces a game move: the numbered one, or the one looked at, or the next one
  const cands = eq.num ? [(eq.num - 1) * 2 + (eq.white ? 1 : 2)] : ply ? [ply, ply + 1] : [];
  if (!cands.length) return 'Valitse ensin laudalta siirto, jonka tilalle kysyt, tai kirjoita siirto numeron kanssa (esim. 12.Nf3).';
  let at = 0;
  let fen = '';
  let san = '';
  let uci = '';
  for (const k of cands) {
    const p = a.plies[k - 1];
    const before = p?.fenBefore ?? (k === a.plies.length + 1 ? a.plies[k - 2]?.fenAfter : undefined);
    if (!before) continue;
    try {
      const m = new Chess(before).move(eq.san);
      at = k;
      fen = m.after;
      san = m.san;
      uci = m.from + m.to + (m.promotion ?? '');
      break;
    } catch {
      /* not legal here */
    }
  }
  if (!at) return `${eq.san} ei ole laillinen siirto tässä asemassa.`;
  const white = at % 2 === 1;
  const n = Math.ceil(at / 2);
  const label = `${n}${white ? '.' : '...'}${san}`;
  const game = a.plies[at - 1];
  const after = new Chess(fen);
  if (after.isCheckmate()) return `${label} on matti!`;
  if (after.isStalemate()) return `${label} on patti, eli peli päättyy tasapeliin.`;
  const r = await evalFen(fen);
  const line = r?.lines[0];
  if (!line) return 'Moottori ei vastannut. Yritä uudelleen.';
  const L: string[] = [];
  const alt = pct(line.score, white);
  L.push(`${label}: voittomahdollisuutesi ${alt} %.`);
  if (game && game.uci === uci) L.push('Tämä on pelissä pelattu siirto.');
  else if (game) {
    const gs = a.positions[at]?.lines[0]?.s;
    if (gs) {
      const was = pct(gs, white);
      const verdict = alt - was > 3 ? `${san} olisi ollut parempi.` : was - alt > 3 ? `${san} olisi ollut huonompi.` : 'Suunnilleen yhtä hyvä.';
      L.push(`Pelattu ${n}${white ? '.' : '...'}${game.san}: ${was} %. ${verdict}`);
    }
  }
  if (line.pv.length) {
    L.push(`Moottorin jatko: ${label} ${numbered(fen, line.pv.slice(0, 5))}`.replace(`${label} ${n}...`, `${label} `));
    const me = white ? 'w' : 'b';
    const sw = materialSwing(fen, line.pv, me, 6).swing;
    const mate = line.score.mate;
    if (mate !== undefined && (white ? mate < 0 : mate > 0)) L.push('Vastustaja pääsee mattiin.');
    else if (sw <= -2) L.push(`Jatkossa menetät ${-sw} sotilaan arvon.`);
    else if (sw >= 2) L.push(`Jatkossa voitat ${sw} sotilaan arvon.`);
  }
  return L.join('\n');
}
