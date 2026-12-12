import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ARROW_RGBA, explain, explainText, gameMove, resolveRef, type ArrowColor, type Explained } from '../lib/explain';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { Material } from '../components/Material';
import { EvalGraph } from '../components/EvalGraph';
import { MoveList } from '../components/MoveList';
import { EngineLines, useLiveEval } from '../components/EngineLines';
import { CoachChat } from '../components/CoachChat';
import { LessonCard, useLesson } from '../components/Lesson';
import { Insights } from '../components/Insights';
import { RuleDebrief, RuleNote } from '../components/RuleNote';
import { useProfile } from '../lib/useProfile';
import { Icon } from '../components/Icon';
import { Back, Card, ClsIcon, Go, NavButtons, Spinner, Reveal, Steady, useArrowKeys, useStill } from '../components/ui';
import { useStepSound } from '../lib/sound';
import { CLS_INFO, CLS_ORDER, PHASE_FI, formatScore, winPctWhite, type Cls, type GameAnalysis, type Phase, type PlyAnalysis, type StoredLine } from '../lib/analysis';
import { TOP_N, classifyLine, offerEval, useEvals } from '../lib/variation';
import { gameContext } from '../lib/ai';
import { checkAnswer } from '../lib/aiGuard';
import { engineAnswer } from '../lib/askEngine';
import { factMoves } from '../lib/facts';
import { evalOnce, findThreat } from '../lib/live';
import { linkMoves, moveView } from '../lib/moveLinks';
import { formatLine, uciLineToSan } from '../lib/chessutil';
import { courseForOpening } from '../lib/coach';
import { moveNotes, n1, loadGame, type StoredGame } from '../lib/storage';
import { copyText, download, fileSafe, reviewCard, shareOrDownload } from '../lib/share';
import { logActivity, activity, dayStart } from '../lib/activity';
import { navigate } from '../lib/router';
import { leftRepertoire, posKey, repDueNow, START } from '../lib/repertoire';
import { COURSES } from '../data/openingCourses';
import type { Score } from '../lib/engine';
import { T } from '../lib/i18n';

/** Engine eval for a chat question; gives up after 15 s. */
const evalWithin = (fen: string) => Promise.race([evalOnce(fen, 16), new Promise<null>((r) => setTimeout(() => r(null), 15000))]);

const ERR = new Set<Cls>(['mistake', 'blunder', 'miss']);
const GOODISH = new Set<Cls>(['best', 'book', 'forced', 'brilliant', 'great']);
const KEY = new Set<Cls>(['brilliant', 'great', 'miss', 'mistake', 'blunder']);
/** A retried move counts as found when it is at least this good. */
const FOUND = new Set<Cls>(['brilliant', 'great', 'best', 'excellent', 'book', 'forced']);
const BEST_RGB = '62, 138, 48';
const ENGINE_RGB = '52, 98, 163';
/** An arrow's strength by how many win-% points its move loses to the best one: equally good moves look the same, a bad one is barely there. */
const strength = (loss: number) => (loss <= 2 ? 0.9 : loss <= 5 ? 0.55 : loss <= 10 ? 0.32 : 0.16);
const topArrows = (lines: { uci?: string; s: Score }[] | undefined, rgb: string, skip?: string) =>
  (lines ?? [])
    .slice(0, TOP_N)
    .filter((l) => l.uci && l.uci !== skip)
    .flatMap((l) => uciArrow(l.uci, `rgb(${rgb})`).map((a) => ({ ...a, opacity: strength(Math.abs(winPctWhite(l.s) - winPctWhite(lines![0].s))) })));

type Tab = 'summary' | 'moves' | 'insights' | 'ai';

interface Vari {
  base: number;
  moves: BoardMove[];
  idx: number;
  /** Game ply to come back to ("Palaa peliin"); defaults to base. */
  ret?: number;
  /** Opened with "Paras jatko" for this ply: show why the best move is better. */
  best?: number;
  /** "Yritä uudelleen": the user looks for a better move than the game's one at ret. */
  retry?: boolean;
}

/** Up to this many moves away the board walks there move by move; farther jumps fade in. */
const WALK_MAX = 4;
const STEP_MS = 230;

function uciToMoves(fen: string, uci: string[]): BoardMove[] {
  const c = new Chess(fen);
  const out: BoardMove[] = [];
  for (const u of uci) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
      out.push({ from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci: u, fenAfter: c.fen() });
    } catch {
      break;
    }
  }
  return out;
}

const clockFmt = (s?: number) => (s === undefined ? '' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
const moveNo = (ply: number, color: 'w' | 'b') => `${Math.ceil(ply / 2)}${color === 'w' ? '.' : '…'}`;

/** Phase accuracy shown with the matching classification badge, like chess.com. */
const accCls = (acc: number): Cls =>
  acc >= 90 ? 'best' : acc >= 80 ? 'excellent' : acc >= 65 ? 'good' : acc >= 50 ? 'inaccuracy' : acc >= 35 ? 'mistake' : 'blunder';

export function Review({ id, startPly, back }: { id: string; startPly?: number; back?: string }) {
  const [g, setG] = useState<StoredGame | null | undefined>(undefined);
  useEffect(() => {
    setG(undefined);
    loadGame(id).then((x) => {
      setG(x ?? null);
      // opening a review counts for the daily plan's "look at this game" item (once per game per day)
      if (x && !activity.get().some((a) => a.k === 'review' && a.d === id && a.t >= dayStart())) logActivity('review', id);
    });
  }, [id]);
  if (g === undefined) return <Spinner text={T('Ladataan peliä…')} />;
  if (g === null)
    return (
      <Card title={T('Peliä ei löytynyt')}>
        <button className="btn" onClick={() => navigate('analyysi')}>{T('Takaisin')}</button>
      </Card>
    );
  return <ReviewView key={id} g={g} startPly={startPly} back={back} />;
}

function ReviewView({ g, startPly, back }: { g: StoredGame; startPly?: number; back?: string }) {
  const a: GameAnalysis = g.analysis;
  const me = g.summary.userColor;
  const games = useProfile()?.games;
  const n = a.plies.length;
  const start = startPly && startPly > 0 && startPly <= n ? startPly : 0;
  const [ply, setPly] = useState(start);
  // "Mitä vastustaja uhkasi?": the opponent's threat before an own mistake
  // phone: best lines, best continuation and threat behind "Näytä lisää", so the move card stays short
  const [more, setMore] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  const [threatView, setThreatView] = useState<{ ply: number; fen: string; from: string; to: string; san: string } | 'none' | 'wait' | null>(null);
  const plyNow = useRef(ply);
  plyNow.current = ply;
  useEffect(() => setThreatView(null), [ply]);
  const [vari, setVari] = useState<Vari | null>(null);
  const [flip, setFlip] = useState(me === 'b');
  // until the user touches the switch, the engine is on only in own lines
  const [engine, setEngine] = useState<boolean | null>(null);
  // while a retry is unsolved, nothing on the board gives the answer away
  const hideEngine = !!vari?.retry;
  const engineOn = !hideEngine && (engine ?? !!vari);
  // a link to a given move opens straight on it, with the move's explanation
  const [tab, setTabRaw] = useState<Tab>(start ? 'moves' : 'summary');
  // panels stay mounted after the first visit: switching tabs (e.g. tapping a key moment) is just a visibility toggle
  const [seen, setSeen] = useState<Record<Tab, boolean>>({ summary: true, moves: !!start, insights: false, ai: false });
  const setTab = useCallback((t: Tab | ((t: Tab) => Tab)) => {
    setTabRaw((cur) => {
      const nt = typeof t === 'function' ? t(cur) : t;
      setSeen((s) => (s[nt] ? s : { ...s, [nt]: true }));
      return nt;
    });
  }, []);

  const { side, onWheel } = useStill(tab);

  const p = ply > 0 && !vari ? a.plies[ply - 1] : null;
  const fen = vari ? (vari.idx > 0 ? vari.moves[vari.idx - 1].fenAfter : a.positions[vari.base].fen) : a.positions[ply].fen;
  const ls = useLesson(a, me, tab === 'ai');
  const lf = ls.frame;
  const liveFen = engineOn && !lf ? fen : null;
  const live = useLiveEval(liveFen, 22, 3);

  // own lines are classified like the game's moves; every shown move also lists the engine's three best options
  const baseFen = vari ? a.positions[vari.base].fen : null;
  const evalFens = useMemo(
    () => (vari ? [baseFen!, ...vari.moves.map((m) => m.fenAfter)] : p && tab === 'moves' ? [p.fenBefore] : []),
    [vari?.moves, baseFen, p, tab], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const evals = useEvals(evalFens, a.depth, liveFen, vari ? vari.idx + 1 : 1);
  useEffect(() => {
    if (live) offerEval(live, a.depth);
  }, [live, a.depth]);
  // the bar stays where it was until the position (or a move tried in the lesson) has a score
  const lastScore = useRef<Score | undefined>(undefined);
  const score = lf ? lf.score : (live?.lines[0]?.score ?? (vari ? evals[vari.idx]?.lines[0]?.s : a.positions[ply]?.lines[0]?.s));
  if (score) lastScore.current = score;
  const evalScore = lastScore.current;
  const vPlies = useMemo(
    () => (vari ? classifyLine(a, vari.base, vari.moves, evals.slice(1)) : []),
    [a, vari?.base, vari?.moves, evals], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // a line starts one step before its first move (it is played out on the board), but its card is about that move from the start
  const vi = vari ? Math.max(1, vari.idx) : 0;
  const vp: PlyAnalysis | undefined = vari ? vPlies[vi - 1] : undefined;
  /** the first move of a retry, judged like a game move */
  const tryP: PlyAnalysis | undefined = vari?.retry && vari.moves.length ? vPlies[0] : undefined;
  /** the three best moves in the position before the move on show */
  const topLines: StoredLine[] | undefined = vari
    ? (evals[vi - 1]?.lines ?? (vi === 1 ? a.positions[vari.base].lines : undefined))
    : p
      ? (evals[0]?.lines ?? a.positions[p.ply - 1]?.lines)
      : undefined;

  // why the move on show is good or bad; linked phrases show their position on the board: hover (mouse) previews, a tap pins
  const x = useMemo<Explained | null>(() => {
    if (!vari) return ply > 0 ? gameMove(a, ply) : null;
    if (vari.best && vi === 1) return gameMove(a, vari.best);
    return vp ? { p: vp, before: vi === 1 ? a.positions[vari.base] : evals[vi - 1], after: evals[vi], prev: vi === 1 ? a.plies[vari.base - 1] : vPlies[vi - 2] } : null;
  }, [a, ply, vari, vi, vp]); // eslint-disable-line react-hooks/exhaustive-deps
  const lfRef = useRef(lf);
  lfRef.current = lf;
  const [refHover, setRefHover] = useState<string | null>(null);
  const [refPin, setRefPin] = useState<string | null>(null);
  useEffect(() => {
    setRefHover(null);
    setRefPin(null);
  }, [ply, vari, tab]);
  const refNow = refHover ?? refPin;
  const chatRef = !!refNow && /^\d+\//.test(refNow); // "answer/place/move": a move in the coach's answer
  const chatView = useMemo(() => (chatRef ? moveView(a, refNow!.split('/')[2]) : null), [a, chatRef, refNow]);
  const refView = useMemo(() => chatView ?? (x && refNow && !chatRef ? resolveRef(x, refNow) : null), [x, refNow, chatView, chatRef]);
  const pinRef = (r: string) => setRefPin((o) => (o === r ? null : r));
  /** the move the user was looking at when each question was asked */
  const asked = useRef<Record<number, number>>({});
  const facts = useMemo(() => factMoves(a), [a]);
  const linkAnswer = (i: number) => () => {
    const ctx = { ply: asked.current[i] ?? 0 };
    let k = 0;
    return (text: string) =>
      linkMoves(a, text, ctx).map((q, j) => {
        const id = q.ref && `${i}/${k++}/${q.ref}`;
        return id ? <RefLink key={j} id={id} color={moveView(a, q.ref!)?.color ?? 'blue'} on={refNow} onHover={setRefHover} onPin={pinRef}>{q.t}</RefLink> : q.t;
      });
  };
  const err = !!p && ERR.has(p.cls) && (!me || p.color === me);
  const why = x && <Why x={x} me={me} on={refNow} onHover={setRefHover} onPin={pinRef} />;

  // multi-step board changes play out move by move instead of jumping
  const timers = useRef<number[]>([]);
  const stopSeq = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const seq = useCallback(
    (steps: (() => void)[]) => {
      stopSeq();
      steps.forEach((f, i) => (i === 0 ? f() : timers.current.push(window.setTimeout(f, i * STEP_MS))));
    },
    [stopSeq],
  );
  useEffect(() => stopSeq, [stopSeq]);
  const plyRef = useRef(ply);
  plyRef.current = ply;
  const variRef = useRef(vari);
  variRef.current = vari;

  const go = useCallback(
    (k: number) => {
      const to = Math.max(0, Math.min(n, k));
      const from = plyRef.current;
      const d = to - from;
      if (variRef.current || Math.abs(d) <= 1 || Math.abs(d) > WALK_MAX) {
        stopSeq();
        setVari(null);
        setPly(to);
        return;
      }
      seq(Array.from({ length: Math.abs(d) }, (_, i) => () => setPly(from + Math.sign(d) * (i + 1))));
    },
    [n, seq, stopSeq],
  );
  /** Leave a variation: unwind its moves on the board, then step back into the game. */
  const backToGame = () => {
    const v = vari;
    if (!v) return;
    const ret = v.ret ?? v.base;
    if (v.idx + (ret - v.base) > WALK_MAX + 1) return go(ret);
    const steps: (() => void)[] = [];
    for (let i = v.idx - 1; i >= 0; i--) steps.push(() => setVari({ ...v, idx: i }));
    steps.push(() => {
      setVari(null);
      setPly(v.base);
    });
    for (let k = v.base + 1; k <= ret; k++) steps.push(() => setPly(k));
    if (v.idx === 0) steps.shift();
    seq(steps);
  };
  const goMove = useCallback(
    (k: number) => {
      go(k);
      setTab('moves');
    },
    [go, setTab],
  );
  const debrief = useMemo(() => me && <RuleDebrief a={a} me={me} g={g} games={games} onMoment={goMove} />, [a, me, g, games, goMove]);
  const prev = () => {
    if (lf) return setRefPin(null), ls.step(-1);
    stopSeq();
    if (vari) {
      if (vari.idx > 1) setVari({ ...vari, idx: vari.idx - 1 });
      else go(vari.base);
    } else go(ply - 1);
  };
  const next = () => {
    if (lf) return setRefPin(null), ls.step(1);
    stopSeq();
    if (vari) {
      if (vari.idx < vari.moves.length) setVari({ ...vari, idx: vari.idx + 1 });
    } else go(ply + 1);
  };
  const first = () => (lf ? (setRefPin(null), ls.step(-99)) : go(0));
  const end = () => (lf ? (setRefPin(null), ls.step(99)) : go(n));
  /** the graph picks a game move: the lesson gives the board back */
  const graphGo = useCallback((k: number) => { ls.stop(); setRefPin(null); go(k); }, [go]); // eslint-disable-line react-hooks/exhaustive-deps
  useArrowKeys(prev, next, first, end);

  const onMove = (m: BoardMove) => {
    stopSeq();
    setTab((t) => (t === 'summary' ? 'moves' : t));
    if (!vari && a.plies[ply]?.uci === m.uci) return go(ply + 1);
    if (vari && vari.moves[vari.idx]?.uci === m.uci) return setVari({ ...vari, idx: vari.idx + 1 });
    if (vari) setVari({ base: vari.base, moves: [...vari.moves.slice(0, vari.idx), m], idx: vari.idx + 1, ...(vari.retry && { retry: true, ret: vari.ret }) });
    else setVari({ base: ply, moves: [m], idx: 1 });
  };
  const playLine = (uci: string[]) => {
    stopSeq();
    if (vari) {
      const extra = uciToMoves(fen, uci);
      setVari({ base: vari.base, moves: [...vari.moves.slice(0, vari.idx), ...extra], idx: vari.idx + 1 });
    } else setVari({ base: ply, moves: uciToMoves(fen, uci), idx: 1 });
  };
  const showBest = (k: number) => {
    const pos = a.positions[k - 1];
    if (!pos?.lines[0]?.pv.length) return;
    const moves = uciToMoves(pos.fen, pos.lines[0].pv);
    // take the played move back first, then play the better one: the board never jumps
    const v: Vari = { base: k - 1, moves, idx: 0, ret: k, best: k };
    seq([() => { setVari(v); setPly(k); }, () => setVari({ ...v, idx: 1 })]);
  };

  /** Play one of the listed options instead of the move on show. */
  const playAlt = (pv: string[], rank: number) => {
    stopSeq();
    if (vari) {
      const i = vari.idx - 1;
      const from = i > 0 ? vari.moves[i - 1].fenAfter : a.positions[vari.base].fen;
      const v: Vari = { ...vari, moves: [...vari.moves.slice(0, i), ...uciToMoves(from, pv)], idx: i, best: undefined };
      seq([() => setVari(v), () => setVari({ ...v, idx: i + 1 })]);
    } else if (p) {
      if (rank === 0) return showBest(p.ply);
      const v: Vari = { base: p.ply - 1, moves: uciToMoves(p.fenBefore, pv), idx: 0, ret: p.ply };
      seq([() => { setVari(v); setPly(p.ply); }, () => setVari({ ...v, idx: 1 })]);
    }
  };

  /** Take the played mistake back and let the user look for a better move. */
  const startRetry = (k: number) => {
    stopSeq();
    setRefPin(null);
    setVari({ base: k - 1, moves: [], idx: 0, ret: k, retry: true });
  };
  const leaveRetry = () => {
    const k = vari?.ret ?? ply;
    stopSeq();
    setVari(null);
    setPly(k);
  };

  const showThreat = async (x: PlyAnalysis) => {
    setThreatView('wait');
    const t = await findThreat(x.fenBefore, x.color, 8);
    if (plyNow.current !== x.ply) return;
    setThreatView(t ? { ply: x.ply, fen: x.fenBefore, from: t.uci.slice(0, 2), to: t.uci.slice(2, 4), san: t.san } : 'none');
  };

  const nextMistake = () => {
    const k = a.plies.find((x) => x.ply > ply && ERR.has(x.cls) && (!me || x.color === me));
    if (k) goMove(k.ply);
  };

  // board decorations
  const engineArrows = topArrows(live?.lines.map((l) => ({ uci: l.pv[0], s: l.score })), ENGINE_RGB);
  let lastMove: [string, string] | null = null;
  let arrows = [] as ReturnType<typeof uciArrow>;
  let badge = null as { square: string; cls: Cls } | null;
  const tv = threatView && typeof threatView === 'object' && threatView.ply === ply ? threatView : null;
  if (tv && !vari && !lf) {
    arrows = [{ from: tv.from, to: tv.to, color: ARROW_RGBA.red }];
  } else if (refView) {
    lastMove = [refView.from, refView.to];
    arrows = [{ from: refView.from, to: refView.to, color: ARROW_RGBA[refView.color] }];
    if (chatView?.cls) badge = { square: chatView.to, cls: chatView.cls };
  } else if (lf) {
    lastMove = lf.last ?? null;
    arrows = lf.arrows;
    badge = lf.badge ?? null;
  } else if (vari) {
    const m = vari.moves[vari.idx - 1];
    if (m) lastMove = [m.from, m.to];
    if (m && vp) badge = { square: m.to, cls: vp.cls };
    if (engineOn) arrows = engineArrows;
  } else if (p) {
    lastMove = [p.uci.slice(0, 2), p.uci.slice(2, 4)];
    badge = { square: p.uci.slice(2, 4), cls: p.cls };
    if (p.bestUci && p.bestUci !== p.uci && !GOODISH.has(p.cls))
      arrows = topArrows(topLines?.map((l) => ({ uci: l.pv[0], s: l.s })), BEST_RGB, p.uci);
    if (engineOn) arrows = [...arrows, ...engineArrows];
  } else if (engineOn) arrows = engineArrows;

  useStepSound(lf?.fen ?? fen, lf ? ls.n + 1 : vari ? vari.base + vari.idx : ply, lf ? lf.san : vari ? (vari.idx ? vari.moves[vari.idx - 1]?.san : a.plies[vari.base - 1]?.san) : p?.san);

  const boardFen = (tv && !vari && !lf ? tv.fen : null) ?? refView?.fen ?? lf?.fen ?? fen;
  const top = flip ? 'w' : 'b';
  const player = (c: 'w' | 'b') => (
    <div className="pstrip">
      {c === top && (
        <a className="strip-back" href={back ? '#/' + back : '#/analyysi'} aria-label={back ? T('Takaisin kertaukseen') : T('Takaisin peleihin')}>
          <Icon name="back" />
        </a>
      )}
      <span className={`pdot ${c}`} />
      <strong>{c === 'w' ? a.meta.white : a.meta.black}</strong>
      {(c === 'w' ? a.meta.whiteElo : a.meta.blackElo) && <span className="muted">({c === 'w' ? a.meta.whiteElo : a.meta.blackElo})</span>}
      {me === c && <span className="tag">{T('sinä')}</span>}
      <Material fen={boardFen} color={c} showEven={c !== top} />
      <span className="acc">{n1(a.accuracy[c])}</span>
    </div>
  );

  const moves = useMemo(() => a.plies.map((x) => ({ san: x.san, cls: x.cls })), [a]);
  const startTurn = a.startFen.split(' ')[1] as 'w' | 'b';
  const startNum = +a.startFen.split(' ')[5] || 1;
  const curPly = vari ? vari.base : ply;
  // the board updates first; the graph and move list follow in a lower-priority render
  const sidePly = useDeferredValue(curPly);
  const listPly = useDeferredValue(vari ? -1 : ply);

  const engineCard = (
    <Card>
      <div className="engine-toggle">
        <span className="row">
          <Icon name="engine" /> {T('Moottori')}
        </span>
        <span className="row">
          <button
            className="btn small"
            title={T('Jatka tästä asemasta konetta vastaan')}
            onClick={() => navigate(`pelaa?fen=${encodeURIComponent(fen)}&vari=${me ?? fen.split(' ')[1]}&peli=${encodeURIComponent(`peli/${g.summary.id}?siirto=${curPly}`)}`)}
          >
            <Icon name="play" /> {T('Pelaa tästä')}
          </button>
          <button className={`switch ${engineOn ? 'on' : ''}`} aria-label={T('Moottori')} aria-pressed={engineOn} onClick={() => setEngine(!engineOn)} />
        </span>
      </div>
      {engineOn && <Reveal><EngineLines fen={fen} result={live} onPlay={playLine} depthTarget={22} rows={3} /></Reveal>}
    </Card>
  );

  return (
    <div className={`analysis-layout still tall ${back ? 'has-back' : ''} ${tab !== 'summary' ? 'pinned' : ''}`}>
      <div className="board-col" onWheel={onWheel}>
        {back && <Back to={back}>{T('Takaisin kertaukseen')}</Back>}
        <div className="pin">
        {player(top)}
        <div className="board-row">
          <EvalBar score={evalScore} orientation={flip ? 'black' : 'white'} />
          <Board
            fen={boardFen}
            orientation={flip ? 'black' : 'white'}
            interactive={refView ? false : lf ? ls.movable : vari?.retry && !vari.moves.length ? a.plies[vari.ret! - 1].color : 'both'}
            onMove={lf ? ls.onMove : onMove}
            highlights={refView ? undefined : lf?.tint}
            lastMove={lastMove}
            arrows={arrows}
            badge={badge}
          />
        </div>
        {player(top === 'w' ? 'b' : 'w')}
        <NavButtons onFirst={first} onPrev={prev} onNext={next} onLast={end}>
          <button onClick={() => setFlip(!flip)} aria-label={T('Käännä lauta')}>
            <Icon name="flip" />
          </button>
        </NavButtons>
        </div>
        {tab !== 'summary' && <EvalGraph a={a} ply={lf && ls.p ? ls.p.ply : sidePly} onSelect={graphGo} compact />}
      </div>

      <div className="side-col" ref={side}>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'summary'} className={tab === 'summary' ? 'on' : ''} onClick={() => setTab('summary')}>{T('Katsaus')}</button>
          <button role="tab" aria-selected={tab === 'moves'} className={tab === 'moves' ? 'on' : ''} onClick={() => setTab('moves')}>{T('Siirrot')}</button>
          <button role="tab" aria-selected={tab === 'insights'} className={tab === 'insights' ? 'on' : ''} onClick={() => setTab('insights')}>{T('Oivallukset')}</button>
          <button role="tab" aria-selected={tab === 'ai'} className={tab === 'ai' ? 'on' : ''} onClick={() => setTab('ai')}>{T('Valmentaja')}</button>
        </div>

        <div className="tabpane" hidden={tab !== 'summary'}>
          <Summary a={a} me={me} pgn={g.pgn} refAcc={g.summary.refAcc} ply={tab === 'summary' ? sidePly : -1} onGraph={go} onMoment={goMove}
            debrief={debrief} />
        </div>

        {seen.moves && (
          <div className="tabpane" hidden={tab !== 'moves'}>
            {vari?.retry ? (
              <RetryCard
                played={a.plies[vari.ret! - 1]}
                tried={vari.moves[0]?.san}
                tryP={tryP}
                onAgain={() => { stopSeq(); setVari({ ...vari, moves: [], idx: 0 }); }}
                onShow={() => showBest(vari.ret!)}
                onNext={() => { leaveRetry(); nextMistake(); }}
                onBack={leaveRetry}
              />
            ) : vari ? (
              <Card
                title={vari.best ? T('Paras jatko') : T('Oma muunnelma')}
                actions={<button className="btn small" onClick={backToGame}>{T('Palaa peliin')}</button>}
              >
                <Steady>
                  {vari.best && vi === 1 && <BestVs p={a.plies[vari.best - 1]} />}
                  <div className="vari-move">
                    <span className="label-pill">
                      {vp ? <ClsIcon cls={vp.cls} size={20} title={false} /> : <span className="spinner" />} {vp ? CLS_INFO[vp.cls].label : T('Arvioidaan…')}
                    </span>
                    <h2>
                      {moveNo(vari.base + vi, (vari.base + vi) % 2 === (startTurn === 'w' ? 1 : 0) ? 'w' : 'b')} {vari.moves[vi - 1].san}
                    </h2>
                    <div className="wp-line">
                      {T('Arvio')} <b>{vp ? formatScore(evals[vi]?.lines[0]?.s) : '…'}</b>
                      {vp && Math.abs(vp.wpBefore - vp.wpAfter) >= 1 && (
                        <>
                          {' '}{T('· voittomahdollisuus')} <b>{Math.round(vp.wpBefore)} %</b> → <b>{Math.round(vp.wpAfter)} %</b>
                        </>
                      )}
                    </div>
                    <div className="bubble">
                      {vari.best && vi === 1 && a.plies[vari.best - 1].uci !== vari.moves[0].uci && (
                        <span className="why-of">
                          {T`Pelissä tuli ${moveNo(vari.best, a.plies[vari.best - 1].color)} ${a.plies[vari.best - 1].san}`}
                        </span>
                      )}
                      {why ?? <span className="muted">{T('Moottori arvioi siirtoa.')}</span>}
                    </div>
                  </div>
                </Steady>
                <TopMoves fen={vi > 1 ? vari.moves[vi - 2].fenAfter : a.positions[vari.base].fen} lines={topLines} played={vari.moves[vi - 1].uci} tag="valittu" onPlay={playAlt} />
                <VariLine baseFen={a.positions[vari.base].fen} moves={vari.moves} plies={vPlies} idx={vari.idx} onSelect={(i) => { stopSeq(); setVari({ ...vari, idx: i }); }} />
              </Card>
            ) : p ? (
              <Card className="move-card">
                <span className="label-pill">
                  <ClsIcon cls={p.cls} size={20} title={false} /> {CLS_INFO[p.cls].label}
                </span>
                <h2>
                  {moveNo(p.ply, p.color)} {p.san}
                </h2>
                <div className="wp-line">
                  {T('Arvio')} <b>{formatScore(a.positions[p.ply]?.lines[0]?.s)}</b>
                  {Math.abs(p.wpBefore - p.wpAfter) >= 1 && (
                    <>
                      {' '}{T('· voittomahdollisuus')} <b>{Math.round(p.wpBefore)} %</b> → <b>{Math.round(p.wpAfter)} %</b>
                    </>
                  )}
                  {p.clock !== undefined && <> {T`· kello ${clockFmt(p.clock)}`}</>}
                </div>
                {p.opening && <div className="muted small">{p.opening}</div>}
                <div className="bubble">{why}</div>
                {(!me || p.color === me) && <RuleNote p={p} g={g} games={games} brief={!more} />}
                {more && <Reveal><TopMoves fen={p.fenBefore} lines={topLines} played={p.uci} onPlay={playAlt} /></Reveal>}
                <div className="move-actions">
                  {err && (
                    <button className="btn primary" onClick={() => startRetry(p.ply)}>
                      <Icon name="retry" /> {T('Yritä uudelleen')}
                    </button>
                  )}
                  {(more || !err) && a.positions[p.ply - 1]?.lines[0]?.pv.length ? (
                    <button className="btn" onClick={() => showBest(p.ply)}>
                      <Icon name="bulb" /> {T('Paras jatko')}
                    </button>
                  ) : null}
                  {more && err && (
                    <button className="btn" disabled={threatView === 'wait'} onClick={() => showThreat(p)}>
                      {T('Vastustajan uhka')}
                    </button>
                  )}
                  <button className="btn" onClick={nextMistake}>
                    {T('Seuraava virhe')} <Icon name="chev" />
                  </button>
                </div>
                <button className="btn ghost small more-toggle" aria-expanded={more} onClick={() => setMore(!more)}>
                  {more ? T('Näytä vähemmän') : T('Näytä lisää')}
                </button>
                {threatView === 'wait' && <p className="muted small">{T('Lasketaan…')}</p>}
                {threatView === 'none' && <p className="small">{T('Ei suoraa uhkaa ennen siirtoasi.')}</p>}
                {tv && <p className="small">{T('Ennen siirtoasi vastustaja uhkasi')} <b>{tv.san}</b> {T('(punainen nuoli).')}</p>}
                {ERR.has(p.cls) && me && p.color === me && <MoveNote k={`${g.summary.id}:${p.ply}`} />}
              </Card>
            ) : (
              <Card className="move-card">
                <h2>{T('Alkuasema')}</h2>
                <p className="muted">
                  {a.opening ? (
                    <>
                      {T('Avaus:')} <strong>{a.opening.name}</strong> ({a.opening.eco})
                    </>
                  ) : (
                    T('Selaa peliä nuolinäppäimillä tai napauttamalla siirtoja.')
                  )}
                </p>
                <div className="move-actions">
                  <button className="btn primary" onClick={() => go(1)}>{T('Aloita katsaus')}</button>
                  <button className="btn" onClick={nextMistake}>
                    {T('Ensimmäinen virhe')} <Icon name="chev" />
                  </button>
                </div>
              </Card>
            )}
            {!hideEngine && engineCard}
            <Card>
              <MoveList moves={moves} ply={listPly} onSelect={go} startColor={startTurn} startNumber={startNum} />
            </Card>
          </div>
        )}

        {seen.insights && (
          <div className="tabpane" hidden={tab !== 'insights'}>
            <Insights a={a} id={g.summary.id} me={me} ply={tab === 'insights' ? sidePly : -1} onSelect={go} />
          </div>
        )}

        {seen.ai && (
          <div className="tabpane" hidden={tab !== 'ai'}>
          <LessonCard l={ls} onTouch={() => setRefPin(null)} />
          <Card title={T('Kysy pelistä')}>
            <CoachChat
              context={(i) => {
                // what the board shows: a lesson move, a side line, a move from an answer, or the game
                const ref = chatRef && !lf && !vari ? /^([GV])(\d+)(?::(.+))?$/.exec(refNow!.split('/')[2]) : null;
                const at = lf && ls.p ? ls.p.ply : vari ? vari.base : ref ? Number(ref[2]) : ply;
                asked.current[i] = vari ? 0 : at; // engine checks only know the game's moves
                const label = (n: number) => `${moveNo(n, a.plies[n - 1].color)}${a.plies[n - 1].san}`;
                const sans = (fen: string, ucis: string[]) => {
                  const c = new Chess(fen);
                  try { return ucis.map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' '); } catch { return ucis.join(' '); }
                };
                const board = !lf && vari && vari.idx > 0
                  ? { line: (at ? `siirron ${label(at)} jälkeen kokeiltu ` : 'alkuasemasta kokeiltu ') + vari.moves.slice(0, vari.idx).map((m) => m.san).join(' '), fen: vari.moves[vari.idx - 1].fenAfter }
                  : ref?.[1] === 'V' && refView && a.plies[at - 1]
                    ? { line: `siirron ${label(at)} sijaan ${sans(a.plies[at - 1].fenBefore, ref[3].split(','))}`, fen: refView.fen }
                    : undefined;
                return gameContext(a, me, at || undefined, board);
              }}
              link={linkAnswer}
              guard={{
                check: (i, text) => checkAnswer(text, a, facts, asked.current[i] ?? 0),
                fallback: (i) => {
                  const at = asked.current[i] ?? 0;
                  return at ? explainText(gameMove(a, at), me) : T('En pysty vastaamaan tähän moottorin tietojen perusteella. Valitse siirto laudalta ja kysy siitä.');
                },
              }}
              engine={(i, q) => engineAnswer(a, asked.current[i] ?? 0, q, (fen) => evalWithin(fen))}
              onAnswer={(i, text) => {
                // the first move of the answer goes straight to the board, unless a lesson is using it
                const q = linkMoves(a, text, { ply: asked.current[i] ?? 0 }).find((t) => t.ref);
                if (q && !lfRef.current) setRefPin(`${i}/0/${q.ref}`);
              }}
              resetKey={g.summary.id}
              suggestions={[
                T('Mitkä olivat tämän pelin käännekohdat?'),
                T('Selitä siirto, jota katson nyt.'),
                T('Mitä tein hyvin ja mitä huonosti?'),
                T('Mitä minun kannattaa harjoitella tämän pelin perusteella?'),
              ]}
            />
          </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/** Where this game left your repertoire, with a way to fix it. */
function RepLeave({ a, me, onMoment }: { a: GameAnalysis; me: 'w' | 'b'; onMoment: (k: number) => void }) {
  const [ok, setOk] = useState(false);
  const lv = useMemo(() => (posKey(a.startFen) === posKey(START) ? leftRepertoire(a.plies, me) : null), [a, me]);
  if (!lv) return null;
  const no = (s: string) => moveNo(lv.ply, me) + ' ' + s;
  const path = a.plies.slice(0, lv.ply - 1).map((x) => x.san).join(' ');
  const course = lv.expected && lv.expected.from !== 'own' ? COURSES.find((c) => c.name === lv.expected!.from) : undefined;
  return (
    <Card title={T('Repertuaari')}>
      <p className="small" style={{ margin: '0 0 10px' }}>
        {lv.kind === 'left'
          ? <>{T('Poistuit repertuaaristasi:')} <b>{no(lv.played)}</b> {T('(sinun:')} {no(lv.expected!.san)})</>
          : <>{T('Repertuaarisi loppui siirrossa')} <b>{no(lv.played)}</b>.</>}
      </p>
      <div className="row">
        <button className="btn small" onClick={() => onMoment(lv.ply)}>{T('Näytä siirto')}</button>
        {lv.kind === 'ended' && (
          <button className="btn small" onClick={() => navigate(`repertuaari/rakenna?vari=${me}&polku=${encodeURIComponent(path)}`)}>{T('Lisää vastaus')}</button>
        )}
        {lv.kind === 'left' && lv.expected!.from === 'own' && (
          <button className="btn small" disabled={ok} onClick={() => { repDueNow(me, lv.fen); setOk(true); }}>{ok ? T('Lisätty') : T('Lisää kertaukseen')}</button>
        )}
        {course && <button className="btn small" onClick={() => navigate(`avaukset/${course.id}`)}>{T('Kertaa kurssi')}</button>}
      </div>
    </Card>
  );
}

const Summary = memo(function Summary({
  a, me, pgn, refAcc, ply, onGraph, onMoment, debrief,
}: {
  debrief?: ReactNode;
  a: GameAnalysis;
  me?: 'w' | 'b';
  pgn: string;
  refAcc?: { w: number; b: number };
  ply: number;
  onGraph: (k: number) => void;
  onMoment: (k: number) => void;
}) {
  const onStart = () => onMoment(Math.max(1, ply));
  const [done, setDone] = useState('');
  const flash = (t: string) => {
    setDone(t);
    window.setTimeout(() => setDone(''), 1800);
  };
  const base = fileSafe(`${a.meta.white}-${a.meta.black}${a.meta.date && !a.meta.date.includes('?') ? '-' + a.meta.date : ''}`);
  const shareCard = async () => {
    const blob = await reviewCard(a, me);
    await shareOrDownload(new File([blob], `ratsu-${base}.png`, { type: 'image/png' }), T('Pelin arvio'));
  };
  const cid = a.opening ? courseForOpening(a.opening.name) : undefined;
  const cards = me ? a.plies.filter((x) => x.color === me && x.bestUci && (x.cls === 'mistake' || x.cls === 'blunder' || x.cls === 'miss')).length : 0;
  const moments = a.plies.filter((x) => KEY.has(x.cls) && (!me || x.color === me || x.cls === 'blunder' || x.cls === 'brilliant')).slice(0, 10);
  const side = (c: 'w' | 'b') => (
    <div className="sum-player">
      <span className="name">
        {c === 'w' ? a.meta.white : a.meta.black}
        {me === c && <span className="muted"> {T('(sinä)')}</span>}
      </span>
      <span className={`acc-box ${c}`}>{n1(a.accuracy[c])}</span>
      {refAcc && <span className="ref-acc" title={T('Chess.comin oma tarkkuus tälle pelille')}>{T`chess.com ${n1(refAcc[c])}`}</span>}
      <span className="rating-est">
        {T('Pelasi kuin')} <b>{a.rating[c]}</b>
      </span>
    </div>
  );
  return (
    <>
      <Card>
        <div className="sum-head">
          {side('w')}
          <div className="sum-mid">
            <div className="small">{T('Tarkkuus')}</div>
            <div className="result">{a.meta.result}</div>
          </div>
          {side('b')}
        </div>
        <EvalGraph a={a} ply={ply} onSelect={onGraph} />
        <Go wide onClick={onStart}>{ply > 0 ? T('Jatka katsausta') : T('Aloita katsaus')}</Go>
      </Card>

      <Card>
        <table className="cls-table">
          <tbody>
            {CLS_ORDER.map((c) => {
              const w = a.counts.w[c] ?? 0;
              const b = a.counts.b[c] ?? 0;
              return (
                <tr key={c}>
                  <td className={`${w ? '' : 'zero'} ${me === 'w' ? 'me' : ''}`}>{w}</td>
                  <td className="cls-name">
                    <ClsIcon cls={c} size={22} /> {CLS_INFO[c].label}
                  </td>
                  <td className={`${b ? '' : 'zero'} ${me === 'b' ? 'me' : ''}`}>{b}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(['opening', 'middlegame', 'endgame'] as Phase[]).some((ph) => a.phaseAcc.w[ph] !== undefined) && (
          <div className="phase-block">
            {(['opening', 'middlegame', 'endgame'] as Phase[]).map((ph) =>
              a.phaseAcc.w[ph] !== undefined || a.phaseAcc.b[ph] !== undefined ? (
                <div key={ph} className="phase-row">
                  <PhaseIc acc={a.phaseAcc.w[ph]} />
                  <span className="ph">{PHASE_FI[ph]}</span>
                  <PhaseIc acc={a.phaseAcc.b[ph]} />
                </div>
              ) : null,
            )}
          </div>
        )}
      </Card>

      {cards > 0 && (
        <div className="new-games">
          <span>+{cards} {cards === 1 ? T('kortti') : T('korttia')} {T('kertaukseen')}</span>
          <button className="btn small" onClick={() => navigate('kertaus')}>{T('Kertaa nyt')}</button>
        </div>
      )}

      {debrief}

      {me && <RepLeave a={a} me={me} onMoment={onMoment} />}

      {moments.length > 0 && (
        <Card title={T('Avainhetket')}>
          <div className="km-list">
            {moments.map((x) => (
              <button key={x.ply} className="km" onClick={() => onMoment(x.ply)}>
                <ClsIcon cls={x.cls} size={30} />
                <span className="t">
                  {moveNo(x.ply, x.color)} {x.san} · {CLS_INFO[x.cls].label}
                  <small>
                    {x.bestSan && x.bestUci !== x.uci && !GOODISH.has(x.cls) ? T`Paras oli ${x.bestSan}` : x.color === me ? T('Sinun siirtosi') : T('Vastustajan siirto')}
                    {' · '}
                    {formatScore(a.positions[x.ply]?.lines[0]?.s)}
                  </small>
                </span>
                <span className="chev">
                  <Icon name="chev" />
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card>
        {a.opening && (
          <p className="small">
            {T('Avaus:')} <strong>{a.opening.name}</strong> <span className="muted">({a.opening.eco})</span>
            {cid && (
              <>
                {' '}
                · <a className="tlink" href={`#/avaukset/${cid}`}>{T('Opettele tämä avaus')}</a>
              </>
            )}
          </p>
        )}
        <div className="row wrap">
          <button className="btn small" onClick={shareCard}>{T('Jaa kuvana')}</button>
          <button className="btn small" onClick={async () => flash((await copyText(pgn)) ? T('PGN kopioitu') : T('Kopiointi ei onnistunut'))}>{T('Kopioi PGN')}</button>
          <button className="btn small" onClick={() => download(`${base}.pgn`, pgn, 'application/x-chess-pgn')}>{T('Lataa PGN')}</button>
          {done && <span className="muted small" role="status">{done}</span>}
        </div>
        <p className="muted small">{T`Analyysi: Stockfish 19, syvyys ${a.depth}.`}</p>
      </Card>
    </>
  );
});

function PhaseIc({ acc }: { acc?: number }) {
  if (acc === undefined) return <span className="muted">–</span>;
  return (
    <span className="phase-ic" title={`${acc.toFixed(0)} %`}>
      <ClsIcon cls={accCls(acc)} size={30} title={false} />
    </span>
  );
}

/** The explanation of a move. Its linked phrases show on the board what they talk about. */
function Why({ x, me, on, onHover, onPin }: { x: Explained; me?: 'w' | 'b'; on: string | null; onHover: (ref: string | null) => void; onPin: (ref: string) => void }) {
  const parts = useMemo(() => explain(x, me).map((q) => ({ ...q, color: q.ref && resolveRef(x, q.ref)?.color })), [x, me]);
  return (
    <>
      {parts.map((q, i) =>
        q.color ? (
          <RefLink key={i} id={q.ref!} color={q.color} on={on} onHover={onHover} onPin={onPin}>{q.t}</RefLink>
        ) : (
          <span key={i}>{q.t}</span>
        ),
      )}
    </>
  );
}

function RefLink({ id, color, on, onHover, onPin, children }: { id: string; color: ArrowColor; on: string | null; onHover: (ref: string | null) => void; onPin: (ref: string) => void; children: string }) {
  return (
    <span
      role="button"
      tabIndex={0}
      className={`ex-ref ${color} ${on === id ? 'on' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(id)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
      onClick={() => onPin(id)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), e.currentTarget.click())}
    >
      {children}
    </span>
  );
}

/** "Yritä uudelleen": find a better move than the game's mistake, judged by the engine like any move. */
function RetryCard({ played, tried, tryP, onAgain, onShow, onNext, onBack }: {
  played: PlyAnalysis; tried?: string; tryP?: PlyAnalysis;
  onAgain: () => void; onShow: () => void; onNext: () => void; onBack: () => void;
}) {
  const found = tryP && FOUND.has(tryP.cls);
  return (
    <Card className="move-card retry-card" title={T('Yritä uudelleen')} actions={<button className="btn small" onClick={onBack}>{T('Palaa peliin')}</button>}>
      {!tried ? (
        <>
          <div className="bubble">
            {T`Pelissä tuli ${moveNo(played.ply, played.color)} ${played.san}. Etsi parempi siirto ja tee se laudalla.`}
          </div>
          <div className="move-actions">
            <button className="btn" onClick={onShow}><Icon name="bulb" /> {T('Näytä ratkaisu')}</button>
          </div>
        </>
      ) : !tryP ? (
        <div className="bubble"><span className="spinner" /> {T('Arvioidaan')} {tried}…</div>
      ) : (
        <>
          <span className="label-pill">
            <ClsIcon cls={tryP.cls} size={20} title={false} /> {CLS_INFO[tryP.cls].label}
          </span>
          <h2>{moveNo(played.ply, played.color)} {tried}</h2>
          <div className={`bubble ${found ? 'ok' : ''}`}>
            {found
              ? tryP.uci === played.bestUci ? T('Oikein! Tämä on moottorin paras siirto.') : T('Hyvä siirto! Se pitää aseman yhtä hyvänä kuin paras vaihtoehto.')
              : tryP.wpAfter > played.wpAfter + 2 ? T`Parempi kuin ${played.san}, mutta vahvempikin siirto löytyy.` : T('Tämäkään ei pidä asemaa. Kokeile toista siirtoa.')}
          </div>
          <div className="move-actions">
            {found ? (
              <button className="btn primary" onClick={onNext}>{T('Seuraava virhe')} <Icon name="chev" /></button>
            ) : (
              <>
                <button className="btn primary" onClick={onAgain}><Icon name="retry" /> {T('Yritä uudelleen')}</button>
                <button className="btn" onClick={onShow}><Icon name="bulb" /> {T('Näytä ratkaisu')}</button>
              </>
            )}
          </div>
        </>
      )}
    </Card>
  );
}

/** "Paras jatko": the better move against the played one. */
function BestVs({ p }: { p: PlyAnalysis }) {
  if (!p.bestSan || p.bestUci === p.uci) return null;
  return (
    <div className="bw-cmp">
      <span className="bw good">
        <b>{p.bestSan}</b>
        <small>{Math.round(p.wpBefore)} %</small>
      </span>
      <span className="bw-vs">{T('vs')}</span>
      <span className="bw bad">
        <b>{p.san}</b>
        <small>{Math.round(p.wpAfter)} %</small>
      </span>
      <span className="bw-note">{T('voitto­mahdollisuus')}</span>
    </div>
  );
}

/** The engine's best options in a position, each playable on the board. */
function TopMoves({ fen, lines, played, tag = 'pelattu', onPlay }: { fen: string; lines?: StoredLine[]; played: string; tag?: string; onPlay: (pv: string[], rank: number) => void }) {
  const rows = useMemo(
    () =>
      (lines ?? [])
        .slice(0, TOP_N)
        .filter((l) => l.pv.length)
        .map((l) => {
          const san = uciLineToSan(fen, l.pv, 7);
          return { l, san: san[0], rest: formatLine(fen, san).replace(/^\d+\.+\s*\S+\s*/, '') };
        }),
    [fen, lines],
  );
  // room for every row from the start: the engine fills them in without moving what is below
  const count = useMemo(() => Math.max(rows.length, Math.min(TOP_N, new Chess(fen).moves().length)), [fen, rows.length]);
  if (!count) return null;
  return (
    <div className="top-moves">
      <div className="tm-h">{count > 1 ? T`${count} parasta siirtoa` : T('Paras siirto')}</div>
      {rows.map(({ l, san, rest }, i) => (
        <button key={i} className={`tm-row ${i === 0 ? 'first' : ''}`} onClick={() => onPlay(l.pv, i)} title={T('Pelaa laudalla')}>
          <span className="tm-rank">{i + 1}</span>
          <span className="tm-main">
            <b className="tm-san">{san}</b>
            {l.pv[0] === played && <em className="tm-tag">{tag}</em>}
            <span className="tm-line">{rest}</span>
          </span>
          <span className="tm-score">{formatScore(l.s)}</span>
        </button>
      ))}
      {Array.from({ length: count - rows.length }, (_, i) => (
        <div key={`w${i}`} className="tm-row wait">
          <span className="tm-rank">{rows.length + i + 1}</span>
          <span className="tm-line">…</span>
        </div>
      ))}
    </div>
  );
}

/** The own line as tappable moves, each with its classification once evaluated. */
function VariLine({ baseFen, moves, plies, idx, onSelect }: { baseFen: string; moves: BoardMove[]; plies: PlyAnalysis[]; idx: number; onSelect: (i: number) => void }) {
  const [turn, , , , , full] = baseFen.split(' ');
  const off = turn === 'b' ? 1 : 0;
  return (
    <div className="vari-line">
      {moves.map((m, i) => {
        const k = i + off;
        const no = +full + Math.floor(k / 2);
        const c = plies[i]?.cls;
        return (
          <span key={i} className="vl-item">
            {k % 2 === 0 ? <span className="vl-no">{no}.</span> : i === 0 ? <span className="vl-no">{no}…</span> : null}
            <button className={`vl-mv ${i === idx - 1 ? 'on' : ''}`} onClick={() => onSelect(i + 1)}>
              {c ? <ClsIcon cls={c} size={15} /> : <span className="vl-wait" title={T('Arvioidaan…')} />}
              {m.san}
            </button>
          </span>
        );
      })}
    </div>
  );
}

/** "Mitä ajattelit?" – a short note on an own mistake, shown again in Kertaus. */
function MoveNote({ k }: { k: string }) {
  const notes = moveNotes.use();
  const [v, setV] = useState(notes[k] ?? '');
  useEffect(() => setV(moveNotes.get()[k] ?? ''), [k]);
  const save = () =>
    moveNotes.set((o) => {
      const n = { ...o };
      if (v.trim()) n[k] = v.trim();
      else delete n[k];
      return n;
    });
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [k]);
  if (!open && !notes[k])
    return (
      <button className="btn ghost small more-toggle" onClick={() => setOpen(true)}>
        {T('Lisää muistiinpano')}
      </button>
    );
  const note = (
    <label className="move-note">
      <span className="small muted">{T('Mitä ajattelit?')}</span>
      <textarea rows={2} autoFocus={open} value={v} maxLength={300} onChange={(e) => setV(e.target.value)} onBlur={save} placeholder={T('Esim. en nähnyt lähetin hyökkäystä')} />
    </label>
  );
  return open && !notes[k] ? <Reveal>{note}</Reveal> : note;
}
