import { useEffect, useRef, useState } from 'react';
import { MiniBoard } from '../components/Board';
import { Back, Card, Go, PageHead, Spinner } from '../components/ui';
import { loadPuzzles, type Puzzle } from '../lib/puzzles';
import { createLocalStore } from '../lib/storage';
import { T } from '../lib/i18n';

type Mode = 'vari' | 'ratsu' | 'materiaali';
export const visionBest = createLocalStore<Record<Mode, number>>('ratsu.vision', { vari: 0, ratsu: 0, materiaali: 0 });
const ROUND = 30;
const FILES = 'abcdefgh';
const MODES: { id: Mode; label: string; info: string }[] = [
  { id: 'vari', label: T('Ruudun väri'), info: T('Onko ruutu vaalea vai tumma? Ilman lautaa. 30 sekuntia.') },
  { id: 'ratsu', label: T('Ratsun hypyt'), info: T('Montako ratsun siirtoa ruudusta toiseen? Mieti päässäsi. 30 sekuntia.') },
  { id: 'materiaali', label: T('Laske materiaali'), info: T('Kumpi on materiaalissa edellä ja paljonko? Sotilas 1, lähetti ja ratsu 3, torni 5, kuningatar 9. 30 sekuntia.') },
];

const sqs = () => FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
const isDark = (sq: string) => (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 1;
function knightDist(a: string, b: string): number {
  const start = [FILES.indexOf(a[0]), Number(a[1]) - 1];
  const goal = FILES.indexOf(b[0]) * 8 + Number(b[1]) - 1;
  const seen = new Map<number, number>([[start[0] * 8 + start[1], 0]]);
  const q = [start];
  while (q.length) {
    const [f, r] = q.shift()!;
    const d = seen.get(f * 8 + r)!;
    if (f * 8 + r === goal) return d;
    for (const [df, dr] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
      const nf = f + df, nr = r + dr;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7 || seen.has(nf * 8 + nr)) continue;
      seen.set(nf * 8 + nr, d + 1);
      q.push([nf, nr]);
    }
  }
  return 0;
}
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function materialDiff(fen: string) {
  let d = 0;
  for (const ch of fen.split(' ')[0]) {
    const v = VAL[ch.toLowerCase()];
    if (v !== undefined) d += ch === ch.toUpperCase() ? v : -v;
  }
  return d;
}
const signed = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');

interface Q { text: string; fen?: string; answer: string; options: string[] }
function makeQ(mode: Mode, puzzles: Puzzle[]): Q {
  if (mode === 'vari') {
    const s = sqs();
    return { text: s, answer: isDark(s) ? T('Tumma') : T('Vaalea'), options: [T('Vaalea'), T('Tumma')] };
  }
  if (mode === 'ratsu') {
    let a: string, b: string, dd: number;
    do {
      a = sqs();
      b = sqs();
      dd = knightDist(a, b);
    } while (a === b || dd > 4);
    return { text: `${a} → ${b}`, answer: String(dd), options: ['1', '2', '3', '4', '5', '6'] };
  }
  // material: a real puzzle position with an imbalance now and then
  let p = puzzles[Math.floor(Math.random() * puzzles.length)];
  for (let k = 0; k < 4 && materialDiff(p.fen) === 0 && Math.random() < 0.7; k++) p = puzzles[Math.floor(Math.random() * puzzles.length)];
  const d = Math.max(-9, Math.min(9, materialDiff(p.fen)));
  const lo = Math.max(-9, d - 2 - Math.floor(Math.random() * 3));
  const options = Array.from({ length: 5 }, (_, i) => signed(lo + i));
  return { text: T('Valkean näkökulmasta'), fen: p.fen, answer: signed(d), options };
}

/** Board vision drills: square colours, knight distances and material counting, all against the clock. */
export function Vision() {
  const best = visionBest.use();
  const [mode, setMode] = useState<Mode>('vari');
  const [puzzles, setPuzzles] = useState<Puzzle[] | null>(null);
  const [q, setQ] = useState<Q | null>(null);
  const [left, setLeft] = useState(ROUND);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [last, setLast] = useState<{ score: number; record: boolean } | null>(null);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    loadPuzzles().then(setPuzzles);
    return () => window.clearInterval(timer.current);
  }, []);
  useEffect(() => {
    if (!q || left > 0) return;
    window.clearInterval(timer.current);
    setQ(null);
    const record = score > best[mode];
    setLast({ score, record });
    if (record) visionBest.set((b) => ({ ...b, [mode]: score }));
  }, [left, q]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!puzzles) return <Spinner board text={T('Ladataan…')} />;
  const start = () => {
    setScore(0);
    setMiss(0);
    setLeft(ROUND);
    setLast(null);
    setFlash(null);
    setQ(makeQ(mode, puzzles));
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => setLeft((x) => x - 1), 1000);
  };
  const pick = (o: string) => {
    if (!q) return;
    const ok = o === q.answer;
    if (ok) setScore((s) => s + 1);
    else setMiss((m) => m + 1);
    setFlash({ ok, text: ok ? T('Oikein') : q.fen ? T`Väärin – oikea: ${q.answer}` : q.text.includes('→') ? T`Väärin – ${q.text}: ${q.answer}` : T`Väärin – ${q.text} oli ${q.answer.toLowerCase()}` });
    setQ(makeQ(mode, puzzles));
  };
  const info = MODES.find((m) => m.id === mode)!;
  return (
    <div className="page narrow">
      <Back to="harjoittele">{T('Harjoittele')}</Back>
      <PageHead title={T('Näkökyky.')} grey={T('Lauta päässä.')} />
      {!q && (
        <div>
          <div className="seg">
            {MODES.map((m) => (
              <button key={m.id} className={mode === m.id ? 'on' : ''} onClick={() => { setMode(m.id); setLast(null); }}>{m.label}</button>
            ))}
          </div>
        </div>
      )}
      <Card title={q ? T`${left} s · ${score} oikein` : last ? T`Tulos ${last.score}${last.record ? T(' – uusi ennätys!') : ''}` : info.label}>
        {q ? (
          <div className="vision-q">
            {q.fen && <div className="vision-board"><MiniBoard fen={q.fen} /></div>}
            <div className="vision-text">{q.text}</div>
            <div className="vision-opts">
              {q.options.map((o) => (
                <button key={o} className="btn big" onClick={() => pick(o)}>{o}</button>
              ))}
            </div>
            <p className={`small ${flash ? (flash.ok ? 'ok-text' : 'error-text') : 'muted'}`}>{flash?.text ?? ' '}</p>
          </div>
        ) : (
          <>
            <p className="small">{info.info}</p>
            {last && <p className="muted small">{T`${miss} väärin.`}</p>}
            <p className="muted small">{T`Ennätys: ${best[mode]}`}</p>
            <Go onClick={start}>{last ? T('Uusi kierros') : T('Aloita')}</Go>
          </>
        )}
      </Card>
    </div>
  );
}
