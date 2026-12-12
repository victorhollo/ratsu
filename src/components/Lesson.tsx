// The coach's lesson: the game's costliest moments played out on the board.
// Each one goes: see what happened → find a better move yourself → see why it is better. Engine only, no AI.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Chess } from 'chess.js';
import { winPct, type Cls, type GameAnalysis, type PlyAnalysis } from '../lib/analysis';
import { uciLineToSan, type Color } from '../lib/chessutil';
import type { Score } from '../lib/engine';
import { ARROW_RGBA, gameMove, lesson, type ArrowColor, type ShowStep } from '../lib/explain';
import { evalOnce } from '../lib/live';
import { playMoveSound } from '../lib/sound';
import type { BoardArrow, BoardMove } from './Board';
import { ClsIcon } from './ClsIcon';
import { Icon } from './Icon';
import { Card, Go, Steady } from './ui';
import { T } from '../lib/i18n';

const MAX = 4;
const FRAME_MS = 1100;
const TINT: Record<ArrowColor, string> = { red: 'rgba(214, 58, 46, 0.5)', green: 'rgba(62, 138, 48, 0.5)', blue: 'rgba(52, 98, 163, 0.4)' };

interface Frame {
  fen: string;
  san?: string;
  last?: [string, string];
  arrows: BoardArrow[];
  tint: Record<string, CSSProperties>;
  badge?: { square: string; cls: Cls };
  score?: Score;
}
type Phase = 'bad' | 'try' | 'good';
interface Tried {
  m: BoardMove;
  state: 'check' | 'wrong' | 'unknown';
  reply?: Frame;
  replySan?: string;
}

/** The user's costliest mistakes in game order; small slips only when there is nothing bigger. */
function pickMoments(a: GameAnalysis, me?: Color): PlyAnalysis[] {
  const of = (cls: Cls[]) => a.plies.filter((p) => cls.includes(p.cls) && (!me || p.color === me) && p.bestUci && p.bestUci !== p.uci);
  const big = of(['blunder', 'mistake', 'miss']);
  return (big.length ? big : of(['inaccuracy'])).sort((x, y) => y.loss - x.loss).slice(0, MAX).sort((x, y) => x.ply - y.ply);
}

const still = (fen: string, score?: Score): Frame => ({ fen, score, arrows: [], tint: {} });
const stepFrame = (s: ShowStep, score?: Score): Frame => ({
  fen: s.fen,
  san: s.san,
  last: [s.from, s.to],
  arrows: [{ from: s.from, to: s.to, color: ARROW_RGBA[s.color] }, ...s.hits.map((h) => ({ from: s.to, to: h, color: ARROW_RGBA[s.color] }))],
  tint: Object.fromEntries([s.to, ...s.hits].map((q) => [q, { backgroundColor: TINT[s.color] }])),
  score,
});

const label = (p: PlyAnalysis) => `${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '…'} ${p.san}`;

/** `active`: the coach tab is open. The lesson keeps its place while the user is elsewhere. */
export function useLesson(a: GameAnalysis, me: Color | undefined, active: boolean) {
  const moments = useMemo(() => pickMoments(a, me), [a, me]);
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [ph, setPh] = useState<Phase>('bad');
  const [k, setK] = useState(0);
  const [auto, setAuto] = useState(true);
  const [tried, setTried] = useState<Tried | null>(null);
  const [hint, setHint] = useState(false);
  const [note, setNote] = useState('');
  const [found, setFound] = useState<Set<number>>(new Set());
  const run = useRef(0);
  const p = moments[i] as PlyAnalysis | undefined;

  const show = useMemo(() => {
    if (!p) return null;
    const { bad, good } = lesson(gameMove(a, p.ply), me);
    const before = a.positions[p.ply - 1]?.lines[0]?.s;
    const after = a.positions[p.ply]?.lines[0]?.s;
    const sq: [string, string] = [p.uci.slice(0, 2), p.uci.slice(2, 4)];
    const goodFrames = good.steps.map((s) => stepFrame(s, before));
    if (goodFrames[0]) goodFrames[0].badge = { square: good.steps[0].to, cls: 'best' };
    return {
      text: { bad: bad.text, good: good.text },
      frames: {
        bad: [still(p.fenBefore, before), { ...still(p.fenAfter, after), san: p.san, last: sq, badge: { square: sq[1], cls: p.cls } }, ...bad.steps.map((s) => stepFrame(s, after))],
        good: [still(p.fenBefore, before), ...goodFrames],
      } as Record<'bad' | 'good', Frame[]>,
    };
  }, [a, p, me]);

  const frames = show && ph !== 'try' ? show.frames[ph] : [];
  const live = on && active && !!show;
  useEffect(() => {
    if (!live || !auto || k >= frames.length - 1) return;
    const t = setTimeout(() => setK(k + 1), k === 0 ? 700 : FRAME_MS);
    return () => clearTimeout(t);
  }, [live, auto, k, frames.length, ph, i]);

  const enter = (nph: Phase, ni = i, from = 0) => {
    run.current++;
    setI(ni);
    setPh(nph);
    setK(from);
    setAuto(true);
    setTried(null);
    setHint(false);
    if (nph !== 'good') setNote('');
  };
  const solved = (text: string, from: number) => {
    playMoveSound('success');
    setFound((f) => new Set(f).add(i));
    setNote(text);
    enter('good', i, from);
  };

  const onMove = async (m: BoardMove) => {
    if (!p || ph !== 'try' || tried) return;
    if (m.uci === p.bestUci) return solved(T('Oikein!'), 1);
    const also = T`${m.san} on myös hyvä. Moottorin valinta on ${p.bestSan}.`;
    const equal = a.positions[p.ply - 1].lines.some((l) => l.pv[0] === m.uci && winPct(l.s, p.color) >= p.wpBefore - 3);
    if (m.san.endsWith('#') || (equal && m.uci !== p.uci)) return solved(also, 0);
    const id = ++run.current;
    const stored = m.uci === p.uci ? a.positions[p.ply]?.lines[0] : undefined;
    let pv = stored?.pv;
    let score = stored?.s;
    if (!stored) {
      setTried({ m, state: 'check' });
      const r = await Promise.race([evalOnce(m.fenAfter, 14), new Promise<null>((ok) => setTimeout(() => ok(null), 12000))]);
      if (id !== run.current) return;
      pv = r?.lines[0]?.pv;
      score = r?.lines[0]?.score;
      if (!score) return setTried({ m, state: 'unknown' });
      if (p.wpBefore - winPct(score, p.color) <= 5) return solved(also, 0);
    }
    playMoveSound('error');
    // the answer to the tried move is played on the board: that is why it doesn't work
    const u = pv?.[0];
    const san = u ? uciLineToSan(m.fenAfter, [u])[0] : undefined;
    const reply = u && san ? replyFrame(m.fenAfter, u, san, score) : undefined;
    setTried({ m, state: 'wrong' });
    if (reply) setTimeout(() => id === run.current && setTried({ m, state: 'wrong', reply, replySan: san }), 500);
  };

  let frame: Frame | null = null;
  if (live) {
    if (ph !== 'try') frame = frames[Math.min(k, frames.length - 1)];
    else if (tried) frame = tried.reply ?? { ...still(tried.m.fenAfter), last: [tried.m.from, tried.m.to] };
    else {
      frame = still(p!.fenBefore, show!.frames.bad[0].score);
      if (hint) frame.tint = { [p!.bestUci!.slice(0, 2)]: { backgroundColor: TINT.blue } };
    }
  }

  const step = (d: number) => {
    if (ph === 'try') return;
    setAuto(false);
    setK(Math.max(0, Math.min(frames.length - 1, k + d)));
  };

  return {
    moments, on, i, ph, tried, hint, note, found, p, me,
    text: show?.text,
    frame,
    n: ph === 'try' ? (tried ? (tried.reply ? 2 : 1) : 0) : k,
    movable: live && ph === 'try' && !tried ? p!.color : (false as const),
    onMove,
    step,
    start: () => {
      setFound(new Set());
      enter('bad', 0);
      setOn(true);
    },
    stop: () => {
      run.current++;
      setOn(false);
    },
    enter,
    retry: () => enter('try'),
    giveHint: () => setHint(true),
  };
}

function replyFrame(fen: string, uci: string, san: string, score?: Score): Frame {
  const c = new Chess(fen);
  c.move(san);
  return stepFrame({ fen: c.fen(), from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'red', san, hits: [] }, score);
}

export function LessonCard({ l, onTouch }: { l: ReturnType<typeof useLesson>; onTouch: () => void }) {
  const { moments, p, ph, tried, i } = l;
  /** any lesson button brings the lesson back to the board from a linked move */
  const act = (f: () => void) => () => {
    onTouch();
    f();
  };
  if (!moments.length)
    return (
      <Card title={T('Oppitunti')}>
        <p className="muted">{l.me ? T('Et tehnyt tässä pelissä selviä virheitä. Hienoa!') : T('Tässä pelissä ei ollut selviä virheitä.')}</p>
      </Card>
    );
  if (!l.on || !p)
    return (
      <Card title={T('Oppitunti')}>
        <p>
          {moments.length === 1 ? T('Pelin tärkein hetki') : T`Pelin ${moments.length} tärkeintä hetkeä`} {T('laudalla: katso mitä tapahtui ja etsi itse parempi siirto.')}
        </p>
        <Go wide onClick={act(l.start)}>{T('Aloita oppitunti')}</Go>
      </Card>
    );
  const last = i === moments.length - 1;
  const opp = l.me && p.color !== l.me ? T('sinä vastaat') : l.me ? T('vastustaja vastaa') : T('vastaus on');
  return (
    <Card
      className="lesson"
      title={
        <span className="ls-dots">
          {moments.map((m, j) => (
            <button key={m.ply} className={`ls-dot ${j === i ? 'on' : ''}`} onClick={act(() => l.enter('bad', j))} aria-label={T`Hetki ${j + 1}: ${label(m)}`}>
              {l.found.has(j) ? <Icon name="check" /> : j + 1}
            </button>
          ))}
        </span>
      }
      actions={<button className="btn small ghost" onClick={act(l.stop)}>{T('Lopeta')}</button>}
    >
      <h2>
        {ph === 'good' ? (
          <>
            <ClsIcon cls="best" size={24} /> {T('Parempi oli')} {p.bestSan}
          </>
        ) : ph === 'try' ? (
          T`Löydä parempi siirto ${p.color === 'w' ? T('valkeilla') : T('mustilla')}`
        ) : (
          <>
            <ClsIcon cls={p.cls} size={24} /> {l.me ? T('Pelasit') : T('Pelattiin')} {label(p)}
          </>
        )}
      </h2>
      <Steady>
        {ph === 'good' && l.note && <p className="ok-text">{l.note}</p>}
        {ph !== 'try' && <p>{l.text?.[ph]}</p>}
        {ph === 'try' && (
          <p className={tried?.state === 'wrong' ? 'error-text' : tried ? 'muted' : undefined}>
            {!tried
              ? l.hint
                ? T('Siirrä sinisellä merkittyä nappulaa.')
                : T('Tee siirto laudalla.')
              : tried.state === 'check'
                ? T('Tarkistetaan…')
                : tried.state === 'unknown'
                  ? T('Siirtoa ei saatu arvioitua. Yritä uudelleen.')
                  : `${tried.m.uci === p.uci ? T`${tried.m.san} on sama siirto kuin pelissä` : T`${tried.m.san} ei ole riittävän hyvä`}${tried.replySan ? `: ${opp} ${tried.replySan}` : ''}.`}
          </p>
        )}
      </Steady>
      <div className="move-actions">
        {ph === 'try' ? (
          <>
            {tried ? (
              <button className="btn primary" disabled={tried.state === 'check'} onClick={act(l.retry)}>{T('Yritä uudelleen')}</button>
            ) : (
              <button className="btn" disabled={l.hint} onClick={act(l.giveHint)}>
                <Icon name="bulb" /> {T('Vihje')}
              </button>
            )}
            <button className="btn" onClick={act(() => l.enter('good'))}>{T('Näytä ratkaisu')}</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={act(() => l.enter(ph))}>{T('Katso uudelleen')}</button>
            {ph === 'bad' ? (
              <button className="btn primary" onClick={act(() => l.enter('try'))}>{T('Kokeile itse')}</button>
            ) : last ? (
              <button className="btn primary" onClick={act(l.stop)}>{T('Valmis')}</button>
            ) : (
              <button className="btn primary" onClick={act(() => l.enter('bad', i + 1))}>{T('Seuraava hetki')}</button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
