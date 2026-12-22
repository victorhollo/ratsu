// "Yllätys": the opponent leaves the learned line and you find good moves by yourself, eight in a row.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { sideOf, type Course, type CourseLine } from '../data/openingCourses';
import { logActivity } from '../lib/activity';
import type { Cls, PositionEval } from '../lib/analysis';
import { isLearned, stepsOf, type Mode } from '../lib/courses';
import { explainText, lesson } from '../lib/explain';
import { chooseMove } from '../lib/humanBot';
import { cancelLive, evalOnce } from '../lib/live';
import { navigate } from '../lib/router';
import { playMoveSound, playSan } from '../lib/sound';
import { LENGTH, bookMoves, fenAt, judge, pickDeviation, spots, terminalEval, toEval, verdict } from '../lib/surprise';
import { T } from '../lib/i18n';
import { Board, uciArrow, type BoardMove } from './Board';
import { BoardWave } from './BoardWave';
import { Icon } from './Icon';
import { Card, Go } from './ui';

const ORANGE = 'rgba(233, 80, 31, 0.85)';
const DEPTH = 14;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Shown {
  fen: string;
  from?: string;
  to?: string;
}
interface Done {
  san: string;
  /** what the engine would have played, when the first try was not good */
  better?: string;
  first: 'good' | 'soft' | 'bad';
  /** your win % after the move */
  wp: number;
}
type Phase = 'lead' | 'ask' | 'check' | 'reply' | 'end' | 'error';

const play = (fen: string, uci: string): BoardMove => {
  const c = new Chess(fen);
  const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return { from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci, fenAfter: c.fen() };
};
async function evaluate(fen: string, multipv = 2): Promise<PositionEval | null> {
  const t = terminalEval(fen);
  if (t) return t;
  const r = await evalOnce(fen, DEPTH, multipv);
  return r && toEval(r);
}

export function SurpriseTrainer({ course, from, onMode }: { course: Course; from?: CourseLine; onMode: (m: Mode | 'surprise') => void }) {
  const [side, setSide] = useState(() => sideOf(course, from ?? course.lines[0]));
  const [name, setName] = useState('');
  const [phase, setPhase] = useState<Phase>('lead');
  const [shown, setShown] = useState<Shown>({ fen: fenAt(course.lines[0], 0) });
  const [head, setHead] = useState<ReactNode>('');
  const [body, setBody] = useState<ReactNode>('');
  const [tone, setTone] = useState('');
  const [done, setDone] = useState<Done[]>([]);
  const [badge, setBadge] = useState<{ square: string; cls: Cls } | null>(null);
  const [help, setHelp] = useState(0);
  const [best, setBest] = useState<string | null>(null);
  const [wave, setWave] = useState<{ n: number; from: string; tone: 'good' | 'accent' } | null>(null);
  const [startWp, setStartWp] = useState(50);
  const game = useRef(0);
  const firstRun = useRef(from);
  const pos = useRef({ fen: '', ply: 0, first: null as Done['first'] | null, better: undefined as string | undefined, tries: 0, before: null as Promise<PositionEval | null> | null });

  const say = (h: ReactNode, b: ReactNode, t = '') => {
    setHead(h);
    setBody(b);
    setTone(t);
  };
  const ripple = (sq: string, t: 'good' | 'accent') => setWave((w) => ({ n: (w?.n ?? 0) + 1, from: sq, tone: t }));

  /** Your turn: the engine looks at the position while you think. */
  const ask = useCallback((id: number, fen: string, ply: number) => {
    const before = evaluate(fen, 3);
    pos.current = { fen, ply, first: null, better: undefined, tries: 0, before };
    setHelp(0);
    setBest(null);
    setPhase('ask');
    void before.then((e) => {
      if (game.current !== id) return;
      if (!e) return setPhase('error');
      setBest(e.lines[0]?.pv[0] ?? null);
    });
  }, []);

  const begin = useCallback(async (after?: CourseLine) => {
    const id = ++game.current;
    const live = () => game.current === id;
    setPhase('lead');
    setDone([]);
    setBadge(null);
    setHelp(0);
    setWave(null);
    say(after ? T('Jatketaan linjan lopusta') : T('Alku on tuttu'), after ? T('Nyt mennään pidemmälle kuin kurssi.') : T('Pysy tarkkana: vastustaja poikkeaa kohta.'));

    // where the course ends today
    const known = course.lines.filter((l) => isLearned(course, l));
    const all = spots(course, known.length ? known : course.lines).sort(() => Math.random() - 0.5);
    let spot = after ? { line: after, ply: stepsOf(after).length } : all[0];
    if (!spot) spot = { line: course.lines[0], ply: stepsOf(course.lines[0]).length };
    let dev: ReturnType<typeof pickDeviation> = null;
    if (!after)
      for (const s of all.slice(0, 4)) {
        const fen = fenAt(s.line, s.ply);
        const r = await evalOnce(fen, 11, 10);
        if (!live()) return;
        dev = r && pickDeviation(fen, r.lines, new Set(bookMoves(course, fen).keys()));
        if (dev) {
          spot = s;
          break;
        }
      }
    const { line, ply } = spot;
    const mine = sideOf(course, line);
    const steps = stepsOf(line);
    setSide(mine);
    setName(line.name);
    setShown({ fen: fenAt(line, 0) });
    await sleep(350);
    // when coming from the line itself, its moves were just played
    for (let i = after ? Math.max(0, ply - 1) : 0; i < ply; i++) {
      if (!live()) return;
      setShown({ fen: steps[i].fen, from: steps[i].from, to: steps[i].to });
      playSan(steps[i].san);
      await sleep(190);
    }
    await sleep(350);
    if (!live()) return;

    const fen = fenAt(line, ply);
    if (new Chess(fen).isGameOver()) return void setPhase('error');
    if ((ply % 2 ? 'b' : 'w') === mine) {
      say(T('Linja päättyi, peli jatkuu'), T`Etsi itse ${LENGTH} hyvää siirtoa.`);
      return ask(id, fen, ply);
    }
    if (!dev) {
      const r = await evalOnce(fen, 11, 5);
      if (!live()) return;
      const u = r && chooseMove(fen, r.lines, { elo: 1700 }, ply);
      if (!u) return void setPhase('error');
      dev = { uci: u, loss: 0 };
    }
    const m = play(fen, dev.uci);
    const book = [...bookMoves(course, fen).values()][0];
    setShown({ fen: m.fenAfter, from: m.from, to: m.to });
    playSan(m.san);
    ripple(m.to, 'accent');
    const ask1 = dev.loss >= 8 ? T('Siirrossa on virhe. Löydätkö, miten sitä käytetään hyväksi?') : T('Mitä pelaat nyt?');
    say(book ? T`Yllätys! Vastustaja pelasi ${m.san}` : T`Linja päättyi, vastustaja pelasi ${m.san}`, book ? T`Kurssilla pelattiin ${book}. ${ask1}` : ask1);
    ask(id, m.fenAfter, ply + 1);
  }, [course, ask]);

  useEffect(() => {
    void begin(firstRun.current);
    return () => {
      game.current++;
      cancelLive();
    };
  }, [begin]);

  const onMove = async (m: BoardMove) => {
    const id = game.current;
    const live = () => game.current === id;
    const at = pos.current;
    setPhase('check');
    setBadge(null);
    setShown({ fen: m.fenAfter, from: m.from, to: m.to });
    const before = await at.before;
    if (!live()) return;
    const after = before && (await evaluate(m.fenAfter));
    if (!live()) return;
    if (!before || !after) return void setPhase('error');
    const x = judge(before, after, m.uci, at.ply);
    const v = verdict(x.p.cls);
    if (!at.first) {
      at.first = help && v === 'good' ? 'soft' : v;
      if (v !== 'good' && before.lines[0]) at.better = play(at.fen, before.lines[0].pv[0]).san;
    }
    setBadge({ square: m.to, cls: x.p.cls });

    if (v === 'bad') {
      at.tries++;
      playMoveSound('error');
      say(
        T`${m.san} ei toimi tässä`,
        at.tries > 1 && at.better ? T`${lesson(x, side).bad.text} Nuoli näyttää parhaan siirron.` : T`${lesson(x, side).bad.text} Kokeile toista siirtoa.`,
        'bad',
      );
      await sleep(900);
      if (!live()) return;
      setBadge(null);
      setShown({ fen: at.fen });
      if (at.tries > 1) setHelp(2);
      setPhase('ask');
      return;
    }

    const list: Done[] = [...done, { san: m.san, better: at.better, first: at.first, wp: x.p.wpAfter }];
    if (!done.length) setStartWp(x.p.wpBefore);
    setDone(list);
    const text = explainText(x, side);
    const title = v === 'soft' ? T`${m.san} käy, mutta parempaakin oli` : x.p.cls === 'best' ? T`${m.san} on paras siirto!` : T`${m.san} on hyvä siirto`;
    say(title, text, v === 'soft' ? '' : 'good');
    if (list.length >= LENGTH || after.terminal) {
      playMoveSound('success');
      logActivity('line', course.id);
      ripple(m.to, 'good');
      setPhase('end');
      return;
    }

    setPhase('reply');
    const wait = sleep(700);
    const r = await evalOnce(m.fenAfter, 10, 5);
    await wait;
    if (!live()) return;
    const u = r && chooseMove(m.fenAfter, r.lines, { elo: 1700 }, at.ply + 1);
    if (!u) return void setPhase('error');
    const o = play(m.fenAfter, u);
    setBadge(null);
    setShown({ fen: o.fenAfter, from: o.from, to: o.to });
    playSan(o.san);
    setBody(
      <>
        <span className="muted">{text} </span>
        {T`Vastustaja pelasi ${o.san}.`}
      </>,
    );
    if (new Chess(o.fenAfter).isGameOver()) return void setPhase('end');
    ask(id, o.fenAfter, at.ply + 2);
  };

  const clean = done.filter((d) => d.first === 'good').length;
  const ended = phase === 'end';
  const asking = phase === 'ask';
  const slips = done.map((d, i) => ({ ...d, n: i + 1 })).filter((d) => d.first !== 'good' && d.better && d.better !== d.san);
  const arrow = asking && help > 1 && best;
  const again = () => void begin();

  return (
    <div className="trainer">
      <header className="tr-head">
        <a href={course.group === 'gambit' ? '#/gambiitit' : '#/avaukset'} className="tr-back" aria-label={T('Takaisin')}>
          <Icon name="back" />
        </a>
        <h1>
          <small>{course.name}</small>
          {name || T('Yllätys')}
        </h1>
        <span className="tr-count">{T`${done.length}/${LENGTH} siirtoa`}</span>
        <div className="tr-segs" aria-hidden>
          {Array.from({ length: LENGTH }, (_, i) => (
            <i key={i} className={done[i] ? (done[i].first === 'good' ? 'ok' : 'slip') : i === done.length && !ended ? 'now' : ''}>
              {done[i] && <b />}
            </i>
          ))}
        </div>
      </header>

      <div className={`tr-bubble ${tone}`} aria-live="polite">
        {phase === 'error' ? (
          <>
            <strong>{T('Moottori ei vastannut')}</strong>
            <p>{T('Aloita uusi yllätys, niin yritetään uudelleen.')}</p>
          </>
        ) : (
          <div key={String(head)} className="tr-say">
            <strong>{head}</strong>
            <p>{body}</p>
          </div>
        )}
      </div>

      <div className="tr-board">
        <Board
          fen={shown.fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive={asking ? side : false}
          onMove={(m) => void onMove(m)}
          lastMove={shown.from && shown.to ? [shown.from, shown.to] : null}
          arrows={arrow ? uciArrow(arrow, ORANGE) : []}
          badge={badge}
          highlights={asking && help === 1 && best ? { [best.slice(0, 2)]: { backgroundColor: 'rgba(233, 80, 31, 0.55)' } } : undefined}
        />
        {wave && <BoardWave key={wave.n} from={wave.from} flip={side === 'b'} tone={wave.tone} />}
      </div>

      <div className="tr-actions">
        {ended || phase === 'error' ? (
          <Go wide onClick={again}>{T('Uusi yllätys')}</Go>
        ) : (
          <>
            <button className="btn grow" onClick={() => setHelp((h) => Math.min(2, h + 1))} disabled={!asking || !best || help > 1}>
              <Icon name="bulb" /> {T('Vihje')}
            </button>
            <button className="btn grow" onClick={again}>{T('Uusi yllätys')}</button>
          </>
        )}
      </div>

      <div className="tr-rest">
        {ended && (
          <section className="card dark sp-end">
            <div className="sp-top">
              <p className="sp-score">
                <strong>{clean}</strong>
                <span>/{done.length}</span>
              </p>
              <p className="sp-label">{clean === done.length ? T('Kaikki oikein ensimmäisellä yrityksellä.') : T('oikein ensimmäisellä yrityksellä')}</p>
            </div>
            <Curve wps={[startWp, ...done.map((d) => d.wp)]} />
            {slips.length > 0 && (
              <ul className="sp-slips">
                {slips.map((d) => (
                  <li key={d.n}>
                    <span>{T`Siirto ${d.n}`}</span>
                    <b>{d.better}</b>
                    <span>{T('olisi ollut paras')}</span>
                  </li>
                ))}
              </ul>
            )}
            <button className="btn" onClick={() => navigate(`pelaa?fen=${encodeURIComponent(shown.fen)}&vari=${side}&kurssi=${course.id}`)}>{T('Pelaa tästä bottia vastaan')}</button>
          </section>
        )}
        <ModeTabs mode="surprise" onMode={onMode} />
        <Card title={T('Avauksen ideat')}>
          <ul className="sp-ideas">
            {course.ideas.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/** Your winning chances through the exercise. */
function Curve({ wps }: { wps: number[] }) {
  const pts = wps.map((w, i) => [(i / Math.max(1, wps.length - 1)) * 292 + 4, 76 - (w / 100) * 72] as const);
  const [x, y] = pts[pts.length - 1];
  return (
    <figure className="sp-curve">
      <svg viewBox="0 0 300 80" role="img" aria-label={T`Voittomahdollisuutesi lopussa ${Math.round(wps[wps.length - 1])} %`}>
        <line x1="4" x2="296" y1="40" y2="40" />
        <polyline pathLength={1} points={pts.map((p) => p.join(',')).join(' ')} />
        <circle cx={x} cy={y} r="4" />
      </svg>
      <figcaption>
        <span>{T('Voittomahdollisuutesi')}</span>
        <b>{Math.round(wps[wps.length - 1])} %</b>
      </figcaption>
    </figure>
  );
}

export function ModeTabs({ mode, onMode }: { mode: Mode | 'surprise'; onMode: (m: Mode | 'surprise') => void }) {
  const tabs = [['learn', T('Opettele')], ['review', T('Ulkoa')], ['streak', T('Putki')], ['surprise', T('Yllätys')]] as const;
  return (
    <div className="seg full tr-modes" role="group" aria-label={T('Harjoitustapa')}>
      {tabs.map(([m, label]) => (
        <button key={m} className={mode === m ? 'on' : ''} aria-pressed={mode === m} onClick={() => m !== mode && onMode(m)}>{label}</button>
      ))}
    </div>
  );
}
