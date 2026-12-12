import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BOARD_THEMES } from '../components/Board';
import { Back, Card, Go, PageHead } from '../components/ui';
import { createLocalStore, useSettings } from '../lib/storage';
import { T } from '../lib/i18n';

export const coordBest = createLocalStore<{ w: number; b: number }>('ratsu.coords', { w: 0, b: 0 });
const FILES = 'abcdefgh';
const ROUND = 30;
const randomSq = (not?: string) => {
  let s: string;
  do s = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  while (s === not);
  return s;
};

/** Coordinate trainer: click the named square, as many as you can in 30 seconds. */
export function Coords() {
  const best = coordBest.use();
  const { boardTheme } = useSettings();
  const t = BOARD_THEMES[boardTheme] ?? BOARD_THEMES.kivi;
  const [side, setSide] = useState<'w' | 'b'>('w');
  const [target, setTarget] = useState<string | null>(null);
  const [left, setLeft] = useState(ROUND);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState<{ sq: string; ok: boolean } | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const running = target !== null;
  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => {
    if (!running || left > 0) return;
    window.clearInterval(timer.current);
    setTarget(null);
    setLast(score);
    if (score > best[side]) coordBest.set((b) => ({ ...b, [side]: score }));
  }, [left, running]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    setScore(0);
    setMiss(0);
    setLeft(ROUND);
    setLast(null);
    setTarget(randomSq());
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => setLeft((x) => x - 1), 1000);
  };

  const click = (sq: string) => {
    if (!target) return;
    const ok = sq === target;
    setFlash({ sq, ok });
    window.setTimeout(() => setFlash((f) => (f?.sq === sq ? null : f)), 250);
    if (ok) {
      setScore((s) => s + 1);
      setTarget(randomSq(target));
    } else setMiss((m) => m + 1);
  };

  const ranks = side === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = side === 'w' ? FILES.split('') : FILES.split('').reverse();
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Back to="harjoittele">{T('Harjoittele')}</Back>
        <div className="coord-board" style={{ '--l': t.light, '--d': t.dark } as CSSProperties}>
          {ranks.map((r) =>
            files.map((f) => {
              const sq = f + r;
              const dark = (FILES.indexOf(f) + r) % 2 === 1;
              return (
                <button
                  key={sq}
                  className={`csq ${dark ? 'd' : 'l'} ${flash?.sq === sq ? (flash.ok ? 'ok' : 'no') : ''}`}
                  onClick={() => click(sq)}
                  aria-label={sq}
                />
              );
            }),
          )}
          {target && <div className="coord-target" key={target}>{target}</div>}
        </div>
      </div>
      <div className="side-col">
        <PageHead title={T('Koordinaatit.')} grey={T('Löydä ruutu nopeasti.')} />
        <Card title={running ? T`${left} s` : last !== null ? T`Tulos ${last}` : T('Napauta oikeaa ruutua')}>
          {running ? (
            <p className="coord-stat">
              <b>{score}</b> {T('oikein ·')} {miss} {T('väärin')}
            </p>
          ) : (
            <>
              <p className="small">{T`Ruudun nimi näkyy laudalla. Napauta ruutua niin monta kertaa kuin ehdit ${ROUND} sekunnissa.`}</p>
              <div className="seg">
                <button className={side === 'w' ? 'on' : ''} onClick={() => setSide('w')}>{T('Valkeat')}</button>
                <button className={side === 'b' ? 'on' : ''} onClick={() => setSide('b')}>{T('Mustat')}</button>
              </div>
              <p className="muted small">{T`Ennätys: valkeat ${best.w} · mustat ${best.b}`}</p>
            </>
          )}
        </Card>
        {!running && <Go onClick={start}>{last !== null ? T('Uusi kierros') : T('Aloita')}</Go>}
      </div>
    </div>
  );
}
