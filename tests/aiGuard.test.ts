import { readFileSync } from 'fs';
import { describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';

vi.mock('../src/lib/storage', () => ({
  readJson: () => ({}),
  n1: (x: number) => String(x),
  createLocalStore: <T,>(_k: string, v: T) => ({ get: () => v, set: (n: T) => void (v = n), use: () => v }),
}));
import { buildAnalysis, parsePgn } from '../src/lib/analysis';
import { checkAnswer, stripBad } from '../src/lib/aiGuard';
import { engineAnswer, parseEngineQ } from '../src/lib/askEngine';
import { factMoves, positionFacts } from '../src/lib/facts';
import { linkMoves } from '../src/lib/moveLinks';
import { parseFen, sqName } from '../src/lib/chessutil';

const f = JSON.parse(readFileSync(new URL('./fixtures/brilliant.json', import.meta.url), 'utf8'));
const a = buildAnalysis(parsePgn(f.pgn), f.positions, 18);
const facts = factMoves(a);
const p = a.plies.find((x) => x.san === 'Rae8')!;
const n = Math.ceil(p.ply / 2);
const num = (san: string) => `${n}...${san}`;
const legalAt = (fen: string, san: string) => {
  try {
    return !!new Chess(fen).move(san);
  } catch {
    return false;
  }
};
const fake = ['Qxa1', 'Nxa8', 'Bxh8', 'Kxa1', 'Rxh8', 'Qxh1'].find((m) => !facts.bare.has(m) && !legalAt(p.fenBefore, m) && !legalAt(p.fenAfter, m))!;

describe('AI answer check', () => {
  it('accepts game moves and engine moves', () => {
    expect(checkAnswer(`${num('Rae8')} oli hieno uhraus.`, a, facts, p.ply)).toEqual([]);
    expect(checkAnswer(`Paras oli ${num(p.bestSan!)}.`, a, facts, p.ply)).toEqual([]);
  });

  it('flags an invented numbered move and a move that is not legal', () => {
    const legal = new Chess(p.fenBefore).moves().filter((m) => !facts.keyed.has(`b${n}:${m.replace(/[+#]/g, '')}`));
    const bad = checkAnswer(`Parempi oli ${num(legal[0])}. Myös ${fake} voittaa.`, a, facts, p.ply);
    expect(bad.map((b) => b.t)).toEqual([num(legal[0]), fake]);
  });

  it('checks "ratsu f3" claims against the board', () => {
    const b = parseFen(p.fenBefore);
    const rook = sqName(b.findIndex((x) => x?.type === 'r'));
    const empty = sqName(b.findIndex((x, i) => !x && a.plies.every((q) => !parseFen(q.fenAfter)[i])));
    expect(checkAnswer(`Torni ${rook} on aktiivinen.`, a, facts, p.ply)).toEqual([]);
    expect(checkAnswer(`Ratsu ${empty} uhkaa kuningasta.`, a, facts, p.ply)).toHaveLength(1);
  });

  it('strips only the sentences with unbacked claims', () => {
    const text = `Hyvä siirto. ${fake} voittaa kaiken. Jatka samaan malliin!`;
    expect(stripBad(text, checkAnswer(text, a, facts, p.ply))).toBe('Hyvä siirto. Jatka samaan malliin!');
  });

  it('describes the position in words, not FEN', () => {
    const L = positionFacts(p.fenBefore).join('\n');
    expect(L).toMatch(/Valkea: kuningas [a-h][1-8]/);
    expect(L).toMatch(/Siirtovuoro: musta/);
    expect(L).not.toContain('/');
  });
});

describe('engine questions', () => {
  it('parses "Mitä jos 12.Nf3?" and "miksi ei nf3"', () => {
    expect(parseEngineQ('Mitä jos 12.Nf3?')).toEqual({ num: 12, white: true, san: 'Nf3' });
    expect(parseEngineQ('miksi ei nf3')).toMatchObject({ san: 'Nf3' });
    expect(parseEngineQ('Mikä oli paras siirto?')).toBeNull();
  });

  it('compares the move with the game move and gives a linked line', async () => {
    const alt = new Chess(p.fenBefore).moves().find((m) => m !== 'Rae8')!;
    const fake = async (fen: string) => {
      const c = new Chess(fen);
      const m = c.moves({ verbose: true })[0];
      return { fen, depth: 16, bestmove: m.lan, lines: [{ score: { cp: 300 }, pv: [m.lan], depth: 16 }] };
    };
    const t = (await engineAnswer(a, p.ply, `Miksi ei ${alt}?`, fake))!;
    expect(t).toContain(`${num(alt.replace(/[+#]/, ''))}`.slice(0, 6));
    expect(t).toMatch(/Pelattu \d+\.\.\.Rae8: \d+ %/);
    expect(t).toMatch(/huonompi/);
    const refs = linkMoves(a, t, { ply: p.ply }).filter((x) => x.ref).map((x) => x.ref!);
    expect(refs.some((r) => r.includes(','))).toBe(true);
  });
});
