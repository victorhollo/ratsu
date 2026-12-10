import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { MoveList } from '../components/MoveList';
import { Back, Card, Go, HubItem, PageHead } from '../components/ui';
import { courseById } from '../data/openingCourses';
import { gambitById, type Gambit } from '../data/gambits';
import { gambitBookMove } from '../lib/gambitBook';
import { ENDGAMES, endgameById, type Endgame } from '../data/endgames';
import { endgameProgress } from './Endgames';
import { Engine } from '../lib/engine';
import { evalOnce } from '../lib/live';
import { runAnalysis } from '../lib/jobs';
import { logActivity } from '../lib/activity';
import { navigate } from '../lib/router';
import { createLocalStore } from '../lib/storage';
import { playMoveSound, playSan, useStepSound } from '../lib/sound';

interface Bot {
  id: string;
  name: string;
  elo: number;
  desc: string;
  depth?: number;
  movetime?: number;
  options: Record<string, string | number | boolean>;
  random?: number; // chance of a random legal move
}

export const BOTS: Bot[] = [
  { id: 'untuva', name: 'Untuva', elo: 400, desc: 'Vasta opettelee nappuloiden liikkeitä.', depth: 1, options: { 'Skill Level': 0 }, random: 0.4 },
  { id: 'nuppu', name: 'Nuppu', elo: 700, desc: 'Tuntee säännöt, jättää usein nappuloita suojatta.', depth: 2, options: { 'Skill Level': 0 }, random: 0.18 },
  { id: 'harri', name: 'Harri Harrastaja', elo: 1000, desc: 'Kerhoon vasta tullut harrastaja.', depth: 4, options: { 'Skill Level': 3 }, random: 0.05 },
  { id: 'kerho', name: 'Kerhon Kalle', elo: 1300, desc: 'Vakaa kerhopelaaja.', depth: 6, options: { 'Skill Level': 6 } },
  { id: 'kokenut', name: 'Kokenut Kaisa', elo: 1600, desc: 'Rankaisee virheistä.', movetime: 600, options: { UCI_LimitStrength: true, UCI_Elo: 1600 } },
  { id: 'vahva', name: 'Vahva Ville', elo: 1900, desc: 'Turnauspelaaja.', movetime: 700, options: { UCI_LimitStrength: true, UCI_Elo: 1900 } },
  { id: 'mestari', name: 'Mestari', elo: 2200, desc: 'Kansallinen mestari.', movetime: 800, options: { UCI_LimitStrength: true, UCI_Elo: 2200 } },
  { id: 'gm', name: 'Suurmestari', elo: 2600, desc: 'Lähes virheetön.', movetime: 1000, options: { UCI_LimitStrength: true, UCI_Elo: 2600 } },
  { id: 'max', name: 'Stockfish täysillä', elo: 3500, desc: 'Ei armoa.', movetime: 1500, depth: 22, options: {} },
];

const playPrefs = createLocalStore('ratsu.play', { bot: 'kerho', color: 'w' as 'w' | 'b' | 'r' });

interface GameState {
  startFen: string;
  moves: BoardMove[];
  user: 'w' | 'b';
  bot: Bot;
  over?: string;
  result?: string;
  /** endgame drill id */
  drill?: string;
  /** gambit sparring: the bot answers from the gambit's lines */
  gambit?: string;
}

/** The game in progress: leaving the page or closing the app must not lose it. */
const savedGame = createLocalStore<GameState | null>('ratsu.game', null);
/** An endgame drill in progress is kept apart, so it never replaces a normal unfinished game. */
/** Blindfold play: the pieces stay hidden until the game ends. */
const blindPref = createLocalStore('ratsu.blind', false);
const savedDrill = createLocalStore<GameState | null>('ratsu.drill', null);

const DRILL_BOT: Bot = { id: 'loppupeli', name: 'Stockfish', elo: 3500, desc: '', movetime: 700, depth: 30, options: {} };
const drillStart = (e: Endgame): GameState => ({ startFen: e.fen, moves: [], user: e.side, bot: DRILL_BOT, drill: e.id });

const normal = (fen: string) => {
  try {
    return new Chess(fen).fen();
  } catch {
    return null;
  }
};

export function Play({ query }: { query: URLSearchParams }) {
  const drill = endgameById(query.get('loppupeli') ?? '');
  if (drill) return <Drill key={drill.id} e={drill} />;
  return <Normal query={query} />;
}

function Drill({ e }: { e: Endgame }) {
  const [initial] = useState(() => {
    const open = savedDrill.get();
    return open?.drill === e.id ? open : drillStart(e);
  });
  return <Game initial={initial} back={<Back to="loppupelit">Loppupelit</Back>} onNew={() => navigate('loppupelit')} />;
}

function Normal({ query }: { query: URLSearchParams }) {
  const prefs = playPrefs.use();
  const fromFen = query.get('fen') ?? undefined;
  const open = savedGame.use();
  // an unfinished game goes on where it was, unless a game from another position was asked for
  const [game, setGame] = useState<GameState | null>(() =>
    open && (!fromFen || normal(fromFen) === open.startFen) && (!query.get('gambiitti') || open.gambit === query.get('gambiitti')) ? open : null,
  );
  const course = courseById(query.get('kurssi') ?? '');
  const gambit = gambitById(query.get('gambiitti') ?? '');
  const from = query.get('peli');
  const back = gambit ? <Back to="gambiitit">Gambiitit</Back> : course ? <Back to={`avaukset/${course.id}`}>{course.name}</Back> : from ? <Back to={from}>Takaisin peliin</Back> : undefined;
  const v = query.get('vari');
  const side = fromFen && (v === 'w' || v === 'b') ? v : undefined;
  // both views start from the top: "Aloita peli" sits far down the setup page
  const started = !!game;
  const first = useRef(true);
  useEffect(() => {
    if (!first.current) window.scrollTo(0, 0);
    first.current = false;
  }, [started]);
  if (!game) return <Setup prefs={prefs} fen={fromFen} side={side} gambit={gambit} open={open} back={back} onStart={setGame} />;
  return <Game key={game.startFen + game.bot.id + game.user} initial={game} back={back} onNew={() => setGame(null)} />;
}

function Setup({
  prefs, fen, side, gambit, open, back, onStart,
}: {
  prefs: { bot: string; color: 'w' | 'b' | 'r' };
  fen?: string;
  side?: 'w' | 'b';
  gambit?: Gambit;
  open: GameState | null;
  back?: ReactNode;
  onStart: (g: GameState) => void;
}) {
  const [gSide, setGSide] = useState<'w' | 'b'>(gambit?.side ?? 'w');
  const start = () => {
    const bot = BOTS.find((b) => b.id === prefs.bot) ?? BOTS[3];
    if (gambit) return onStart({ startFen: START_FEN, moves: [], user: gSide, bot, gambit: gambit.id });
    const startFen = (fen && normal(fen)) || START_FEN;
    const user = side ?? (prefs.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : prefs.color);
    onStart({ startFen, moves: [], user, bot });
  };
  return (
    <div className="page">
      {back}
      <PageHead
        title={gambit ? 'Sparraa.' : 'Pelaa.'}
        grey={gambit ? gambit.name : 'Valitse sopiva vastus.'}
        sub={gambit ? 'Botti pelaa kurssin linjoja ja jatkaa omin päin, kun ne loppuvat.' : fen && (side ? `Peli alkaa asemasta omasta pelistäsi. Pelaat ${side === 'w' ? 'valkeilla' : 'mustilla'}.` : 'Peli alkaa valitusta asemasta.')}
        art="play"
      />
      {open && !gambit && (
        <HubItem
          solo
          title="Jatka kesken olevaa peliä"
          sub={`${open.bot.name} · siirto ${Math.floor(open.moves.length / 2) + 1}`}
          onClick={() => onStart(open)}
        />
      )}
      <Card title="Valitse vastustaja">
        <div className="bot-list">
          {BOTS.map((b) => (
            <button key={b.id} className={`bot ${prefs.bot === b.id ? 'on' : ''}`} onClick={() => playPrefs.set((p) => ({ ...p, bot: b.id }))}>
              <strong>{b.name}</strong>
              <span className="muted small">~{b.elo} · {b.desc}</span>
            </button>
          ))}
        </div>
      </Card>
      {gambit && (
        <Card title="Sinä">
          <div className="seg">
            {(['w', 'b'] as const).map((c) => (
              <button key={c} className={gSide === c ? 'on' : ''} onClick={() => setGSide(c)}>
                {c === gambit.side ? 'Pelaat gambiittia' : 'Kumoat gambiitin'}
              </button>
            ))}
          </div>
        </Card>
      )}
      {!side && !gambit && <Card title="Väri">
        <div className="seg">
          {(
            [
              ['w', 'Valkea'],
              ['r', 'Satunnainen'],
              ['b', 'Musta'],
            ] as const
          ).map(([c, l]) => (
            <button key={c} className={prefs.color === c ? 'on' : ''} onClick={() => playPrefs.set((p) => ({ ...p, color: c }))}>
              {l}
            </button>
          ))}
        </div>
      </Card>}
      <Go onClick={start}>Aloita peli</Go>
    </div>
  );
}

const START_FEN = new Chess().fen();

function gameOver(c: Chess): { over: string; result: string } | null {
  if (c.isCheckmate()) return { over: 'Matti!', result: c.turn() === 'w' ? '0-1' : '1-0' };
  if (c.isStalemate()) return { over: 'Patti – tasapeli.', result: '1/2-1/2' };
  if (c.isInsufficientMaterial()) return { over: 'Riittämätön materiaali – tasapeli.', result: '1/2-1/2' };
  if (c.isThreefoldRepetition()) return { over: 'Kolminkertainen toisto – tasapeli.', result: '1/2-1/2' };
  if (c.isDrawByFiftyMoves()) return { over: '50 siirron sääntö – tasapeli.', result: '1/2-1/2' };
  return null;
}

/** Position with full move history (needed for threefold-repetition detection). */
function replay(startFen: string, moves: BoardMove[]): Chess {
  const c = new Chess(startFen);
  for (const m of moves) c.move({ from: m.from, to: m.to, promotion: m.promotion });
  return c;
}

function Game({ initial, back, onNew }: { initial: GameState; back?: ReactNode; onNew: () => void }) {
  const [g, setG] = useState(initial);
  const [view, setView] = useState<number | null>(null); // browsing history
  const nMoves = g.moves.length;
  const selectView = useCallback((k: number) => setView(k === nMoves ? null : k), [nMoves]);
  const [hintFor, setHint] = useState<{ fen: string; uci: string } | null>(null);
  const [thinking, setThinking] = useState(false);
  const engine = useRef<Engine | null>(null);
  const gen = useRef(0);

  useEffect(() => {
    engine.current = new Engine();
    void engine.current.newGame();
    return () => {
      gen.current++;
      engine.current?.terminate();
    };
  }, []);

  const drill = g.drill ? endgameById(g.drill) : undefined;
  useEffect(() => (g.drill ? savedDrill : savedGame).set(g.over || !g.moves.length ? null : g), [g]);

  const won = g.result === (g.user === 'w' ? '1-0' : '0-1');
  const drillOk = !!drill && !!g.over && (drill.goal === 'win' ? won : won || g.result === '1/2-1/2');

  // a finished game counts once towards the daily plan (undo + replay does not count twice)
  const logged = useRef(false);
  useEffect(() => {
    if (!g.over || logged.current || !g.moves.length) return;
    logged.current = true;
    logActivity('play', g.startFen === START_FEN ? undefined : 'fen');
    if (g.drill) {
      const id = g.drill;
      endgameProgress.set((p) => ({ ...p, [id]: { done: !!p[id]?.done || drillOk, tries: (p[id]?.tries ?? 0) + 1 } }));
    }
  }, [g.over, g.moves.length, g.startFen]); // eslint-disable-line react-hooks/exhaustive-deps

  const chess = useMemo(() => replay(g.startFen, g.moves), [g]);
  const fen = chess.fen();
  const hint = hintFor?.fen === fen ? hintFor.uci : null;
  const turn = chess.turn();

  // bot move
  useEffect(() => {
    if (g.over || turn === g.user || !engine.current) return;
    const my = ++gen.current;
    setThinking(true);
    const bot = g.bot;
    const legal = chess.moves({ verbose: true });
    const startFen = g.startFen;
    const played = g.moves;
    (async () => {
      let uci: string | null = null;
      const book = g.gambit ? gambitBookMove(g.gambit, played.map((m) => m.san)) : null;
      const bm0 = book ? legal.find((m) => m.san === book) : undefined;
      if (bm0) {
        uci = bm0.from + bm0.to + (bm0.promotion ?? '');
        await new Promise((r) => setTimeout(r, 400));
      } else if (bot.random && Math.random() < bot.random) {
        const m = legal[Math.floor(Math.random() * legal.length)];
        uci = m.from + m.to + (m.promotion ?? '');
        await new Promise((r) => setTimeout(r, 500));
      } else {
        const t0 = performance.now();
        const r = await engine.current!.analyze(fen, { depth: bot.depth, movetime: bot.movetime, multipv: 1, options: bot.options }).catch(() => null);
        const any = legal[Math.floor(Math.random() * legal.length)];
        // the engine is gone (crashed twice): any legal move keeps the game alive
        uci = r ? r.bestmove : any.from + any.to + (any.promotion ?? '');
        const spent = performance.now() - t0;
        if (spent < 400) await new Promise((res) => setTimeout(res, 400 - spent));
      }
      if (my !== gen.current || !uci) return;
      const c = replay(startFen, played);
      const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
      playSan(m.san, c.fen());
      const bm: BoardMove = { from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci, fenAfter: c.fen() };
      const end = gameOver(c);
      if (end && !c.isCheckmate()) playMoveSound('end');
      setG((x) => ({ ...x, moves: [...x.moves, bm], ...(end ?? {}) }));
      setThinking(false);
    })();
  }, [fen, g.over, g.user, g.bot, g.gambit, turn, chess]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (m: BoardMove) => {
    setHint(null);
    setView(null);
    const moves = [...g.moves, m];
    const end = gameOver(replay(g.startFen, moves));
    if (end && !m.san.endsWith('#')) playMoveSound('end');
    setG({ ...g, moves, ...(end ?? {}) });
  };

  const undo = () => {
    gen.current++;
    engine.current?.stop();
    setThinking(false);
    setHint(null);
    setView(null);
    // take back to the user's last turn
    let k = g.moves.length;
    const userTurnAt = (n: number) => {
      const startTurn = g.startFen.split(' ')[1];
      const t = n % 2 === 0 ? startTurn : startTurn === 'w' ? 'b' : 'w';
      return t === g.user;
    };
    do k--;
    while (k > 0 && !userTurnAt(k));
    setG({ ...g, moves: g.moves.slice(0, Math.max(0, k)), over: undefined, result: undefined });
  };

  const retry = () => {
    gen.current++;
    engine.current?.stop();
    setThinking(false);
    setHint(null);
    setView(null);
    logged.current = false;
    setG({ ...g, moves: [], over: undefined, result: undefined });
  };
  const nextDrill = drill && ENDGAMES[ENDGAMES.indexOf(drill) + 1];

  const getHint = async () => {
    const at = fen;
    const r = await evalOnce(at, 16);
    if (r?.bestmove) setHint({ fen: at, uci: r.bestmove });
  };

  const resign = () => {
    if (!confirm('Luovutetaanko peli?')) return;
    gen.current++;
    engine.current?.stop();
    setThinking(false);
    playMoveSound('end');
    setG({ ...g, over: 'Luovutit.', result: g.user === 'w' ? '0-1' : '1-0' });
  };

  const pgn = () => {
    const c = new Chess(g.startFen);
    const white = g.user === 'w' ? 'Sinä' : `${g.bot.name} (botti)`;
    const black = g.user === 'b' ? 'Sinä' : `${g.bot.name} (botti)`;
    c.setHeader('Event', 'Ratsu harjoituspeli');
    c.setHeader('White', white);
    c.setHeader('Black', black);
    c.setHeader('Date', new Date().toISOString().slice(0, 10).replaceAll('-', '.'));
    c.setHeader('Result', g.result ?? '*');
    if (g.startFen !== new Chess().fen()) {
      c.setHeader('SetUp', '1');
      c.setHeader('FEN', g.startFen);
    }
    for (const m of g.moves) c.move({ from: m.from, to: m.to, promotion: m.promotion });
    return c.pgn();
  };

  const analyze = async () => {
    try {
      const id = await runAnalysis(pgn(), 16, { userColor: g.user, source: 'ratsu' });
      navigate(`peli/${id}`);
    } catch {
      /* cancelled */
    }
  };

  const shownFen = view !== null ? (view === 0 ? g.startFen : g.moves[view - 1].fenAfter) : fen;
  const last = (view ?? g.moves.length) > 0 ? g.moves[(view ?? g.moves.length) - 1] : null;
  useStepSound(shownFen, view ?? g.moves.length, last?.san);
  const canMove = !g.over && view === null && turn === g.user && !thinking;
  const blind = blindPref.use();
  const startTurn = g.startFen.split(' ')[1] as 'w' | 'b';

  return (
    <div className="analysis-layout">
      <div className="board-col">
        {back}
        <div className="pstrip">
          <span className={`pdot ${g.user === 'w' ? 'b' : 'w'}`} />
          <strong>{g.bot.name}</strong> <span className="muted">(~{g.bot.elo})</span>
          {thinking && <span className="muted small"> miettii…</span>}
        </div>
        <Board
          fen={shownFen}
          orientation={g.user === 'w' ? 'white' : 'black'}
          interactive={canMove ? g.user : false}
          onMove={onMove}
          lastMove={last ? [last.from, last.to] : null}
          arrows={hint && view === null ? uciArrow(hint, 'rgba(233, 80, 31, 0.85)') : []}
          blind={blind && !g.over}
        />
        <div className="pstrip">
          <span className={`pdot ${g.user}`} />
          <strong>Sinä</strong>
        </div>
      </div>
      <div className="side-col">
        {drill && (
          <Card title={g.over ? (drillOk ? 'Onnistui!' : 'Ei vielä') : `${drill.name} · ${drill.goal === 'win' ? 'voita' : 'pidä tasapeli'}`}>
            <p className="small">{g.over && !drillOk ? (drill.goal === 'win' ? 'Asema on voitettu. Kokeile uudelleen.' : 'Asema on tasapeli parhaalla puolustuksella. Kokeile uudelleen.') : drill.tip}</p>
            {g.over && (
              <div className="row wrap">
                <button className={`btn ${drillOk ? '' : 'primary'}`} onClick={retry}>Yritä uudelleen</button>
                {nextDrill && <button className={`btn ${drillOk ? 'primary' : ''}`} onClick={() => navigate(`pelaa?loppupeli=${nextDrill.id}`)}>Seuraava</button>}
              </div>
            )}
          </Card>
        )}
        <Card title={g.over ? g.over : thinking ? 'Botti miettii…' : turn === g.user ? 'Sinun vuorosi' : ''}>
          {g.over ? (
            <div className="row wrap">
              <button className={`btn ${drill ? '' : 'primary'}`} onClick={analyze}>Analysoi peli</button>
              <button className="btn" onClick={onNew}>{drill ? 'Kaikki loppupelit' : 'Uusi peli'}</button>
            </div>
          ) : (
            <div className="row wrap">
              <button className="btn" onClick={getHint} disabled={!canMove}>Vihje</button>
              <button className="btn" onClick={undo} disabled={g.moves.length === 0}>Peru siirto</button>
              <button className="btn ghost" onClick={resign}>Luovuta</button>
              {drill ? <button className="btn ghost" onClick={retry} disabled={!g.moves.length}>Alusta</button> : <button className="btn ghost" onClick={onNew}>Uusi peli</button>}
              <button className="btn ghost" onClick={() => blindPref.set(!blind)}>{blind ? 'Näytä nappulat' : 'Sokkopeli'}</button>
            </div>
          )}
          {blind && !g.over && <p className="muted small">Sokkopeli: nappulat ovat piilossa. Siirrä napauttamalla lähtö- ja kohderuutua.</p>}
        </Card>
        {g.moves.length > 0 && (
          <Card>
            <MoveList
              moves={g.moves}
              ply={view ?? g.moves.length}
              onSelect={selectView}
              startColor={startTurn}
              startNumber={+g.startFen.split(' ')[5] || 1}
            />
            {view !== null && <button className="btn small" onClick={() => setView(null)}>Palaa nykyiseen asemaan</button>}
          </Card>
        )}
      </div>
    </div>
  );
}
