import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ARROW_RGBA, baseArrows, cachedExplanation, explainMove, refTone, resolveRef, type ExplainPart } from '../lib/explain';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { EvalGraph } from '../components/EvalGraph';
import { MoveList } from '../components/MoveList';
import { EngineLines, useLiveEval } from '../components/EngineLines';
import { CoachChat } from '../components/CoachChat';
import { Insights } from '../components/Insights';
import { Icon } from '../components/Icon';
import { Back, Card, ClsIcon, Go, NavButtons, Spinner, useArrowKeys } from '../components/ui';
import { useStepSound } from '../lib/sound';
import { CLS_INFO, CLS_ORDER, PHASE_FI, formatScore, whyBetter, type Cls, type GameAnalysis, type Phase, type PlyAnalysis, type StoredLine } from '../lib/analysis';
import { TOP_N, classifyLine, offerEval, useEvals } from '../lib/variation';
import { aiKey, gameContext } from '../lib/ai';
import { formatLine, uciLineToSan } from '../lib/chessutil';
import { courseForOpening } from '../lib/coach';
import { n1, loadGame, useSettings, type StoredGame } from '../lib/storage';
import { CoachError } from '../lib/ai';
import { logActivity, activity, dayStart } from '../lib/activity';
import { navigate } from '../lib/router';
import type { Score } from '../lib/engine';

const ERR = new Set<Cls>(['mistake', 'blunder', 'miss']);
const GOODISH = new Set<Cls>(['best', 'book', 'forced', 'brilliant', 'great']);
const KEY = new Set<Cls>(['brilliant', 'great', 'miss', 'mistake', 'blunder']);
const BEST_RGB = '62, 138, 48';
const ENGINE_RGB = '52, 98, 163';
/** The best moves as arrows, fading with rank. */
const topArrows = (uci: (string | undefined)[] | undefined, rgb: string) =>
  (uci ?? []).filter((u): u is string => !!u).slice(0, TOP_N).flatMap((u, i) => uciArrow(u, `rgba(${rgb}, ${[0.9, 0.55, 0.35][i]})`));
/** The bubble sits under the class pill and the win-chance line: drop what they already say. */
const bubbleText = (t: string) => t.replace(/^(Epätarkkuus|Virhe)\. /, '').replace(/ ?Voittomahdollisuus \d+ % → \d+ %\./, '').trim();

type Tab = 'summary' | 'moves' | 'insights' | 'ai';

interface Vari {
  base: number;
  moves: BoardMove[];
  idx: number;
  /** Game ply to come back to ("Palaa peliin"); defaults to base. */
  ret?: number;
  /** Opened with "Paras jatko" for this ply: show why the best move is better. */
  best?: number;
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

export function Review({ id, startPly, drill }: { id: string; startPly?: number; drill?: boolean }) {
  const [g, setG] = useState<StoredGame | null | undefined>(undefined);
  useEffect(() => {
    setG(undefined);
    loadGame(id).then((x) => {
      setG(x ?? null);
      // opening a review counts for the daily plan's "look at this game" item (once per game per day)
      if (x && !activity.get().some((a) => a.k === 'review' && a.d === id && a.t >= dayStart())) logActivity('review', id);
    });
  }, [id]);
  if (g === undefined) return <Spinner text="Ladataan peliä…" />;
  if (g === null)
    return (
      <Card title="Peliä ei löytynyt">
        <button className="btn" onClick={() => navigate('analyysi')}>Takaisin</button>
      </Card>
    );
  return <ReviewView key={id} g={g} startPly={startPly} drill={drill} />;
}

function ReviewView({ g, startPly, drill }: { g: StoredGame; startPly?: number; drill?: boolean }) {
  const a: GameAnalysis = g.analysis;
  const me = g.summary.userColor;
  const n = a.plies.length;
  const start = startPly && startPly > 0 && startPly <= n ? startPly : 0;
  const [ply, setPly] = useState(start);
  const [vari, setVari] = useState<Vari | null>(null);
  const [flip, setFlip] = useState(me === 'b');
  const [engineOn, setEngineOn] = useState(false);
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

  const settings = useSettings();
  // explanations cost API quota: only fetch when the user taps "Selitä" for this move (cached ones show for free)
  const [ask, setAsk] = useState<{ key: string; n: number } | null>(null);
  const [ex, setEx] = useState<{ key: string; state: 'loading' | 'done' | 'error' | 'nokey'; e?: ExplainPart[]; err?: string } | null>(null);
  const p = ply > 0 && !vari ? a.plies[ply - 1] : null;
  const exKey = `${g.summary.id}:${ply}`;
  const hasKey = !!aiKey(settings);
  useEffect(() => {
    if (!p || tab !== 'moves') return;
    const hit = cachedExplanation(exKey);
    if (hit) return setEx({ key: exKey, state: 'done', e: hit });
    if (ask?.key !== exKey) return;
    if (!hasKey) return setEx({ key: exKey, state: 'nokey' });
    setEx({ key: exKey, state: 'loading' });
    const ctrl = new AbortController();
    explainMove(settings, a, ply, exKey, me, ctrl.signal)
      .then((e) => setEx({ key: exKey, state: 'done', e }))
      .catch((e) => {
        if (!ctrl.signal.aborted) setEx({ key: exKey, state: 'error', err: e instanceof CoachError ? e.message : 'Selitys epäonnistui.' });
      });
    return () => ctrl.abort();
  }, [ask, exKey, tab, hasKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const exNow = p && ex?.key === exKey ? ex : null;
  // linked phrases in the explanation: hover (mouse) previews, click/tap pins the position on the board
  const [refHover, setRefHover] = useState<string | null>(null);
  const [refPin, setRefPin] = useState<{ key: string; ref: string } | null>(null);
  useEffect(() => {
    setRefHover(null);
    setRefPin(null);
  }, [exKey]);
  const refNow = exNow?.state === 'done' && !vari ? (refHover ?? (refPin?.key === exKey ? refPin.ref : null)) : null;
  const refView = useMemo(() => (refNow ? resolveRef(a, ply, refNow) : null), [a, ply, refNow]);
  const fen = vari ? (vari.idx > 0 ? vari.moves[vari.idx - 1].fenAfter : a.positions[vari.base].fen) : a.positions[ply].fen;
  const live = useLiveEval(vari || engineOn ? fen : null, 22, 3);
  const stored = !vari ? a.positions[ply]?.lines[0]?.s : undefined;
  const evalScore: Score | undefined = live?.lines[0]?.score ?? stored;

  // own lines are classified like the game's moves; every shown move also lists the engine's three best options
  const baseFen = vari ? a.positions[vari.base].fen : null;
  const evalFens = useMemo(
    () => (vari ? [baseFen!, ...vari.moves.map((m) => m.fenAfter)] : p && tab === 'moves' ? [p.fenBefore] : []),
    [vari?.moves, baseFen, p, tab], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const evals = useEvals(evalFens, a.depth, vari || engineOn ? fen : null, vari ? vari.idx + 1 : 1);
  useEffect(() => {
    if (live) offerEval(live, a.depth);
  }, [live, a.depth]);
  const vPlies = useMemo(
    () => (vari ? classifyLine(a, vari.base, vari.moves, evals.slice(1)) : []),
    [a, vari?.base, vari?.moves, evals], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const vp: PlyAnalysis | undefined = vari && vari.idx > 0 ? vPlies[vari.idx - 1] : undefined;
  /** the three best moves in the position before the move on show */
  const topLines: StoredLine[] | undefined = vari
    ? vari.idx > 0
      ? (evals[vari.idx - 1]?.lines ?? (vari.idx === 1 ? a.positions[vari.base].lines : undefined))
      : undefined
    : p
      ? (evals[0]?.lines ?? a.positions[p.ply - 1]?.lines)
      : undefined;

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
  const prev = () => {
    stopSeq();
    if (vari) {
      if (vari.idx > 1) setVari({ ...vari, idx: vari.idx - 1 });
      else go(vari.base);
    } else go(ply - 1);
  };
  const next = () => {
    stopSeq();
    if (vari) {
      if (vari.idx < vari.moves.length) setVari({ ...vari, idx: vari.idx + 1 });
    } else go(ply + 1);
  };
  useArrowKeys(prev, next, () => go(0), () => go(n));

  const onMove = (m: BoardMove) => {
    stopSeq();
    setTab((t) => (t === 'summary' ? 'moves' : t));
    if (!vari && a.plies[ply]?.uci === m.uci) return go(ply + 1);
    if (vari && vari.moves[vari.idx]?.uci === m.uci) return setVari({ ...vari, idx: vari.idx + 1 });
    if (vari) setVari({ base: vari.base, moves: [...vari.moves.slice(0, vari.idx), m], idx: vari.idx + 1 });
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

  const nextMistake = () => {
    const k = a.plies.find((x) => x.ply > ply && ERR.has(x.cls) && (!me || x.color === me));
    if (k) goMove(k.ply);
  };

  // board decorations
  let lastMove: [string, string] | null = null;
  let arrows = [] as ReturnType<typeof uciArrow>;
  let badge = null as { square: string; cls: Cls } | null;
  if (refView) {
    lastMove = [refView.from, refView.to];
    arrows = [{ from: refView.from, to: refView.to, color: refView.color }];
  } else if (vari) {
    const m = vari.moves[vari.idx - 1];
    if (m) lastMove = [m.from, m.to];
    if (m && vp) badge = { square: m.to, cls: vp.cls };
    arrows = topArrows(live?.lines.map((l) => l.pv[0]), ENGINE_RGB);
  } else if (p) {
    lastMove = [p.uci.slice(0, 2), p.uci.slice(2, 4)];
    badge = { square: p.uci.slice(2, 4), cls: p.cls };
    if (exNow) {
      const all = baseArrows(a, ply);
      const seen = new Set<string>();
      arrows = all
        .filter((x) => !seen.has(x.from + x.to) && seen.add(x.from + x.to))
        .map((x) => ({ from: x.from, to: x.to, color: ARROW_RGBA[x.color] }));
    } else if (p.bestUci && p.bestUci !== p.uci && !GOODISH.has(p.cls))
      arrows = topArrows(topLines?.map((l) => l.pv[0]).filter((u) => u !== p.uci), BEST_RGB);
    if (engineOn) arrows = [...arrows, ...topArrows(live?.lines.map((l) => l.pv[0]), ENGINE_RGB)];
  } else if (engineOn) arrows = topArrows(live?.lines.map((l) => l.pv[0]), ENGINE_RGB);

  useStepSound(fen, vari ? vari.base + vari.idx : ply, vari ? (vari.idx ? vari.moves[vari.idx - 1]?.san : a.plies[vari.base - 1]?.san) : p?.san);

  const top = flip ? 'w' : 'b';
  const player = (c: 'w' | 'b') => (
    <div className="pstrip">
      <span className={`pdot ${c}`} />
      <strong>{c === 'w' ? a.meta.white : a.meta.black}</strong>
      {(c === 'w' ? a.meta.whiteElo : a.meta.blackElo) && <span className="muted">({c === 'w' ? a.meta.whiteElo : a.meta.blackElo})</span>}
      {me === c && <span className="tag">sinä</span>}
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
          <Icon name="engine" /> Moottori
        </span>
        <button className={`switch ${engineOn || vari ? 'on' : ''}`} disabled={!!vari} aria-label="Moottori" onClick={() => setEngineOn(!engineOn)} />
      </div>
      {(engineOn || vari) && <EngineLines fen={fen} result={live} onPlay={playLine} depthTarget={22} />}
    </Card>
  );

  return (
    <div className="analysis-layout tall">
      <div className="board-col">
        {drill && <Back to="valmentaja/virheet">Takaisin harjoitukseen</Back>}
        {player(top)}
        <div className="board-row">
          <EvalBar score={evalScore} orientation={flip ? 'black' : 'white'} />
          <Board
            fen={refView?.fen ?? fen}
            orientation={flip ? 'black' : 'white'}
            interactive={refView ? false : 'both'}
            onMove={onMove}
            lastMove={lastMove}
            arrows={arrows}
            badge={badge}
          />
        </div>
        {player(top === 'w' ? 'b' : 'w')}
        <NavButtons onFirst={() => go(0)} onPrev={prev} onNext={next} onLast={() => go(n)}>
          <button onClick={() => setFlip(!flip)} aria-label="Käännä lauta" title="Käännä lauta">
            <Icon name="flip" />
          </button>
        </NavButtons>
        {tab !== 'summary' && <EvalGraph a={a} ply={sidePly} onSelect={go} compact />}
      </div>

      <div className="side-col">
        <div className="tabs" role="tablist">
          <button className={tab === 'summary' ? 'on' : ''} onClick={() => setTab('summary')}>Katsaus</button>
          <button className={tab === 'moves' ? 'on' : ''} onClick={() => setTab('moves')}>Siirrot</button>
          <button className={tab === 'insights' ? 'on' : ''} onClick={() => setTab('insights')}>Oivallukset</button>
          <button className={tab === 'ai' ? 'on' : ''} onClick={() => setTab('ai')}>Valmentaja</button>
        </div>

        <div className="tabpane" hidden={tab !== 'summary'}>
          <Summary a={a} me={me} refAcc={g.summary.refAcc} ply={tab === 'summary' ? sidePly : -1} onGraph={go} onMoment={goMove} />
        </div>

        {seen.moves && (
          <div className="tabpane" hidden={tab !== 'moves'}>
            {vari ? (
              <Card
                title={vari.best ? 'Paras jatko' : 'Oma muunnelma'}
                actions={<button className="btn small" onClick={backToGame}>Palaa peliin</button>}
              >
                {vari.best && vari.idx <= 1 && <BestWhy a={a} ply={vari.best} />}
                {vari.idx > 0 &&
                  (vp ? (
                    <div className="vari-move">
                      <span className="label-pill">
                        <ClsIcon cls={vp.cls} size={20} title={false} /> {CLS_INFO[vp.cls].label}
                      </span>
                      <h2>
                        {moveNo(vp.ply, vp.color)} {vp.san}
                      </h2>
                      <div className="wp-line">
                        Arvio <b>{formatScore(evals[vari.idx]?.lines[0]?.s)}</b>
                        {Math.abs(vp.wpBefore - vp.wpAfter) >= 1 && (
                          <>
                            {' '}· voittomahdollisuus <b>{Math.round(vp.wpBefore)} %</b> → <b>{Math.round(vp.wpAfter)} %</b>
                          </>
                        )}
                      </div>
                      {!vari.best && <div className="bubble">{bubbleText(vp.text)}</div>}
                    </div>
                  ) : (
                    <p className="vari-wait muted">
                      <span className="spinner" /> Arvioidaan siirtoa {vari.moves[vari.idx - 1].san}…
                    </p>
                  ))}
                {vari.idx > 0 && topLines && (
                  <TopMoves fen={vari.idx > 1 ? vari.moves[vari.idx - 2].fenAfter : a.positions[vari.base].fen} lines={topLines} played={vari.moves[vari.idx - 1].uci} tag="valittu" onPlay={playAlt} />
                )}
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
                  Arvio <b>{formatScore(a.positions[p.ply]?.lines[0]?.s)}</b>
                  {Math.abs(p.wpBefore - p.wpAfter) >= 1 && (
                    <>
                      {' '}· voittomahdollisuus <b>{Math.round(p.wpBefore)} %</b> → <b>{Math.round(p.wpAfter)} %</b>
                    </>
                  )}
                  {p.clock !== undefined && <> · kello {clockFmt(p.clock)}</>}
                </div>
                {p.opening && <div className="muted small">{p.opening}</div>}
                {exNow?.state !== 'done' && <div className="bubble">{bubbleText(p.text)}</div>}
                {topLines && <TopMoves fen={p.fenBefore} lines={topLines} played={p.uci} onPlay={playAlt} />}
                {exNow && (
                  <div className="explain">
                    <div className="explain-h">
                      <Icon name="spark" /> Valmentaja
                    </div>
                    {exNow.state === 'loading' && <p className="typing">Valmentaja miettii…</p>}
                    {exNow.state === 'done' && (
                      <p className="ex-text">
                        {exNow.e!.map((x, i) =>
                          x.ref ? (
                            <span
                              key={i}
                              role="button"
                              tabIndex={0}
                              className={`ex-ref ${refTone(a, ply, x.ref)} ${refNow === x.ref ? 'on' : ''}`}
                              onPointerEnter={(e) => e.pointerType === 'mouse' && setRefHover(x.ref!)}
                              onPointerLeave={(e) => e.pointerType === 'mouse' && setRefHover(null)}
                              onClick={() => setRefPin((r) => (r?.key === exKey && r.ref === x.ref ? null : { key: exKey, ref: x.ref! }))}
                              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), e.currentTarget.click())}
                            >
                              {x.t}
                            </span>
                          ) : (
                            <span key={i}>{x.t}</span>
                          ),
                        )}
                      </p>
                    )}
                    {exNow.state === 'error' && <p className="error-text">{exNow.err}</p>}
                    {exNow.state === 'nokey' && (
                      <p className="small">
                        Nuolet näyttävät paremman siirron (vihreä) ja vastustajan vastaiskun (punainen). Kirjoitetun selityksen saat, kun lisäät
                        ilmaisen avaimen <a href="#/asetukset">asetuksissa</a>.
                      </p>
                    )}
                    {exNow.state === 'done' && exNow.e!.some((x) => x.ref) ? (
                      <div className="explain-legend">
                        Osoita tai napauta alleviivattua kohtaa – lauta näyttää, mihin se johtaa.
                      </div>
                    ) : (
                      <div className="explain-legend">
                        <span><i style={{ background: ARROW_RGBA.green }} /> parempi</span>
                        <span><i style={{ background: ARROW_RGBA.red }} /> uhka / vastaisku</span>
                      </div>
                    )}
                  </div>
                )}
                <div className="move-actions">
                  {exNow?.state !== 'done' && exNow?.state !== 'loading' && (
                    <button className="btn primary" onClick={() => setAsk({ key: exKey, n: Date.now() })}>
                      <Icon name="spark" /> Selitä
                    </button>
                  )}
                  {a.positions[p.ply - 1]?.lines[0]?.pv.length ? (
                    <button className="btn" onClick={() => showBest(p.ply)}>
                      <Icon name="bulb" /> Paras jatko
                    </button>
                  ) : null}
                  <button className="btn" onClick={nextMistake}>
                    Seuraava virhe <Icon name="chev" />
                  </button>
                </div>
              </Card>
            ) : (
              <Card className="move-card">
                <h2>Alkuasema</h2>
                <p className="muted">
                  {a.opening ? (
                    <>
                      Avaus: <strong>{a.opening.name}</strong> ({a.opening.eco})
                    </>
                  ) : (
                    'Selaa peliä nuolinäppäimillä tai napauttamalla siirtoja.'
                  )}
                </p>
                <div className="move-actions">
                  <button className="btn primary" onClick={() => go(1)}>Aloita katsaus</button>
                  <button className="btn" onClick={nextMistake}>
                    Ensimmäinen virhe <Icon name="chev" />
                  </button>
                </div>
              </Card>
            )}
            {engineCard}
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
          <Card className={tab === 'ai' ? undefined : 'hidden'}>
            <CoachChat
              context={() => gameContext(a, me, vari ? undefined : ply)}
              resetKey={g.summary.id}
              suggestions={[
                'Mitkä olivat tämän pelin käännekohdat?',
                'Selitä siirto, jota katson nyt.',
                'Mitä tein hyvin ja mitä huonosti?',
                'Mitä minun kannattaa harjoitella tämän pelin perusteella?',
              ]}
            />
          </Card>
        )}
      </div>
    </div>
  );
}

const Summary = memo(function Summary({
  a, me, refAcc, ply, onGraph, onMoment,
}: {
  a: GameAnalysis;
  me?: 'w' | 'b';
  refAcc?: { w: number; b: number };
  ply: number;
  onGraph: (k: number) => void;
  onMoment: (k: number) => void;
}) {
  const onStart = () => onMoment(Math.max(1, ply));
  const cid = a.opening ? courseForOpening(a.opening.name) : undefined;
  const moments = a.plies.filter((x) => KEY.has(x.cls) && (!me || x.color === me || x.cls === 'blunder' || x.cls === 'brilliant')).slice(0, 10);
  const side = (c: 'w' | 'b') => (
    <div className="sum-player">
      <span className="name">
        {c === 'w' ? a.meta.white : a.meta.black}
        {me === c && <span className="muted"> (sinä)</span>}
      </span>
      <span className={`acc-box ${c}`}>{n1(a.accuracy[c])}</span>
      {refAcc && <span className="ref-acc" title="Chess.comin oma tarkkuus tälle pelille">chess.com {n1(refAcc[c])}</span>}
      <span className="rating-est">
        Pelasi kuin <b>{a.rating[c]}</b>
      </span>
    </div>
  );
  return (
    <>
      <Card>
        <div className="sum-head">
          {side('w')}
          <div className="sum-mid">
            <div className="small">Tarkkuus</div>
            <div className="result">{a.meta.result}</div>
          </div>
          {side('b')}
        </div>
        <EvalGraph a={a} ply={ply} onSelect={onGraph} />
        <Go wide onClick={onStart}>{ply > 0 ? 'Jatka katsausta' : 'Aloita katsaus'}</Go>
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

      {moments.length > 0 && (
        <Card title="Avainhetket">
          <div className="km-list">
            {moments.map((x) => (
              <button key={x.ply} className="km" onClick={() => onMoment(x.ply)}>
                <ClsIcon cls={x.cls} size={30} />
                <span className="t">
                  {moveNo(x.ply, x.color)} {x.san} · {CLS_INFO[x.cls].label}
                  <small>
                    {x.bestSan && x.bestUci !== x.uci && !GOODISH.has(x.cls) ? `Paras oli ${x.bestSan}` : x.color === me ? 'Sinun siirtosi' : 'Vastustajan siirto'}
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
            Avaus: <strong>{a.opening.name}</strong> <span className="muted">({a.opening.eco})</span>
            {cid && (
              <>
                {' '}
                · <a className="tlink" href={`#/avaukset/${cid}`}>Opettele tämä avaus</a>
              </>
            )}
          </p>
        )}
        <p className="muted small">Analyysi: Stockfish 19, syvyys {a.depth}.</p>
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

/** "Paras jatko": the better move against the played one, and in one or two sentences why. */
function BestWhy({ a, ply }: { a: GameAnalysis; ply: number }) {
  const w = useMemo(() => whyBetter(a, ply), [a, ply]);
  if (!w) return null;
  return (
    <div className="best-why">
      {!w.same && (
        <div className="bw-cmp">
          <span className="bw good">
            <b>{w.bestSan}</b>
            <small>{Math.round(w.wpBest)} %</small>
          </span>
          <span className="bw-vs">vs</span>
          <span className="bw bad">
            <b>{w.playedSan}</b>
            <small>{Math.round(w.wpPlayed)} %</small>
          </span>
          <span className="bw-note">voitto&shy;mahdollisuus</span>
        </div>
      )}
      <p>
        {w.same ? (
          <>
            Pelasit parhaan siirron{w.why ? <> – {w.why}</> : null}.
          </>
        ) : (
          <>
            <strong>{w.bestSan}</strong> on parempi{w.why ? <>, koska {w.why}</> : null}. {w.bad.startsWith('Tämä ') ? <><strong>{w.playedSan}</strong> {w.bad.slice(5)}</> : w.bad}
          </>
        )}
      </p>
    </div>
  );
}

/** The engine's best options in a position, each playable on the board. */
function TopMoves({ fen, lines, played, tag = 'pelattu', onPlay }: { fen: string; lines: StoredLine[]; played: string; tag?: string; onPlay: (pv: string[], rank: number) => void }) {
  const rows = useMemo(
    () =>
      lines
        .slice(0, TOP_N)
        .filter((l) => l.pv.length)
        .map((l) => {
          const san = uciLineToSan(fen, l.pv, 7);
          return { l, san: san[0], rest: formatLine(fen, san).replace(/^\d+\.+\s*\S+\s*/, '') };
        }),
    [fen, lines],
  );
  if (!rows.length) return null;
  return (
    <div className="top-moves">
      <div className="tm-h">{rows.length > 1 ? `${rows.length} parasta siirtoa` : 'Paras siirto'}</div>
      {rows.map(({ l, san, rest }, i) => (
        <button key={i} className={`tm-row ${i === 0 ? 'first' : ''}`} onClick={() => onPlay(l.pv, i)} title="Pelaa laudalla">
          <span className="tm-rank">{i + 1}</span>
          <span className="tm-main">
            <b className="tm-san">{san}</b>
            {l.pv[0] === played && <em className="tm-tag">{tag}</em>}
            <span className="tm-line">{rest}</span>
          </span>
          <span className="tm-score">{formatScore(l.s)}</span>
        </button>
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
              {c ? <ClsIcon cls={c} size={15} /> : <span className="vl-wait" title="Arvioidaan…" />}
              {m.san}
            </button>
          </span>
        );
      })}
    </div>
  );
}
