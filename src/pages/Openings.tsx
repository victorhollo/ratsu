import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, MiniBoard, uciArrow, type BoardMove } from '../components/Board';
import { Back, Card, NavButtons, PageHead, Progress, useArrowKeys } from '../components/ui';
import { COURSES, courseById, parseLine, type Course, type CourseLine } from '../data/openingCourses';
import { logActivity } from '../lib/activity';
import { createLocalStore } from '../lib/storage';
import { navigate } from '../lib/router';
import { playMoveSound } from '../lib/sound';

export const courseProgress = createLocalStore<Record<string, { learned?: boolean; practiced?: number; perfect?: number }>>('ratsu.courses', {});
const lkey = (c: Course, l: CourseLine) => `${c.id}:${l.id}`;

export function courseDone(c: Course, prog = courseProgress.get()) {
  return c.lines.filter((l) => (prog[lkey(c, l)]?.practiced ?? 0) > 0).length;
}

const START = new Chess().fen();

/** Position after the course's first line (max 8 plies) — the tile picture. */
const fenCache = new Map<string, string>();
function courseFen(c: Course) {
  let f = fenCache.get(c.id);
  if (!f) {
    const g = new Chess();
    try {
      for (const m of parseLine(c.lines[0]?.pgn ?? '').moves.slice(0, 8)) g.move(m);
    } catch {
      /* keep what was played */
    }
    f = g.fen();
    fenCache.set(c.id, f);
  }
  return f;
}

export function Openings({ id, lineId }: { id?: string; lineId?: string }) {
  const prog = courseProgress.use();
  const course = id ? courseById(id) : undefined;
  if (course) return <CourseView course={course} lineId={lineId} />;

  const groups: [string, Course[]][] = [
    ['Aloita tästä', COURSES.filter((c) => c.id === 'periaatteet' || c.id === 'ansat')],
    ['Valkeilla', COURSES.filter((c) => c.side === 'w' && c.id !== 'periaatteet' && c.id !== 'ansat')],
    ['Mustilla', COURSES.filter((c) => c.side === 'b' && c.id !== 'ansat')],
  ];
  return (
    <div className="page">
      <PageHead title="Avaukset." grey="Ensimmäiset siirrot kuntoon." sub="Katso linja ja toista se itse." art="pawns" />
      {groups.map(([title, list]) => (
        <section key={title}>
          <h2 className="sec-h">{title}</h2>
          <div className="course-grid">
            {list.map((c) => {
              const d = courseDone(c, prog);
              return (
                <button key={c.id} className="course" onClick={() => navigate(`avaukset/${c.id}`)}>
                  <MiniBoard fen={courseFen(c)} orientation={c.side === 'b' ? 'black' : 'white'} />
                  <div className="course-body">
                    <strong>{c.name}</strong>
                    <span className="muted small">
                      {c.level} · {d ? `${d}/${c.lines.length} linjaa` : `${c.lines.length} linjaa`}
                    </span>
                    {d > 0 && <Progress value={d} max={c.lines.length} />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function CourseView({ course, lineId }: { course: Course; lineId?: string }) {
  const prog = courseProgress.use();
  const line = course.lines.find((l) => l.id === lineId);
  if (line) return <LineTrainer key={line.id} course={course} line={line} />;
  return (
    <div className="page">
      <Back to="avaukset">Avaukset</Back>
      <PageHead title={`${course.name}.`} grey={`${course.side === 'w' ? 'Valkeilla' : 'Mustilla'}, ${course.level.toLowerCase()}.`} />
      <Card>
        <p>{course.intro}</p>
        <h3>Keskeiset ideat</h3>
        <ul>
          {course.ideas.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </Card>
      <Card title="Linjat">
        <div className="line-list">
          {course.lines.map((l, i) => {
            const p = prog[lkey(course, l)];
            return (
              <button key={l.id} className="line-row" onClick={() => navigate(`avaukset/${course.id}/${l.id}`)}>
                <span className="line-num">{i + 1}</span>
                <span className="grow">
                  <strong>{l.name}</strong>
                  <span className="muted small block">{parseLine(l.pgn).moves.slice(0, 8).join(' ')}…</span>
                </span>
                <span className="line-status">
                  {p?.perfect ? 'Virheetön' : p?.practiced ? 'Harjoiteltu' : p?.learned ? 'Opeteltu' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

interface Step {
  san: string;
  uci: string;
  from: string;
  to: string;
  fen: string;
}

function LineTrainer({ course, line }: { course: Course; line: CourseLine }) {
  const parsed = useMemo(() => parseLine(line.pgn), [line]);
  const steps = useMemo<Step[]>(() => {
    const c = new Chess();
    return parsed.moves.map((san) => {
      const m = c.move(san);
      return { san: m.san, uci: m.from + m.to + (m.promotion ?? ''), from: m.from, to: m.to, fen: c.fen() };
    });
  }, [parsed]);
  const side = line.side ?? course.side;
  const [mode, setMode] = useState<'learn' | 'practice'>('learn');
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [tries, setTries] = useState(0); // wrong tries on current move
  const [flash, setFlash] = useState<{ fen: string; from: string; to: string } | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const counted = useRef(false); // practice completion recorded once per run
  const done = i >= steps.length;
  const fen = flash?.fen ?? (i > 0 ? steps[i - 1].fen : START);
  const moverOf = (k: number) => (k % 2 === 0 ? 'w' : 'b');
  const myTurn = !done && moverOf(i) === side;

  const restart = (m: 'learn' | 'practice') => {
    setMode(m);
    setI(0);
    setWrong(0);
    setTries(0);
    setMsg(null);
    setFlash(null);
    counted.current = false;
  };

  // learn mode: mark learned at the end
  useEffect(() => {
    if (mode !== 'learn' || !done) return;
    courseProgress.set((p) => ({ ...p, [lkey(course, line)]: { ...p[lkey(course, line)], learned: true } }));
    logActivity('line', course.id);
  }, [mode, done, course, line]);

  // practice mode: opponent replies automatically; record completion
  useEffect(() => {
    if (mode !== 'practice') return;
    if (done) {
      if (counted.current) return;
      counted.current = true;
      courseProgress.set((p) => {
        const cur = p[lkey(course, line)] ?? {};
        return { ...p, [lkey(course, line)]: { ...cur, learned: true, practiced: (cur.practiced ?? 0) + 1, perfect: (cur.perfect ?? 0) + (wrong === 0 ? 1 : 0) } };
      });
      logActivity('line', course.id);
      playMoveSound('success');
      return;
    }
    if (!myTurn && !flash) {
      const t = setTimeout(() => {
        playMoveSound('move');
        setI((k) => k + 1);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [mode, done, myTurn, flash, course, line, wrong]);

  useArrowKeys(
    () => mode === 'learn' && setI(Math.max(0, i - 1)),
    () => mode === 'learn' && setI(Math.min(steps.length, i + 1)),
    () => mode === 'learn' && setI(0),
    () => mode === 'learn' && setI(steps.length),
  );

  const onMove = (m: BoardMove) => {
    const exp = steps[i];
    if (!exp) return;
    if (m.uci === exp.uci) {
      setI(i + 1);
      setTries(0);
      setMsg(parsed.comments[i] ? null : { kind: 'ok', text: `Oikein: ${exp.san}` });
      return;
    }
    // learn mode: playing the shown move is fine, anything else is just ignored
    if (mode === 'learn') {
      setMsg({ kind: 'info', text: `Tässä linjassa pelataan ${exp.san}. Käytä nuolia tai paina "Seuraava".` });
      return;
    }
    setWrong((w) => w + 1);
    setTries((t) => t + 1);
    playMoveSound('error');
    setFlash({ fen: m.fenAfter, from: m.from, to: m.to });
    setTimeout(() => setFlash(null), 600);
    setMsg({ kind: 'err', text: tries >= 1 ? `Ei aivan. Oikea siirto on ${exp.san} – nuoli näyttää sen.` : `${m.san} ei ole tämän linjan siirto. Yritä uudelleen!` });
  };

  const comment = i > 0 ? parsed.comments[i - 1] : undefined;
  const last = flash ? [flash.from, flash.to] as [string, string] : i > 0 ? ([steps[i - 1].from, steps[i - 1].to] as [string, string]) : null;
  const showHint = mode === 'learn' ? !done : myTurn && tries >= 2;
  const idx = course.lines.findIndex((l) => l.id === line.id);
  const nextLine = course.lines[idx + 1];

  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive={mode === 'learn' ? (done ? false : moverOf(i)) : myTurn && !flash ? side : false}
          onMove={onMove}
          lastMove={last}
          arrows={showHint && steps[i] ? uciArrow(steps[i].uci, 'rgba(233, 80, 31, 0.85)') : []}
          highlights={flash ? { [flash.to]: { backgroundColor: 'rgba(214,58,46,0.6)' } } : undefined}
        />
        {mode === 'learn' && (
          <NavButtons onFirst={() => setI(0)} onPrev={() => setI(Math.max(0, i - 1))} onNext={() => setI(Math.min(steps.length, i + 1))} onLast={() => setI(steps.length)} />
        )}
      </div>
      <div className="side-col">
        <Back to={`avaukset/${course.id}`}>{course.name}</Back>
        <Card title={line.name}>
          <div className="seg seg-row">
            <button className={mode === 'learn' ? 'on' : ''} onClick={() => restart('learn')}>Opettele</button>
            <button className={mode === 'practice' ? 'on' : ''} onClick={() => restart('practice')}>Harjoittele</button>
          </div>
          <Progress value={i} max={steps.length} label={`${i}/${steps.length}`} />
          {mode === 'learn' ? (
            <>
              {i === 0 ? (
                <p>Tee nuolen näyttämä siirto laudalla tai selaa laudan alla olevilla napeilla.</p>
              ) : (
                <p className="opening-move">
                  <strong>
                    {Math.ceil(i / 2)}
                    {moverOf(i - 1) === 'w' ? '. ' : '... '}
                    {steps[i - 1].san}
                  </strong>
                  {comment ? ` – ${comment}` : ''}
                </p>
              )}
              {done && (
                <div className="row wrap">
                  <span className="ok-text">Linja käyty läpi!</span>
                  <button className="btn primary" onClick={() => restart('practice')}>Harjoittele nyt</button>
                </div>
              )}
            </>
          ) : (
            <>
              {!done && <p>{myTurn ? `Sinun siirtosi (${side === 'w' ? 'valkea' : 'musta'}).` : 'Vastustaja siirtää…'}</p>}
              {comment && !flash && <p className="muted">{steps[i - 1].san}: {comment}</p>}
              {done && (
                <div className="col">
                  <p className="ok-text">{wrong === 0 ? 'Täydellinen suoritus!' : `Linja valmis – ${wrong} virhettä.`}</p>
                  <div className="row wrap">
                    <button className="btn" onClick={() => restart('practice')}>Uudelleen</button>
                    {nextLine && (
                      <button className="btn primary" onClick={() => navigate(`avaukset/${course.id}/${nextLine.id}`)}>Seuraava linja</button>
                    )}
                  </div>
                </div>
              )}
              {myTurn && tries < 2 && (
                <button className="btn small ghost" onClick={() => setTries(2)}>Näytä vihje</button>
              )}
            </>
          )}
          {msg && <p className={msg.kind === 'err' ? 'error-text' : msg.kind === 'ok' ? 'ok-text' : 'muted'}>{msg.text}</p>}
        </Card>
        <Card title="Siirrot">
          <p className="line-moves">
            {steps.map((s, k) => (
              <span key={k} className={k < i ? 'played' : 'future'}>
                {k % 2 === 0 ? `${k / 2 + 1}. ` : ''}
                {mode === 'practice' && k >= i ? '…' : s.san}{' '}
              </span>
            ))}
          </p>
          <button className="btn small" onClick={() => navigate(`lauta?fen=${encodeURIComponent(fen)}`)}>Analysoi asemaa moottorilla</button>
        </Card>
      </div>
    </div>
  );
}
