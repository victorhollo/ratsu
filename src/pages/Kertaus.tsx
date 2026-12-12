import { reviewDays } from '../lib/activity';
import { reviewStreak } from '../lib/motivation';
// "Kertaus": one review queue for own mistakes, learned opening lines and missed puzzles.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ARROW_RGBA, explainText } from '../lib/explain';
import { Board, MiniBoard, uciArrow, type BoardMove } from '../components/Board';
import { endgameById, type Endgame } from '../data/endgames';
import { endgameProgress } from './Endgames';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Back, Card, ClsIcon, Go, PageHead, Spinner } from '../components/ui';
import { winPct } from '../lib/analysis';
import type { MistakeDrill } from '../lib/coach';
import { evalOnce } from '../lib/live';
import { navigate } from '../lib/router';
import { moveNotes, shortDate } from '../lib/storage';
import { useProfile } from '../lib/useProfile';
import { loadPuzzles, pickPuzzle, puzzleStats, themeFi, ALL_THEMES, type Puzzle } from '../lib/puzzles';
import { playMoveSound, playSan } from '../lib/sound';
import { logActivity } from '../lib/activity';
import { DAY, grade, gradeOf, removeCards, srsStore, typeOfKey } from '../lib/srs';
import { useReviewQueue } from '../lib/review';
import { courseById, sideOf, type Course, type CourseLine } from '../data/openingCourses';
import { stepsOf } from '../lib/courses';
import { repCard } from '../lib/repertoire';
import { ruleById } from '../data/principles';
import { T } from '../lib/i18n';

const PIECE_FI: Record<string, string> = { k: T('Kuningas'), q: T('Kuningatar'), r: T('Torni'), b: T('Lähetti'), n: T('Ratsu'), p: T('Sotilas') };
const PIECE_GEN: Record<string, string> = { q: T('kuningattaren'), r: T('tornin'), b: T('lähetin'), n: T('ratsun'), p: T('sotilaan') };

/** "Ratsu g4 → f2" (+ "syö sotilaan" etc.) for a UCI move in `fen`. */
function moveWords(fen: string, uci: string): string {
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
    if (m.isKingsideCastle()) return T('Lyhyt linnoitus');
    if (m.isQueensideCastle()) return T('Pitkä linnoitus');
    let t = `${PIECE_FI[m.piece]} ${m.from} → ${m.to}`;
    if (m.captured) t += T`, syö ${PIECE_GEN[m.captured]}`;
    if (m.promotion) t += `, korotus: ${PIECE_FI[m.promotion].toLowerCase()}`;
    return t;
  } catch {
    return uci;
  }
}

/** Engine eval that gives up after `ms` instead of hanging the drill. */
function evalOrNull(fen: string, ms = 12000) {
  return Promise.race([evalOnce(fen, 14), new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/** Why the played move was a mistake and why the best move is better, with the win chances side by side. */
function DrillWhy({ d }: { d: MistakeDrill }) {
  const { p } = d.move;
  const text = useMemo(() => explainText(d.move, d.color), [d]);
  return (
    <div className="best-why drill-why">
      <div className="bw-cmp">
        <span className="bw good">
          <b>{d.bestSan}</b>
          <small>{Math.round(p.wpBefore)} %</small>
        </span>
        <span className="bw-vs">{T('vs')}</span>
        <span className="bw bad">
          <b>{d.played}</b>
          <small>{Math.round(p.wpAfter)} %</small>
        </span>
        <span className="bw-note">{T('voitto­mahdollisuus')}</span>
      </div>
      <p className="small">{text}</p>
      {p.rule && ruleById(p.rule.id) && (
        <p className="small">
          {T('Rikottu sääntö:')} <b>{ruleById(p.rule.id)!.rule}</b> {p.rule.text}
        </p>
      )}
    </div>
  );
}


/** The session in progress: a look at the game (or any other page) comes back to the same card. */
interface Session {
  keys: string[];
  i: number;
  ok: number;
  res: DrillRes;
  t: number;
}
let session: Session | null = null;
type DrillRes = null | { ok: boolean; text: string; move?: BoardMove };

const TYPE_FI = { mistake: T('Oma virhe'), line: T('Avausrivi'), puzzle: T('Tehtävä'), rep: T('Repertuaari'), endgame: T('Loppupeli') } as const;

/** Puzzle theme that trains each rule, for "Harjoittele tätä". */
const RULE_THEME: Record<string, string> = {
  suojaton: 'hangingPiece', uhka: 'hangingPiece', vaihto: 'hangingPiece', ahneus: 'hangingPiece', vastaus: 'defensiveMove', rankaise: 'hangingPiece',
  puolustaja: 'capturingDefender', linja: 'discoveredAttack', haarukka: 'fork', linjassa: 'skewer', pakottavat: 'mateIn2',
  takarivi: 'backRankMate', kuningas: 'kingsideAttack', edusta: 'kingsideAttack',
};

/** One game's lesson: its two costliest mistakes, topped up to 3 with puzzles of the same theme. */
function gameQueue(drills: MistakeDrill[], puzzles: Puzzle[], id: string): string[] {
  const own = drills.filter((d) => d.gameId === id).sort((a, b) => b.move.p.loss - a.move.p.loss).slice(0, 2);
  const keys = own.map((d) => 'm:' + d.key);
  const theme = RULE_THEME[own[0]?.move.p.rule?.id ?? ''] ?? 'hangingPiece';
  const seen = new Set<string>();
  while (keys.length < 3) {
    const p = pickPuzzle(puzzles, puzzleStats.get().rating, theme, seen) ?? pickPuzzle(puzzles, puzzleStats.get().rating, undefined, seen);
    if (!p) break;
    seen.add(p.id);
    keys.push('p:' + p.id);
  }
  return keys;
}

export function Kertaus({ rule, game }: { rule?: string; game?: string }) {
  const data = useProfile();
  const queue = useReviewQueue(data);
  const [puzzles, setPuzzles] = useState<Puzzle[] | null>(null);
  useEffect(() => {
    loadPuzzles().then(setPuzzles);
  }, []);
  if (!data || !queue || !puzzles) return <Spinner board text={T('Ladataan kertausta…')} />;
  if (game) return <Run drills={data.drills} queue={gameQueue(data.drills, puzzles, game)} puzzles={puzzles} game={game} />;
  if (rule) {
    const keys = data.drills.filter((d) => d.move.p.rule?.id === rule).map((d) => 'm:' + d.key);
    return <Run drills={data.drills} queue={keys} puzzles={puzzles} rule={rule} />;
  }
  return <Run drills={data.drills} queue={queue} puzzles={puzzles} />;
}

function Run({ drills, queue, puzzles, rule, game }: { drills: MistakeDrill[]; queue: string[]; puzzles: Puzzle[]; rule?: string; game?: string }) {
  const fresh = !!(rule || game);
  // a rule's own practice is a fresh queue and leaves the normal session alone
  const [s, setS] = useState<Session>(() => (!fresh && session && Date.now() - session.t < 2 * 36e5 ? session : { keys: queue, i: 0, ok: 0, res: null, t: Date.now() }));
  useEffect(() => {
    if (!fresh) session = s.i < s.keys.length ? { ...s, t: Date.now() } : null;
  }, [s, fresh]);
  const key = s.keys[s.i];
  const drill = useMemo(() => drills.find((d) => 'm:' + d.key === key), [drills, key]);
  const puzzle = useMemo(() => (key?.[0] === 'p' ? puzzles.find((p) => 'p:' + p.id === key) : undefined), [puzzles, key]);
  const line = useMemo(() => {
    if (key?.[0] !== 'l') return undefined;
    const [, cid, lid] = key.split(':');
    const c = courseById(cid);
    const l = c?.lines.find((x) => x.id === lid);
    return c && l ? { c, l } : undefined;
  }, [key]);
  const rc = useMemo(() => (key?.[0] === 'r' ? repCard(key) : undefined), [key]);
  const eg = key?.[0] === 'e' ? endgameById(key.slice(2)) : undefined;
  const gone = !!key && !drill && !puzzle && !line && !rc && !eg;
  // a card whose game, line or puzzle no longer exists leaves the queue
  useEffect(() => {
    if (!gone) return;
    removeCards([key]);
    setS((x) => ({ ...x, i: x.i + 1, res: null }));
  }, [gone, key]);

  if (!key) return <Done s={s} rule={rule} game={game} />;
  if (gone) return null;
  const answered = (ok: boolean) => {
    logActivity('card', key);
    setS((x) => ({ ...x, ok: x.ok + (ok ? 1 : 0) }));
  };
  // also written straight to `session`: "Avaa kurssilla" leaves the page in the same click
  const next = () => {
    const n = { ...s, i: s.i + 1, res: null, t: Date.now() };
    if (!fresh) session = n.i < n.keys.length ? n : null;
    setS(n);
  };
  const head = (
    <>
      {game ? <Back to={`peli/${game}`}>{T('Peli')}</Back> : rule ? <Back to={`saannot/${rule}`}>{ruleById(rule)?.rule ?? T('Säännöt')}</Back> : <Back to="">{T('Etusivu')}</Back>}
      <p className="muted small">
        {game ? T('Pelin opetus') : rule ? T('Omat virheet') : T('Kertaus')} · {s.i + 1}/{s.keys.length} · {rule ? ruleById(rule)?.rule : TYPE_FI[typeOfKey(key)]}
      </p>
    </>
  );
  if (drill)
    return <MistakeCard key={key} d={drill} head={head} res={s.res} setRes={(res) => setS((x) => ({ ...x, res }))} onAnswer={answered} onNext={next} />;
  if (eg) return <EndgameCard key={key} k={key} e={eg} head={head} onAnswer={answered} onNext={next} />;
  if (rc) return <RepCard key={key} k={key} r={rc} head={head} onAnswer={answered} onNext={next} />;
  if (puzzle) return <PuzzleCard key={key} p={puzzle} head={head} onAnswer={answered} onNext={next} />;
  return <LineCard key={key} c={line!.c} l={line!.l} head={head} onAnswer={answered} onNext={next} />;
}

function Done({ s, rule, game }: { s: Session; rule?: string; game?: string }) {
  const all = srsStore.use();
  const tomorrow = Object.values(all).filter((c) => c.due <= Date.now() + DAY).length;
  const streak = reviewStreak(reviewDays.use());
  return (
    <div className="page">
      <Back to="">{T('Etusivu')}</Back>
      <PageHead
        title={T('Kertaus.')}
        grey={s.keys.length ? T`${s.ok}/${s.keys.length} oikein.` : T('Ei kerrattavaa juuri nyt.')}
        art="fall"
      />
      <Card>
        <p>
          {s.keys.length ? T('Väärin menneet tulevat pian uudelleen. ') : ''}
          {tomorrow ? T`Huomenna kerrattavana noin ${tomorrow} ${tomorrow === 1 ? T('kortti') : T('korttia')}.` : T('Uusia kortteja tulee, kun analysoit pelejä, opit avausrivejä tai ratkaiset tehtäviä.')}
        </p>
        {streak > 0 && <p className="small">{T('Kertausputki:')} {streak} {streak === 1 ? T('päivä') : T('päivää')}.</p>}
        {game ? <Go onClick={() => navigate(`peli/${game}`)}>{T('Takaisin peliin')}</Go> : rule ? <Go onClick={() => navigate(`saannot/${rule}`)}>{T('Takaisin sääntöön')}</Go> : !s.keys.length && !tomorrow ? <Go onClick={() => navigate('taktiikka/tehtavat')}>{T('Ratkaise tehtäviä')}</Go> : <Go onClick={() => navigate('')}>{T('Etusivulle')}</Go>}
      </Card>
    </div>
  );
}

interface CardProps {
  head: React.ReactNode;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
}

// ---------------------------------------------------------------- endgame: played out on the play page, graded there

function EndgameCard({ k, e, head, onAnswer, onNext }: CardProps & { k: string; e: Endgame }) {
  const card = srsStore.use()[k];
  const prog = endgameProgress.use()[e.id];
  const done = !!card && card.due > Date.now();
  const counted = useRef(false);
  useEffect(() => {
    if (done && !counted.current) {
      counted.current = true;
      onAnswer(!!prog?.last);
    }
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="page">
      {head}
      <Card title={e.name}>
        <div className="eg-card">
          <MiniBoard fen={e.fen} orientation={e.side === 'b' ? 'black' : 'white'} />
          <p className="small">
            <b>{e.goal === 'win' ? T('Voita') : T('Pidä tasapeli')}.</b> {e.tip}
          </p>
        </div>
        {done ? (
          <>
            <p>{prog?.last ? T('Onnistui.') : T('Ei vielä. Tulee pian uudelleen.')}</p>
            <Go onClick={onNext}>{T('Seuraava')}</Go>
          </>
        ) : (
          <Go onClick={() => navigate(`pelaa?loppupeli=${e.id}&kertaus=1`)}>{T('Pelaa loppuun')}</Go>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- own mistake

function MistakeCard({ d, head, res, setRes, onAnswer, onNext }: CardProps & { d: MistakeDrill; res: DrillRes; setRes: (r: DrillRes) => void }) {
  const [checking, setChecking] = useState(false);
  const graded = useRef(!!res);
  const shown = useRef(Date.now());

  async function onMove(m: BoardMove) {
    if (res || checking) return;
    let ok = d.best.includes(m.uci) || m.san.endsWith('#');
    let text = '';
    if (ok) text = m.uci === d.best[0] || m.san === d.bestSan ? T`Oikein! ${d.bestSan} on paras siirto.` : T`Hyvä siirto! ${m.san} on yhtä vahva kuin moottorin ${d.bestSan}.`;
    else if (m.uci === d.playedUci) text = T`${m.san} on sama siirto, jonka pelasit pelissä – ja se oli virhe. Paras oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).`;
    else {
      setChecking(true);
      setRes({ ok: false, text: T('Tarkistetaan…'), move: m });
      // sequential: the live engine is latest-wins, parallel requests would starve each other
      const before = await evalOrNull(d.fen);
      const after = before ? await evalOrNull(m.fenAfter) : null;
      setChecking(false);
      const sb = before?.lines[0]?.score;
      const sa = after?.lines[0]?.score;
      if (sb && sa) ok = winPct(sb, d.color) - winPct(sa, d.color) <= 4;
      text = ok ? T`Hyvä siirto! Myös ${m.san} pitää aseman. Moottorin ykkönen oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).` : T`${m.san} ei ole paras. Oikea siirto oli ${d.bestSan} (${moveWords(d.fen, d.best[0])}).`;
    }
    playMoveSound(ok ? 'success' : 'error');
    if (!graded.current) {
      graded.current = true;
      grade('m:' + d.key, gradeOf(ok, false, Date.now() - shown.current));
      logActivity('drill', d.key);
      onAnswer(ok);
    }
    setRes({ ok, text, move: m });
  }

  const note = moveNotes.use()[`${d.gameId}:${d.ply}`];
  const fen = res?.move ? res.move.fenAfter : d.fen;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={fen}
          orientation={d.color === 'w' ? 'white' : 'black'}
          interactive={res ? false : d.color}
          onMove={onMove}
          lastMove={res?.move ? [res.move.from, res.move.to] : null}
          arrows={res ? (checking ? [] : uciArrow(d.best[0], ARROW_RGBA.green)) : uciArrow(d.playedUci, ARROW_RGBA.red)}
        />
      </div>
      <div className="side-col">
        {head}
        <Card title={T('Löydä parempi siirto')}>
          <p className="muted small">{[d.opponent, shortDate(d.date)].filter(Boolean).join(' · ')}</p>
          <p>
            {T('Pelasit tässä')} <strong>{d.played}</strong> <ClsIcon cls={d.cls} size={16} />
            <br />
            <span className="muted small">{moveWords(d.fen, d.playedUci)}{res ? '' : T(' · punainen nuoli laudalla')}</span>
          </p>
          {!res && <p>{T('Löydä parempi siirto')} {d.color === 'w' ? T('valkeilla') : T('mustilla')}.</p>}
          {res && (
            <>
              <p className={res.ok ? 'ok-text' : checking ? 'muted' : 'error-text'}>{res.text}</p>
              {!checking && (
                <>
                  <DrillWhy d={d} />
                  {note && <p className="small">{T('Muistiinpanosi:')} <i>{note}</i></p>}
                  {d.bestLine && <p className="small muted">{T`Paras jatko: ${d.bestLine}`}</p>}
                  <div className="row wrap">
                    {!res.ok && <button className="btn" onClick={() => setRes(null)}>{T('Yritä uudelleen')}</button>}
                    <button className="btn primary" onClick={onNext}>{T('Seuraava')}</button>
                    <button className="btn ghost small" onClick={() => navigate(`peli/${d.gameId}?siirto=${d.ply}&paluu=kertaus`)}>{T('Avaa pelissä')}</button>
                  </div>
                </>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- missed puzzle

function PuzzleCard({ p, head, onAnswer, onNext }: CardProps & { p: Puzzle }) {
  const shown = useRef(Date.now());
  const [done, setDone] = useState<boolean | null>(null);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <PuzzleSolver
          puzzle={p}
          showRating={false}
          onResult={(ok) => {
            grade('p:' + p.id, gradeOf(ok, false, Date.now() - shown.current - 600));
            setDone(ok);
            onAnswer(ok);
          }}
          footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={onNext}>{T('Seuraava')}</button>}
        />
      </div>
      <div className="side-col">
        {head}
        <Card title={T('Tehtävä, joka meni aiemmin väärin')}>
          <p className="small">{done === null ? T('Ratkaise tehtävä.') : done ? T('Oikein! Tehtävä tulee uudelleen myöhemmin, harvemmin.') : T('Tämä tulee pian uudelleen.')}</p>
          {done !== null && <p className="muted small">{T('Teemat:')} {p.themes.filter((t) => ALL_THEMES.includes(t)).map(themeFi).join(', ') || '–'}</p>}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- opening line from memory

function LineCard({ c, l, head, onAnswer, onNext }: CardProps & { c: Course; l: CourseLine }) {
  const steps = stepsOf(l);
  const side = sideOf(c, l);
  const [ply, setPly] = useState(0);
  const [misses, setMisses] = useState(0);
  const [hint, setHint] = useState(false);
  const [flash, setFlash] = useState<BoardMove | null>(null);
  const [over, setOver] = useState<boolean | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f: () => void, ms: number) => timers.current.push(window.setTimeout(f, ms));
  const mover = (i: number) => (i % 2 ? 'b' : 'w');

  const finish = (m: number) => {
    const ok = m <= 1;
    grade('l:' + c.id + ':' + l.id, m === 0 ? 'good' : m === 1 ? 'hard' : 'again');
    logActivity('line', c.id);
    playMoveSound(ok ? 'success' : 'error');
    setOver(ok);
    onAnswer(ok);
  };
  // the opponent's moves play themselves
  useEffect(() => {
    if (over !== null) return;
    if (ply >= steps.length) {
      finish(misses);
      return;
    }
    if (mover(ply) !== side)
      later(() => {
        playSan(steps[ply].san);
        setPly(ply + 1);
      }, ply === 0 ? 500 : 350);
  }, [ply]);

  const onMove = (m: BoardMove) => {
    const exp = steps[ply];
    if (m.uci === exp.uci || m.san === exp.san) {
      playSan(m.san);
      setHint(false);
      setPly(ply + 1);
      return;
    }
    playMoveSound('error');
    setMisses(misses + 1);
    setHint(true);
    setFlash(m);
    later(() => setFlash(null), 550);
  };

  const prev = ply > 0 ? steps[ply - 1] : null;
  const myTurn = over === null && ply < steps.length && mover(ply) === side && !flash;
  const fen = flash?.fenAfter ?? (prev ? prev.fen : new Chess().fen());
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={fen}
          orientation={side === 'w' ? 'white' : 'black'}
          interactive={myTurn ? side : false}
          onMove={onMove}
          lastMove={flash ? [flash.from, flash.to] : prev ? [prev.from, prev.to] : null}
          highlights={flash ? { [flash.to]: { backgroundColor: 'rgba(214,58,46,0.6)' } } : undefined}
          arrows={hint && myTurn ? uciArrow(steps[ply].uci, ARROW_RGBA.green) : []}
        />
      </div>
      <div className="side-col">
        {head}
        <Card title={c.name}>
          <p className="muted small">{l.name}</p>
          {over === null ? (
            <p>{myTurn ? T`Pelaa rivi muistista ${side === 'w' ? T('valkeilla') : T('mustilla')}.` : flash ? <span className="error-text">{T('Ei tämä – nuoli näyttää oikean.')}</span> : <span className="muted">{T('Vastustaja siirtää…')}</span>}</p>
          ) : (
            <>
              <p className={over ? 'ok-text' : 'error-text'}>
                {misses === 0 ? T('Rivi muistissa!') : over ? T('Melkein: yksi virhe.') : T`${misses} virhettä. Rivi tulee pian uudelleen.`}
              </p>
              <div className="row wrap">
                <button className="btn primary" onClick={onNext}>{T('Seuraava')}</button>
                <button className="btn ghost small" onClick={() => { onNext(); navigate(`avaukset/${c.id}/${l.id}`); }}>{T('Avaa kurssilla')}</button>
              </div>
            </>
          )}
          {over === null && <p className="muted small">{T`Siirto ${Math.min(ply + 1, steps.length)}/${steps.length}`}</p>}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- own repertoire move

function RepCard({ k, r, head, onAnswer, onNext }: CardProps & { k: string; r: NonNullable<ReturnType<typeof repCard>> }) {
  const shown = useRef(Date.now());
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState<BoardMove | null>(null);
  const [done, setDone] = useState(false);
  const last = useMemo(() => {
    const c = new Chess();
    let m = null;
    for (const s of r.move.path) m = c.move(s);
    return m ? ([m.from, m.to] as [string, string]) : null;
  }, [r]);
  const after = useMemo(() => new Chess(r.fen).move(r.move.san).after, [r]);
  const n = Math.floor(r.move.path.length / 2) + 1;
  const label = `${n}${r.side === 'w' ? '.' : '...'}${r.move.san}`;
  const onMove = (m: BoardMove) => {
    if (m.uci === r.move.uci || m.san === r.move.san) {
      playSan(m.san);
      grade(k, misses ? 'again' : gradeOf(true, false, Date.now() - shown.current));
      setDone(true);
      onAnswer(!misses);
      return;
    }
    playMoveSound('error');
    setMisses(misses + 1);
    setFlash(m);
    setTimeout(() => setFlash(null), 550);
  };
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={done ? after : flash?.fenAfter ?? r.fen}
          orientation={r.side === 'w' ? 'white' : 'black'}
          interactive={!done && !flash ? r.side : false}
          onMove={onMove}
          lastMove={flash ? [flash.from, flash.to] : last}
          highlights={flash ? { [flash.to]: { backgroundColor: 'rgba(214,58,46,0.6)' } } : undefined}
          arrows={misses && !done ? uciArrow(r.move.uci, ARROW_RGBA.green) : []}
        />
      </div>
      <div className="side-col">
        {head}
        <Card title={T('Oma repertuaari')}>
          <p className="muted small">{r.move.path.length ? r.move.path.map((s, i) => (i % 2 ? s : `${i / 2 + 1}.${s}`)).join(' ') : T('Alkuasema')}</p>
          {!done ? (
            <p>{misses ? <span className="error-text">{T('Ei tämä – nuoli näyttää oman siirtosi.')}</span> : T('Mikä on oma siirtosi tässä?')}</p>
          ) : (
            <>
              <p className={misses ? 'error-text' : 'ok-text'}>{misses ? T`Siirtosi on ${label}. Tulee pian uudelleen.` : T`Oikein: ${label}.`}</p>
              <div className="row wrap">
                <button className="btn primary" onClick={onNext}>{T('Seuraava')}</button>
                <button className="btn ghost small" onClick={() => { onNext(); navigate(`repertuaari/rakenna?vari=${r.side}&polku=${encodeURIComponent(r.move.path.join(' '))}`); }}>{T('Avaa rakentajassa')}</button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
