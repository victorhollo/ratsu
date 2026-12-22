// Opening training: the course page is the board. You play your own side, the opponent answers by itself.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { parseLine, promptFor, sideOf, summaryOf, type Course, type CourseLine } from '../data/openingCourses';
import { logActivity } from '../lib/activity';
import { formatScore } from '../lib/analysis';
import { formatLine, material, parseFen, uciLineToSan, type Board as Squares, type Color } from '../lib/chessutil';
import { ARROW_RGBA } from '../lib/explain';
import {
  courseBest, courseDone, coursePlace, courseProgress, isLearned, lineProgress, otherLine, placeOf, saveLine, shared, stepsOf, type Mode, type Run,
} from '../lib/courses';
import { navigate } from '../lib/router';
import { playMoveSound, playSan } from '../lib/sound';
import { Board, uciArrow, type BoardMove } from './Board';
import { EngineLines, useLiveEval } from './EngineLines';
import { Icon } from './Icon';
import { BoardWave } from './BoardWave';
import { ModeTabs, SurpriseTrainer } from './SurpriseTrainer';
import { Card, Go } from './ui';
import { T } from '../lib/i18n';

const START = new Chess().fen();
const ORANGE = 'rgba(233, 80, 31, 0.85)';
const REPLY_MS = 420;
const WRONG_MS = 750;
const mover = (ply: number) => (ply % 2 ? 'b' : 'w');
const lineOf = (c: Course, id: string) => c.lines.find((l) => l.id === id) ?? c.lines[0];
const ended = (c: Course, r: Run) => r.ply >= stepsOf(lineOf(c, r.line)).length;

let seq = Date.now();
const newRun = (mode: Mode, line: string, x: Partial<Run> = {}): Run => ({
  n: ++seq, mode, line, ply: 0, far: 0, goal: null, misses: 0, queue: [], done: [], again: [], streak: 0, over: false, ...x,
});

/** The opening moves `l` shares with `others` are played by the board, so every line starts from something new. */
function skipTo(c: Course, l: CourseLine, others: CourseLine[]): number | null {
  const n = Math.max(0, ...others.filter((o) => o !== l && sideOf(c, o) === sideOf(c, l)).map((o) => shared(o, l)));
  let k = Math.min(n, stepsOf(l).length - 1);
  if (mover(k) !== sideOf(c, l) && k === stepsOf(l).length - 1) k--;
  return k >= 2 ? k : null;
}

const nextLearn = (c: Course, after?: string) => {
  const i = c.lines.findIndex((l) => l.id === after) + 1;
  return [...c.lines.slice(i), ...c.lines.slice(0, i)].find((l) => !isLearned(c, l));
};
function learnRun(c: Course, l: CourseLine): Run {
  // a line that is played again starts from the first move
  return newRun('learn', l.id, { goal: isLearned(c, l) ? null : skipTo(c, l, c.lines.filter((o) => isLearned(c, o))) });
}
/** Lines to play from memory; with nothing learned yet, the whole course. */
const pool = (c: Course, min = 1) => {
  const l = c.lines.filter((x) => isLearned(c, x));
  return l.length >= min ? l : c.lines;
};
const shuffled = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
function reviewRun(c: Course, only?: CourseLine): Run {
  const lines = only ? [only] : shuffled(pool(c)).sort((a, b) => (lineProgress(c, a).practiced ?? 0) - (lineProgress(c, b).practiced ?? 0));
  return newRun('review', lines[0].id, { queue: lines.map((l) => l.id) });
}
function streakRun(c: Course, prev?: Run): Run {
  const lines = pool(c, 2);
  const from = prev && lineOf(c, prev.line);
  const l = shuffled(lines.filter((x) => x !== from || lines.length < 2))[0];
  return newRun('streak', l.id, { streak: prev && !prev.over ? prev.streak : 0, goal: prev && !prev.over && from ? skipTo(c, l, [from]) : null });
}
/** Review: what is left after this line. A line with mistakes comes back once at the end of the round. */
function rest(r: Run) {
  const back = r.misses > 0 && !r.again.includes(r.line);
  return { queue: [...r.queue.slice(1), ...(back ? [r.line] : [])], again: back ? [...r.again, r.line] : r.again };
}
/** What the main button starts when a line is finished. */
function advance(c: Course, r: Run): Run {
  if (r.mode === 'streak') return streakRun(c, r);
  if (r.mode === 'review') {
    const left = rest(r);
    if (left.queue.length) {
      const l = lineOf(c, left.queue[0]);
      return newRun('review', l.id, { ...left, done: [...r.done, r.misses === 0], goal: skipTo(c, l, [lineOf(c, r.line)]) });
    }
  }
  const next = nextLearn(c, r.line);
  return next ? learnRun(c, next) : reviewRun(c);
}

function initial(c: Course, lineId?: string, mode?: Mode): { run: Run; parked: Partial<Record<Mode, Run>> } {
  const want = c.lines.find((l) => l.id === lineId);
  const p = placeOf(c);
  if (mode && p?.run.mode !== mode) {
    // back from the surprises to another way of training
    const { [mode]: back, ...others } = p?.parked ?? {};
    const parked = p && !p.run.over && !ended(c, p.run) ? { ...others, [p.run.mode]: p.run } : others;
    return { run: back ?? (mode === 'learn' ? learnRun(c, nextLearn(c) ?? c.lines[0]) : mode === 'review' ? reviewRun(c) : streakRun(c)), parked };
  }
  if (p && !p.run.over && (!want || p.run.line === want.id)) return { run: ended(c, p.run) ? advance(c, p.run) : p.run, parked: p.parked };
  const next = want ?? nextLearn(c);
  return { run: next ? learnRun(c, next) : reviewRun(c), parked: {} };
}

interface Wrong extends BoardMove {
  at: string;
  tries: number;
  showing: boolean;
  other?: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The course page: its lines, or the surprises that start where the lines end. */
export function CourseTrainer({ course, lineId }: { course: Course; lineId?: string }) {
  const [view, setView] = useState<{ mode?: Mode | 'surprise'; from?: CourseLine }>({});
  if (view.mode === 'surprise') return <SurpriseTrainer key={course.id} course={course} from={view.from} onMode={(mode) => setView({ mode })} />;
  return <LineTrainer key={course.id} course={course} lineId={view.mode ? undefined : lineId} startMode={view.mode} onSurprise={(from) => setView({ mode: 'surprise', from })} />;
}

function LineTrainer({ course, lineId, startMode, onSurprise }: { course: Course; lineId?: string; startMode?: Mode; onSurprise: (from?: CourseLine) => void }) {
  const prog = courseProgress.use();
  const best = courseBest.use()[course.id] ?? 0;
  const [first] = useState(() => initial(course, lineId, startMode));
  const [run, setRun] = useState(first.run);
  const parked = useRef(first.parked);
  const [wrong, setWrong] = useState<Wrong | null>(null);
  const [hint, setHint] = useState<{ at: string; k: number } | null>(null);
  const [ok, setOk] = useState('');
  const [ana, setAna] = useState<{ start: string; moves: BoardMove[]; i: number; why?: string } | null>(null);
  const counted = useRef(0);

  const { mode, ply } = run;
  const line = lineOf(course, run.line);
  const parsed = useMemo(() => parseLine(line.pgn), [line]);
  const steps = stepsOf(line);
  const side = sideOf(course, line);
  const at = `${run.n}:${ply}`;
  const miss = wrong?.at === at ? wrong : null;
  const flash = miss?.showing ? miss : null;
  const hinted = hint?.at === at ? hint.k : 0;
  const done = ply >= steps.length;
  const still = run.goal === null;
  const myTurn = !done && mover(ply) === side;
  const asking = myTurn && still && !run.over;
  const finished = done && still;

  // the board plays by itself: the opponent's replies, familiar opening moves and stepping
  useEffect(() => {
    if (ana || flash || run.over) return;
    const go = (d: 1 | -1, ms: number) => {
      const t = setTimeout(() => {
        if (d > 0) playSan(steps[ply].san);
        setRun((r) => ({ ...r, ply: ply + d, far: Math.max(r.far, ply + d), goal: r.goal === ply + d ? null : r.goal }));
      }, ms);
      return () => clearTimeout(t);
    };
    if (run.goal !== null && run.goal !== ply) return go(run.goal > ply ? 1 : -1, ply === 0 ? 450 : 190);
    if (!done && mover(ply) !== side) return go(1, ply === 0 ? 650 : REPLY_MS);
  }, [ana, flash, run.over, run.goal, ply, steps, side, done]);

  // a wrong move goes back by itself
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setWrong((w) => w && { ...w, showing: false }), WRONG_MS);
    return () => clearTimeout(t);
  }, [flash]);

  // line finished: save it once
  useEffect(() => {
    if (!finished || counted.current === run.n) return;
    counted.current = run.n;
    saveLine(course, line, mode !== 'learn', run.misses === 0);
    logActivity('line', course.id);
    playMoveSound('success');
    if (mode === 'streak') {
      const n = run.streak + 1;
      setRun((r) => ({ ...r, streak: n }));
      if (n > best) courseBest.set((b) => ({ ...b, [course.id]: n }));
    }
  }, [finished, run, course, line, mode, best]);

  useEffect(() => {
    if (!finished || mode !== 'streak' || ana) return;
    const t = setTimeout(() => setRun((r) => advance(course, r)), 1300);
    return () => clearTimeout(t);
  }, [finished, mode, course, ana]);

  // remember the place, so leaving the page never loses anything
  useEffect(() => {
    if (run.far > 1) coursePlace.set((p) => ({ ...p, [course.id]: { t: Date.now(), run: { ...run, goal: null }, parked: parked.current } }));
  }, [run, course]);

  const start = (r: Run) => {
    setAna(null);
    delete parked.current[r.mode];
    setRun(r);
  };
  // › turns into the main button when the line ends: a tap meant for › must not skip the ending
  const endedAt = useRef(0);
  useEffect(() => {
    if (finished || run.over) endedAt.current = performance.now();
  }, [finished, run.over]);
  const next = () => {
    if (performance.now() - endedAt.current > 450) start(advance(course, run));
  };
  const closeAna = () => {
    setAna(null);
    if (!run.over) setWrong(null);
  };
  const switchTo = (m: Mode) => {
    if (m === mode) return closeAna();
    if (!finished && !run.over) parked.current = { ...parked.current, [mode]: { ...run, goal: null } };
    else delete parked.current[mode];
    const back = parked.current[m];
    const l = nextLearn(course, run.line) ?? line;
    start(back ?? (m === 'learn' ? learnRun(course, l) : m === 'review' ? reviewRun(course) : streakRun(course)));
  };

  // ‹ goes to your previous move, › forward: in learning it plays the moves for you, from memory only as far as you got
  const from = run.goal ?? ply;
  const limit = mode === 'learn' ? steps.length : run.far;
  let prev = from - 1;
  while (prev >= 0 && mover(prev) !== side) prev--;
  let fwd = Math.min(from + 1, limit);
  while (fwd < limit && mover(fwd) !== side) fwd++;
  const canPrev = mode !== 'streak' && prev >= 0;
  const canNext = mode !== 'streak' && fwd > from;
  const step = (goal: number) => {
    setWrong(null);
    const d = goal > ply ? 1 : goal < ply ? -1 : 0;
    if (d > 0) playSan(steps[ply].san);
    else if (d < 0) playMoveSound('move');
    setRun((r) => ({ ...r, ply: ply + d, far: Math.max(r.far, ply + d), goal: goal === ply + d ? null : goal }));
  };

  const onMove = (m: BoardMove) => {
    if (m.uci === steps[ply]?.uci) {
      setOk(`${run.n}:${ply + 1}`);
      setRun((r) => ({ ...r, ply: ply + 1, far: Math.max(r.far, ply + 1) }));
      return;
    }
    const other = otherLine(course, line, ply, m.uci);
    if (other && mode !== 'learn' && pool(course, mode === 'streak' ? 2 : 1).includes(other)) {
      // another line of the course, also right: carry on with that one
      setOk(`${run.n}:${ply + 1}`);
      setRun((r) => ({ ...r, line: other.id, ply: ply + 1, far: ply + 1, queue: mode === 'review' ? [other.id, ...r.queue.slice(1).filter((x) => x !== other.id), r.line] : r.queue }));
      return;
    }
    setWrong({ ...m, at, tries: (miss?.tries ?? 0) + 1, showing: true, other: other?.name });
    playMoveSound('error');
    setRun((r) => ({ ...r, misses: r.misses + (mode === 'learn' || other ? 0 : 1), over: mode === 'streak' }));
  };
  const giveHint = () => {
    if (!hinted) setRun((r) => ({ ...r, misses: r.misses + 1 }));
    setHint({ at, k: Math.min(2, hinted + 1) });
  };

  // ------------------------------------------------ analysis on the same board
  const fen = flash?.fenAfter ?? (ply > 0 ? steps[ply - 1].fen : START);
  const anaFen = ana ? (ana.i > 0 ? ana.moves[ana.i - 1].fenAfter : ana.start) : null;
  const live = useLiveEval(anaFen, 20, 3);
  const openAna = () => {
    const base = ply > 0 ? steps[ply - 1].fen : START;
    if (asking && mode === 'review' && !miss && !hinted) setRun((r) => ({ ...r, misses: r.misses + 1 }));
    setWrong((w) => w && { ...w, showing: false });
    setAna({ start: base, moves: miss ? [miss] : [], i: miss ? 1 : 0, why: miss?.uci });
  };
  const anaMove = (m: BoardMove) => setAna((a) => a && { ...a, moves: a.moves[a.i]?.uci === m.uci ? a.moves : [...a.moves.slice(0, a.i), m], i: a.i + 1 });
  const anaStep = (d: number) => {
    const m = ana?.moves[d > 0 ? ana.i : ana.i - 1];
    if (!m) return;
    if (d > 0) playSan(m.san);
    else playMoveSound('move');
    setAna((a) => a && { ...a, i: Math.max(0, Math.min(a.moves.length, a.i + d)) });
  };
  const anaPlay = (pv: string[]) => {
    const c = new Chess(anaFen!);
    const line: BoardMove[] = [];
    for (const u of pv.slice(0, 12)) {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      line.push({ from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci: u, fenAfter: c.fen() });
    }
    if (line.length) playSan(line[0].san);
    setAna((a) => a && { ...a, moves: [...a.moves.slice(0, a.i), ...line], i: a.i + 1 });
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape' && ana) closeAna();
      else if (e.key === 'ArrowLeft') {
        if (ana) anaStep(-1);
        else if (canPrev && !run.over) step(prev);
      } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && t.tagName !== 'BUTTON' && t.tagName !== 'A' && t.tagName !== 'SUMMARY')) {
        if (ana) anaStep(1);
        else if ((finished && mode !== 'streak') || run.over) {
          if (!e.repeat) next();
        } else if (e.key === 'ArrowRight' && canNext) step(fwd);
        else return;
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  // ------------------------------------------------ what the bubble says
  // the text stays until the opponent has answered
  const q = myTurn ? ply : ply - 1;
  const why = q >= 0 ? promptFor(course, parsed.moves, q) : undefined;
  const said = q > 0 ? parsed.comments[q - 1] : undefined;
  const upcoming = nextLearn(course, line.id);
  const left = mode === 'review' ? rest(run).queue.length : 0;
  let head: ReactNode = '';
  let body: ReactNode = '';
  let tone = '';
  if (ana) {
    const l = live?.lines[0];
    head = l ? T`Arvio ${formatScore(l.score)}` : T('Analyysi');
    body = l ? T`Paras jatko: ${formatLine(anaFen!, uciLineToSan(anaFen!, l.pv, 5))}` : T('Siirrä vapaasti molempien nappuloita.');
    if (l && ana.i === 1 && ana.why && ana.moves[0].uci === ana.why) {
      // the answer to "why not this move?"
      const cp = (l.score.mate ? Math.sign(l.score.mate) * 10000 : (l.score.cp ?? 0)) * (side === 'w' ? 1 : -1);
      const fine = cp > -70;
      head = T`${ana.moves[0].san} on ${fine ? T('pelattava') : cp > -200 ? T('heikko') : T('virhe')} (${formatScore(l.score)})`;
      body = fine ? T`Se ei ole huono siirto, mutta tässä harjoitellaan ${steps[ply].san}.` : T`Vastustaja jatkaa ${formatLine(anaFen!, uciLineToSan(anaFen!, l.pv, 5))}`;
    }
  } else if (run.over) {
    tone = 'bad';
    head = run.streak ? T`Putki katkesi: ${plural(run.streak, T('linja'), T('linjaa'))}` : T('Putki katkesi');
    body = T`Oikea siirto oli ${steps[ply].san}. ${why ?? ''}`;
  } else if (finished) {
    tone = run.misses ? '' : 'good';
    head = mode === 'learn' ? T('Linja opittu!') : run.misses ? T`Valmis, ${plural(run.misses, T('virhe tai vihje'), T('virhettä tai vihjettä'))}` : T('Virheettä ulkoa!');
    body = mode === 'review' && !left && run.done.length ? T`Kierros valmis. Virheettä ${[...run.done, !run.misses].filter(Boolean).length}/${run.done.length + 1}.` : summaryOf(parsed);
  } else if (run.goal !== null && run.goal > ply + 1 && ply < run.goal) {
    head = T('Alku on tuttu');
    body = T('Siirrytään uuteen kohtaan.');
  } else if (q < 0) {
    head = mode === 'learn' ? line.name : T('Pelaat mustilla');
    body = T('Vastustaja aloittaa.');
  } else if (miss) {
    tone = 'bad';
    head = miss.other ? T`${miss.san} kuuluu toiseen linjaan` : T`${miss.san} ei ole kurssin siirto`;
    body = mode === 'learn' || miss.tries > 1 ? T`Tässä pelataan ${steps[ply].san}. ${why ?? ''}` : T('Kokeile uudelleen.');
  } else if (mode === 'learn') {
    head = T`Pelaa ${steps[q].san}`;
    body = (
      <>
        {said && <span className="muted">{said} </span>}
        {why}
      </>
    );
  } else {
    // two own moves are possible here: say which line is meant
    const fork = course.lines.some((o) => o !== line && sideOf(course, o) === side && shared(o, line) === q && stepsOf(o).length > q);
    head = hinted > 1 ? T`Pelaa ${steps[q].san}` : T('Mitä pelaat?');
    body = hinted ? why : fork ? `Linja: ${line.name}.` : q > 0 ? T`Vastustaja pelasi ${steps[q - 1].san}.` : T('Valkea aloittaa.');
  }

  // ------------------------------------------------ board
  const cur = ply > 0 ? steps[ply - 1] : null;
  const anaLast = ana && ana.i > 0 ? ana.moves[ana.i - 1] : null;
  const last = ana ? (anaLast ?? (ana.moves.length || !cur ? null : cur)) : (flash ?? cur);
  const arrow = run.over ? !flash : asking && !flash && (mode === 'learn' || hinted > 1 || (miss?.tries ?? 0) > 1);
  const perfect = finished && mode !== 'learn' && !run.misses;
  const ownLast = cur && mover(ply - 1) === side;
  const badge = ana ? null : flash ? ({ square: flash.to, cls: 'miss' } as const) : cur && ownLast && (ok === at || finished) ? ({ square: cur.to, cls: perfect ? 'best' : 'good' } as const) : null;

  const learned = courseDone(course, prog);
  const segs =
    mode === 'review'
      ? [...run.done.map((x) => (x ? 'full' : 'part')), 'cur', ...run.queue.slice(1).map(() => '')]
      : mode === 'learn'
        ? course.lines.map((l) => (l === line ? 'cur' : isLearned(course, l, prog) ? 'full' : ''))
        : ['cur'];
  const idx = course.lines.indexOf(line);

  return (
    <div className="trainer">
      <header className="tr-head">
        <a href={course.group === 'gambit' ? '#/gambiitit' : '#/avaukset'} className="tr-back" aria-label={T('Takaisin')}>
          <Icon name="back" />
        </a>
        <h1>
          <small>{course.name}</small>
          {mode === 'learn' || finished || run.over ? line.name : mode === 'review' ? T('Ulkoa') : T('Putki')}
        </h1>
        <span className="tr-count">
          {mode === 'streak' ? (
            <b key={run.streak} className="tr-flame">
              <Icon name="flame" /> {run.streak}
            </b>
          ) : mode === 'review' ? (
            `${run.done.length + 1}/${run.done.length + Math.max(1, run.queue.length)}`
          ) : (
            `${idx + 1}/${course.lines.length}`
          )}
        </span>
        <div className="tr-segs" aria-hidden>
          {segs.map((s, i) => (
            <i key={i} className={s}>
              {s === 'cur' && <b style={{ width: `${(ply / steps.length) * 100}%` }} />}
            </i>
          ))}
        </div>
      </header>

      <div className={`tr-bubble ${tone}`} aria-live="polite">
        <strong>{head}</strong>
        <p>{body}</p>
      </div>

      <div className="tr-board">
        <Board
          fen={anaFen ?? fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive={ana ? 'both' : asking && !flash ? side : false}
          onMove={ana ? anaMove : onMove}
          lastMove={last ? [last.from, last.to] : null}
          arrows={ana ? (live?.lines[0] ? uciArrow(live.lines[0].pv[0], ARROW_RGBA.blue) : []) : arrow ? uciArrow(steps[ply].uci, ORANGE) : []}
          badge={badge}
          highlights={asking && hinted === 1 && !ana ? { [steps[ply].from]: { backgroundColor: 'rgba(233, 80, 31, 0.55)' } } : undefined}
        />
        {finished && !ana && cur && <BoardWave key={run.n} from={cur.to} flip={side === 'b'} />}
      </div>

      <div className="tr-actions">
        {ana ? (
          <>
            <button className="tr-nav" onClick={() => anaStep(-1)} disabled={!ana.i} aria-label={T('Edellinen siirto')}><Icon name="back" /></button>
            <button className="tr-nav" onClick={() => anaStep(1)} disabled={ana.i >= ana.moves.length} aria-label={T('Seuraava siirto')}><Icon name="chev" /></button>
            <button className="btn primary grow" onClick={closeAna}>{T('Jatka harjoitusta')}</button>
          </>
        ) : run.over ? (
          <Go wide onClick={next}>{T('Uusi putki')}</Go>
        ) : finished && mode !== 'streak' ? (
          <Go wide onClick={next}>
            {mode === 'review' && left ? T('Seuraava linja') : upcoming ? (mode === 'learn' ? T`Seuraava: ${upcoming.name}` : T`Opettele: ${upcoming.name}`) : mode === 'learn' ? T('Kertaa kaikki ulkoa') : T('Uusi kierros')}
          </Go>
        ) : mode === 'streak' ? (
          <p className="muted small tr-note">{best ? T`Paras putki ${best}. ` : ''}{T('Yksi virhe katkaisee putken.')}</p>
        ) : (
          <>
            <button className="tr-nav" onClick={() => step(prev)} disabled={!canPrev} aria-label={T('Edellinen siirto')}><Icon name="back" /></button>
            <button className="tr-nav" onClick={() => step(fwd)} disabled={!canNext} aria-label={T('Seuraava siirto')}><Icon name="chev" /></button>
            {mode === 'review' && (
              <button className="btn grow" onClick={giveHint} disabled={!asking || hinted > 1}><Icon name="bulb" /> {T('Vihje')}</button>
            )}
            <button className="btn grow" onClick={openAna}>{miss ? T`Miksi ei ${miss.san}?` : T('Analysoi')}</button>
          </>
        )}
      </div>

      <div className="tr-rest">
        {ana && (
          <Card>
            <EngineLines fen={anaFen!} result={live} onPlay={anaPlay} depthTarget={20} />
          </Card>
        )}
        {!ana && (run.over || (finished && mode !== 'streak')) && (
          <div className="tr-more">
            {mode === 'learn' && <button className="btn" onClick={() => start(reviewRun(course, line))}>{T('Toista ulkoa')}</button>}
            {mode === 'review' && !left && upcoming && <button className="btn" onClick={() => start(reviewRun(course))}>{T('Uusi kierros')}</button>}
            {run.over ? (
              <button className="btn" onClick={() => start(newRun('learn', line.id))}>{T('Opettele tämä linja')}</button>
            ) : (
              <>
                <button className="btn" onClick={() => onSurprise(line)}>{T('Jatka tästä eteenpäin')}</button>
                <button className="btn" onClick={openAna}>{T('Analysoi')}</button>
                <button className="btn" onClick={() => navigate(`pelaa?fen=${encodeURIComponent(fen)}&vari=${side}&kurssi=${course.id}`)}>{T('Pelaa tästä bottia vastaan')}</button>
              </>
            )}
          </div>
        )}
        {course.group === 'gambit' && !ana && <Compensation fen={fen} side={course.side} />}
        <ModeTabs mode={mode} onMode={(m) => (m === 'surprise' ? onSurprise() : switchTo(m))} />
        <Card title={T('Linjat')} actions={<span className="muted small">{T`${learned}/${course.lines.length} opittu`}</span>}>
          <div className="line-list">
            {course.lines.map((l, i) => {
              const p = lineProgress(course, l, prog);
              const known = isLearned(course, l, prog);
              return (
                <button
                  key={l.id}
                  className={`line-row ${l === line && mode === 'learn' ? 'cur' : ''}`}
                  onClick={() => {
                    start(learnRun(course, l));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span className={`tr-mark ${p.perfect ? 'star' : known ? 'known' : ''}`}>{p.perfect ? <Icon name="star" /> : known ? <Icon name="check" /> : i + 1}</span>
                  <strong className="grow">{l.name}</strong>
                  <span className="line-status">{p.perfect ? T('Osaat ulkoa') : known ? T('Opittu') : ''}</span>
                </button>
              );
            })}
          </div>
        </Card>
        <Card>
          <details className="sk-how tr-ideas">
            <summary>{T('Avauksen ideat')}</summary>
            <p>{course.intro}</p>
            <ul>
              {course.ideas.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </details>
        </Card>
      </div>
    </div>
  );
}

/** Developed minor pieces: knights and bishops off their home rank. */
const developed = (b: Squares, c: Color) => b.filter((p, i) => p && p.color === c && (p.type === 'n' || p.type === 'b') && Math.floor(i / 8) !== (c === 'w' ? 0 : 7)).length;
const castled = (b: Squares, c: Color) => {
  const k = b.findIndex((p) => p?.type === 'k' && p.color === c);
  return Math.floor(k / 8) === (c === 'w' ? 0 : 7) && (k % 8 >= 6 || k % 8 <= 2);
};

/** What the gambit side got for its pawns: material, development and king safety on one row. */
function Compensation({ fen, side }: { fen: string; side: Color }) {
  const b = parseFen(fen);
  const o: Color = side === 'w' ? 'b' : 'w';
  const mat = material(b, side) - material(b, o);
  const yn = (x: boolean) => (x ? T('kyllä') : T('ei'));
  return (
    <div className="comp" aria-label={T('Kompensaatio')}>
      <span className="muted">{T('Sinä–vastustaja')}</span>
      <span>{T('Materiaali')} <b className={mat < 0 ? 'neg' : ''}>{mat > 0 ? `+${mat}` : mat < 0 ? `−${-mat}` : '0'}</b></span>
      <span>{T('Kehitys')} <b>{developed(b, side)}–{developed(b, o)}</b></span>
      <span>{T('Linnoitettu')} <b>{yn(castled(b, side))}–{yn(castled(b, o))}</b></span>
    </div>
  );
}
