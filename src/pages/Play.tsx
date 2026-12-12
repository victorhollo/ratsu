import { currentRating, ratingHistory } from '../lib/goal';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { ARROW_RGBA } from '../lib/explain';
import { MoveList } from '../components/MoveList';
import { Back, Card, Go, HubItem, Milestone, PageHead } from '../components/ui';
import { courseById } from '../data/openingCourses';
import { GAMBITS, gambitById, type Gambit } from '../data/gambits';
import { gambitBookMove } from '../lib/gambitBook';
import { ENDGAMES, endgameById, type Endgame } from '../data/endgames';
import { endgameProgress } from './Endgames';
import { Engine } from '../lib/engine';
import { evalOnce, findThreat } from '../lib/live';
import { probeTb, tbFor, tbText, type Tb } from '../lib/tablebase';
import { addCard, DAY, grade, srsStore } from '../lib/srs';
import { runAnalysis } from '../lib/jobs';
import { logActivity } from '../lib/activity';
import { navigate } from '../lib/router';
import { createLocalStore, loadAllGames, type StoredGame } from '../lib/storage';
import { buildClone, chooseMove, MULTIPV, searchDepth, type Book, type Style } from '../lib/humanBot';
import { hangingPieces, parseFen, uciLineToSan } from '../lib/chessutil';
import { winPct } from '../lib/analysis';
import { playMoveSound, playSan, useStepSound } from '../lib/sound';
import { AREAS, areaById, campReturn, markArea, type Area } from '../data/campaign';
import { recordBotGame, records } from '../lib/motivation';
import { T } from '../lib/i18n';

interface Bot {
  id: string;
  name: string;
  elo: number;
  desc: string;
  depth?: number;
  movetime?: number;
  options?: Record<string, string | number | boolean>;
  random?: number; // chance of a random legal move
  /** plain Stockfish at full strength instead of a human-like pick */
  engine?: boolean;
  style?: Style;
  /** the clone: your openings and your slips */
  clone?: { book: Book; hang: number };
}

/** Bot groups by strength: name, lowest Elo, below this Elo. */
const BOT_GROUPS: [string, number, number][] = [
  [T('Aloittelija'), 0, 901],
  [T('Kehittyvä'), 901, 1501],
  [T('Kokenut'), 1501, 2101],
  [T('Mestari'), 2101, 9999],
];

export const BOTS: Bot[] = [
  { id: 'untuva', name: T('Untuva'), elo: 400, desc: T('Vasta opettelee nappuloiden liikkeitä.'), random: 0.25 },
  { id: 'nuppu', name: T('Nuppu'), elo: 700, desc: T('Tuntee säännöt, jättää usein nappuloita suojatta.') },
  { id: 'harri', name: T('Harri Harrastaja'), elo: 1000, desc: T('Kerhoon vasta tullut harrastaja.') },
  { id: 'kerho', name: T('Kerhon Kalle'), elo: 1300, desc: T('Vakaa kerhopelaaja.') },
  { id: 'kokenut', name: T('Kokenut Kaisa'), elo: 1600, desc: T('Rankaisee virheistä.') },
  { id: 'vahva', name: T('Vahva Ville'), elo: 1900, desc: T('Turnauspelaaja.') },
  { id: 'mestari', name: T('Mestari'), elo: 2200, desc: T('Kansallinen mestari.') },
  { id: 'gm', name: T('Suurmestari'), elo: 2600, desc: T('Lähes virheetön.') },
  { id: 'max', name: T('Stockfish täysillä'), elo: 3500, desc: T('Ei armoa.'), engine: true, movetime: 1500, depth: 22 },
];

export const PERSONAS: Bot[] = [
  { id: 'gabriel', name: T('Gambiitti-Gabriel'), elo: 1200, style: 'gambit', desc: T('Uhraa sotilaan heti avauksessa.') },
  { id: 'muuri', name: T('Muuri'), elo: 1400, style: 'wall', desc: T('Linnoittautuu ja vaihtaa nappuloita.') },
  { id: 'hyokkaaja', name: T('Hyökkääjä'), elo: 1500, style: 'attack', desc: T('Käy kuninkaasi kimppuun, uhraa tarvittaessa.') },
  { id: 'ammattilainen', name: T('Loppupeliammattilainen'), elo: 1700, style: 'endgame', desc: T('Vaihtaa kaiken pois ja voittaa loppupelin.') },
];

const CLOCKS = { off: T('Ei kelloa'), '3+2': '3+2', '10+0': '10+0', '15+10': '15+10' } as const;
type ClockId = keyof typeof CLOCKS;
/** Practice help, read live during the game. */
const practice = createLocalStore('ratsu.practice', { warn: false, threat: false, clock: 'off' as ClockId });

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
  /** the gambit Gambiitti-Gabriel chose for this game */
  botGambit?: string;
  /** campaign area whose boss this is */
  campaign?: string;
  /** time left (ms) and increment */
  clock?: { w: number; b: number; inc: number };
}

/** The game in progress: leaving the page or closing the app must not lose it. */
const savedGame = createLocalStore<GameState | null>('ratsu.game', null);
/** An endgame drill in progress is kept apart, so it never replaces a normal unfinished game. */
/** Blindfold play: the pieces stay hidden until the game ends. */
const blindPref = createLocalStore('ratsu.blind', false);
const savedDrill = createLocalStore<GameState | null>('ratsu.drill', null);
/** A campaign boss game is kept apart too. */
const savedBoss = createLocalStore<GameState | null>('ratsu.boss', null);

const DRILL_BOT: Bot = { id: 'loppupeli', name: 'Stockfish', elo: 3500, desc: '', movetime: 700, depth: 30, engine: true };
const drillStart = (e: Endgame): GameState => ({ startFen: e.fen, moves: [], user: e.side, bot: DRILL_BOT, drill: e.id });

const normal = (fen: string) => {
  try {
    return new Chess(fen).fen();
  } catch {
    return null;
  }
};

/** "Muunna voitto": a won endgame from your own game, played out again. */
export function ownEndgame(fen: string, side: 'w' | 'b'): Endgame | undefined {
  const f = normal(fen);
  if (!f) return undefined;
  return {
    id: 'oma:' + f.split(' ').slice(0, 4).join(' '), name: T('Muunna voitto'), chapter: 'Perusmatit', level: 'Keskitaso', side, goal: 'win', fen: f,
    tip: T('Olit tässä voitolla omassa pelissäsi. Vie voitto nyt loppuun.'),
  };
}

export function Play({ query }: { query: URLSearchParams }) {
  const id = query.get('loppupeli') ?? '';
  const v = query.get('vari');
  const drill = id === 'oma' ? ownEndgame(query.get('fen') ?? '', v === 'b' ? 'b' : 'w') : endgameById(id);
  if (drill) return <Drill key={drill.id} e={drill} review={query.get('kertaus') === '1'} />;
  const area = areaById(query.get('kampanja') ?? '');
  if (area) return <BossGame key={area.id} a={area} />;
  return <Normal query={query} />;
}

const bossStart = (a: Area): GameState => ({
  startFen: a.boss.fen ? new Chess(a.boss.fen).fen() : START_FEN,
  moves: [],
  user: a.boss.side,
  bot: { id: 'boss:' + a.id, name: a.boss.name, elo: a.boss.elo, desc: a.boss.desc, style: a.boss.style },
  campaign: a.id,
});

function BossGame({ a }: { a: Area }) {
  const [initial] = useState(() => {
    const open = savedBoss.get();
    return open?.campaign === a.id ? open : bossStart(a);
  });
  return <Game initial={initial} back={<Back to={`kampanja/${a.id}`}>{a.name}</Back>} onNew={() => navigate(`kampanja/${a.id}`)} />;
}

function Drill({ e, review }: { e: Endgame; review: boolean }) {
  const [initial] = useState(() => {
    const open = savedDrill.get();
    return open?.drill === e.id ? open : drillStart(e);
  });
  const camp = campReturn();
  const to = review ? 'kertaus' : camp ?? 'loppupelit';
  const label = review ? T('Kertaus') : camp ? areaById(camp.split('/')[1])?.name ?? T('Tie mestariksi') : T('Loppupelit');
  return <Game initial={initial} eg={e} review={review} back={<Back to={to}>{label}</Back>} onNew={() => navigate(to)} />;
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
  const back = gambit ? <Back to="gambiitit">{T('Gambiitit')}</Back> : course ? <Back to={`avaukset/${course.id}`}>{course.name}</Back> : from ? <Back to={from}>{T('Takaisin peliin')}</Back> : undefined;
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
  const help = practice.use();
  const [games, setGames] = useState<StoredGame[] | null>(null);
  useEffect(() => {
    loadAllGames(60).then(setGames);
  }, []);
  const cloneOk = !!games && games.filter((x) => x.summary.userColor).length >= 3;
  const cloneElo = useMemo(() => (games ? buildClone(games, 'w')?.elo : undefined), [games]);
  const myElo = useMemo(() => (games ? currentRating(ratingHistory(games)) : undefined), [games]);
  // closest bot a bit above your own rating; beginners start with Nuppu
  const rec = myElo ? BOTS.filter((b) => !b.engine).reduce((x, b) => (Math.abs(b.elo - (myElo + 100)) < Math.abs(x.elo - (myElo + 100)) ? b : x)) : BOTS[1];
  const selected = prefs.bot === 'klooni' ? { name: T('Klooni') } : [...BOTS, ...PERSONAS].find((b) => b.id === prefs.bot) ?? BOTS[3];
  const start = () => {
    const user = gambit ? gSide : side ?? (prefs.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : prefs.color);
    const botSide = user === 'w' ? 'b' : 'w';
    let bot = [...BOTS, ...PERSONAS].find((b) => b.id === prefs.bot) ?? BOTS[3];
    if (prefs.bot === 'klooni' && games) {
      const c = buildClone(games, botSide);
      if (c) bot = { id: 'klooni', name: T('Klooni'), elo: c.elo, desc: '', clone: { book: c.book, hang: c.hang } };
    }
    const t = help.clock !== 'off' ? help.clock.split('+').map(Number) : null;
    const clock = t && !gambit ? { w: t[0] * 60000, b: t[0] * 60000, inc: t[1] * 1000 } : undefined;
    if (gambit) return onStart({ startFen: START_FEN, moves: [], user, bot, gambit: gambit.id });
    const startFen = (fen && normal(fen)) || START_FEN;
    // Gabriel picks one of his gambits for the colour he has
    const own = GAMBITS.filter((x) => x.side === botSide);
    const botGambit = bot.style === 'gambit' && startFen === START_FEN ? own[Math.floor(Math.random() * own.length)]?.id : undefined;
    onStart({ startFen, moves: [], user, bot, botGambit, clock });
  };
  const botBtn = (b: Bot, disabled = false) => (
    <button key={b.id} disabled={disabled} className={`bot ${prefs.bot === b.id ? 'on' : ''}`} onClick={() => playPrefs.set((p) => ({ ...p, bot: b.id }))}>
      <strong>{b.name}</strong>
      <span className="muted small">{b.elo ? `~${b.elo} · ` : ''}{b.desc}</span>
    </button>
  );
  return (
    <div className="page">
      {back}
      <PageHead
        title={gambit ? T('Sparraa.') : T('Pelaa.')}
        grey={gambit ? gambit.name : T('Valitse sopiva vastus.')}
        sub={gambit ? T('Botti pelaa kurssin linjoja ja jatkaa omin päin, kun ne loppuvat.') : fen && (side ? T`Peli alkaa asemasta omasta pelistäsi. Pelaat ${side === 'w' ? T('valkeilla') : T('mustilla')}.` : T('Peli alkaa valitusta asemasta.'))}
        art="play"
      />
      {open && !gambit && (
        <HubItem
          solo
          title={T('Jatka kesken olevaa peliä')}
          sub={T`${open.bot.name} · siirto ${Math.floor(open.moves.length / 2) + 1}`}
          onClick={() => onStart(open)}
        />
      )}
      {rec && !gambit && (
        <Card title={T('Suositeltu sinulle')}>
          <div className="bot-list">{botBtn(rec)}</div>
          <p className="muted small rec-why">{myElo ? T`Sinun tasosi on noin ${myElo}.` : T('Hyvä ensimmäinen vastustaja.')}</p>
        </Card>
      )}
      <Card title={T('Vastustaja')}>
        <div className="bot-groups">
          {BOT_GROUPS.map(([name, lo, hi]) => (
            <div key={name}>
              <h3 className="small muted">{name}</h3>
              <div className="bot-col">{BOTS.filter((b) => b.elo >= lo && b.elo < hi).map((b) => botBtn(b))}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card title={T('Pelityylit')}>
        <div className="bot-list">
          {PERSONAS.map((b) => botBtn(b))}
          {botBtn(
            { id: 'klooni', name: T('Klooni'), elo: cloneOk ? cloneElo ?? 0 : 0, desc: !games ? T('Ladataan pelejäsi…') : cloneOk ? T('Pelaa sinun avauksiasi ja tekee sinun virheitäsi.') : T('Tarvitsee 3 analysoitua omaa peliä.') },
            !cloneOk,
          )}
        </div>
      </Card>
      {gambit && (
        <Card title={T('Sinä')}>
          <div className="seg">
            {(['w', 'b'] as const).map((c) => (
              <button key={c} className={gSide === c ? 'on' : ''} onClick={() => setGSide(c)}>
                {c === gambit.side ? T('Pelaat gambiittia') : T('Kumoat gambiitin')}
              </button>
            ))}
          </div>
        </Card>
      )}
      <Card title={T('Asetukset')}>
        <div className="play-opts">
          {!side && !gambit && (
            <div className="seg" role="group" aria-label={T('Väri')}>
              {(
                [
                  ['w', T('Valkea')],
                  ['r', T('Satunnainen')],
                  ['b', T('Musta')],
                ] as const
              ).map(([c, l]) => (
                <button key={c} className={prefs.color === c ? 'on' : ''} onClick={() => playPrefs.set((p) => ({ ...p, color: c }))}>
                  {l}
                </button>
              ))}
            </div>
          )}
          {!gambit && (
            <div className="seg" role="group" aria-label={T('Kello')}>
              {(Object.keys(CLOCKS) as ClockId[]).map((c) => (
                <button key={c} className={help.clock === c ? 'on' : ''} onClick={() => practice.set((p) => ({ ...p, clock: c }))}>
                  {CLOCKS[c]}
                </button>
              ))}
            </div>
          )}
          <label className="check-row">
            <input type="checkbox" checked={help.warn} onChange={(e) => practice.set((p) => ({ ...p, warn: e.target.checked }))} />
            {T('Varoita ennen virhettä')}
          </label>
          <label className="check-row">
            <input type="checkbox" checked={help.threat} onChange={(e) => practice.set((p) => ({ ...p, threat: e.target.checked }))} />
            {T('Näytä vastustajan uhka')}
          </label>
        </div>
      </Card>
      <div className="play-go">
        <Go wide onClick={start}>{T`Aloita peli · ${selected.name}`}</Go>
      </div>
    </div>
  );
}

const START_FEN = new Chess().fen();

function gameOver(c: Chess): { over: string; result: string } | null {
  if (c.isCheckmate()) return { over: T('Matti!'), result: c.turn() === 'w' ? '0-1' : '1-0' };
  if (c.isStalemate()) return { over: 'Patti – tasapeli.', result: '1/2-1/2' };
  if (c.isInsufficientMaterial()) return { over: T('Riittämätön materiaali – tasapeli.'), result: '1/2-1/2' };
  if (c.isThreefoldRepetition()) return { over: T('Kolminkertainen toisto – tasapeli.'), result: '1/2-1/2' };
  if (c.isDrawByFiftyMoves()) return { over: T('50 siirron sääntö – tasapeli.'), result: '1/2-1/2' };
  return null;
}

/** Position with full move history (needed for threefold-repetition detection). */
function replay(startFen: string, moves: BoardMove[]): Chess {
  const c = new Chess(startFen);
  for (const m of moves) c.move({ from: m.from, to: m.to, promotion: m.promotion });
  return c;
}

const PIECE_FI: Record<string, string> = { n: T('ratsun'), b: T('lähetin'), r: T('tornin'), q: T('kuningattaren') };
const VAL: Record<string, number> = { n: 3, b: 3, r: 5, q: 9 };

/** Before a move is played: does it throw away 20+ win % points, and why. */
async function blunderWarning(fen: string, m: BoardMove, me: 'w' | 'b'): Promise<{ text: string; reply?: string } | null> {
  const before = await evalOnce(fen, 12);
  if (!before) return null;
  const after = await evalOnce(m.fenAfter, 12);
  if (!after) return null;
  const drop = winPct(before.lines[0].score, me) - winPct(after.lines[0].score, me);
  if (drop < 20) return null;
  const sc = after.lines[0].score;
  const hang = hangingPieces(parseFen(m.fenAfter), me)
    .filter((h) => VAL[h.p.type])
    .sort((a, b) => VAL[b.p.type] - VAL[a.p.type]);
  const text =
    sc.mate !== undefined && sc.mate > 0 !== (me === 'w') ? T('Tämä sallii matin.') : hang.length ? T`Tämä jättää ${PIECE_FI[hang[0].p.type]} suojatta.` : T('Tämä siirto menettää etua.');
  return { text, reply: after.bestmove ?? undefined };
}

const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function Game({ initial, eg, review, back, onNew }: { initial: GameState; eg?: Endgame; review?: boolean; back?: ReactNode; onNew: () => void }) {
  const [g, setG] = useState(initial);
  const [view, setView] = useState<number | null>(null); // browsing history
  const nMoves = g.moves.length;
  const selectView = useCallback((k: number) => setView(k === nMoves ? null : k), [nMoves]);
  const [hintFor, setHint] = useState<{ fen: string; uci: string; full: boolean } | null>(null);
  const help = practice.use();
  const [warn, setWarn] = useState<{ m: BoardMove; text: string; reply?: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [threat, setThreat] = useState<{ fen: string; uci: string; san: string } | null>(null);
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

  const drill = eg;
  useEffect(() => (g.drill ? savedDrill : g.campaign ? savedBoss : savedGame).set(g.over || !g.moves.length ? null : g), [g]);
  const boss = g.campaign ? areaById(g.campaign) : undefined;

  const won = g.result === (g.user === 'w' ? '1-0' : '0-1');
  const drillOk = !!drill && !!g.over && (drill.goal === 'win' ? won : won || g.result === '1/2-1/2');

  // a finished game counts once towards the daily plan (undo + replay does not count twice)
  const logged = useRef(false);
  useEffect(() => {
    if (!g.over || logged.current || !g.moves.length) return;
    logged.current = true;
    logActivity('play', g.startFen === START_FEN ? undefined : 'fen');
    if (g.campaign && won) markArea(g.campaign, (x) => ({ ...x, boss: true }));
    if (g.drill) {
      if (drillOk) logActivity('win', 'endgame');
    } else {
      const gambitWin = !!g.gambit && gambitById(g.gambit)?.side === g.user;
      const end = replay(g.startFen, g.moves);
      const mateMoves = won && end.isCheckmate() && g.startFen === START_FEN ? Math.ceil(g.moves.length / 2) : undefined;
      if (won) logActivity('win', g.campaign ? 'boss' : gambitWin ? 'gambit' : 'bot');
      records.set((r) => recordBotGame(r, { won, draw: g.result === '1/2-1/2', elo: g.bot.elo, mateMoves, boss: !!g.campaign, gambit: gambitWin }));
    }
    if (g.drill && endgameById(g.drill)) {
      const id = g.drill;
      endgameProgress.set((p) => ({ ...p, [id]: { done: !!p[id]?.done || drillOk, tries: (p[id]?.tries ?? 0) + 1, last: drillOk } }));
      // the endgame joins the review queue once won; a due card is graded by this attempt
      const k = 'e:' + id;
      const c = srsStore.get()[k];
      if (c) {
        if (c.due <= Date.now()) grade(k, drillOk ? 'good' : 'again');
      } else if (drillOk) addCard(k, Date.now() + 3 * DAY);
    }
  }, [g.over, g.moves.length, g.startFen]); // eslint-disable-line react-hooks/exhaustive-deps

  const chess = useMemo(() => replay(g.startFen, g.moves), [g]);
  const fen = chess.fen();
  const hint = hintFor?.fen === fen ? hintFor : null;
  const fenRef = useRef(fen);
  fenRef.current = fen;
  const turn = chess.turn();

  // clock: time runs for the side to move; leaving the page pauses it
  const turnStart = useRef(performance.now());
  useEffect(() => {
    turnStart.current = performance.now();
  }, [fen]);
  const [, setNow] = useState(0);
  const tick = (x: GameState, mover: 'w' | 'b'): GameState =>
    // the first move is free, as on the big sites
    x.clock && x.moves.length ? { ...x, clock: { ...x.clock, [mover]: x.clock[mover] - (performance.now() - turnStart.current) + x.clock.inc } } : x;
  const leftOf = (c: 'w' | 'b') => (!g.clock ? 0 : g.clock[c] - (c === turn && !g.over && g.moves.length ? performance.now() - turnStart.current : 0));
  useEffect(() => {
    if (!g.clock || g.over || !g.moves.length) return;
    // wake when the shown second changes (the clock shows whole seconds)
    const l = leftOf(turn);
    const id = window.setTimeout(() => {
      setNow(performance.now());
      if (leftOf(turn) <= 0) {
        gen.current++;
        engine.current?.stop();
        setThinking(false);
        playMoveSound('end');
        setG((x) => ({ ...x, clock: x.clock && { ...x.clock, [turn]: 0 }, over: turn === x.user ? T('Aikasi loppui.') : T('Botin aika loppui.'), result: turn === 'w' ? '0-1' : '1-0' }));
      }
    }, Math.max(0, l % 1000 || 1000) + 5);
    return () => clearTimeout(id);
  }); // eslint-disable-line react-hooks/exhaustive-deps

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
      const gb = g.gambit ?? g.botGambit;
      const book = gb ? gambitBookMove(gb, played.map((m) => m.san)) : null;
      const bm0 = book ? legal.find((m) => m.san === book) : undefined;
      const tbm = g.drill ? (await probeTb(fen))?.best : null;
      if (bm0) {
        uci = bm0.from + bm0.to + (bm0.promotion ?? '');
        await new Promise((r) => setTimeout(r, 400));
      } else if (tbm) {
        uci = tbm;
        await new Promise((r) => setTimeout(r, 400));
      } else if (bot.random && Math.random() < bot.random) {
        const m = legal[Math.floor(Math.random() * legal.length)];
        uci = m.from + m.to + (m.promotion ?? '');
        await new Promise((r) => setTimeout(r, 500));
      } else {
        const t0 = performance.now();
        // old saved games may still carry a strength-limited engine bot: they play the human way too
        const full = bot.engine || bot.id === 'max' || bot.id === 'loppupeli';
        const r = await engine
          .current!.analyze(fen, full ? { depth: bot.depth, movetime: bot.movetime, multipv: 1 } : { depth: searchDepth(bot.elo), multipv: MULTIPV })
          .catch(() => null);
        const any = legal[Math.floor(Math.random() * legal.length)];
        const pick = r && !full ? chooseMove(fen, r.lines, { elo: bot.elo, style: bot.style, hang: bot.clone?.hang, book: bot.clone?.book }, played.length) : null;
        // the engine is gone (crashed twice): any legal move keeps the game alive
        uci = pick ?? (r ? r.bestmove : any.from + any.to + (any.promotion ?? ''));
        // people take a moment; less when the clock is short
        const left = g.clock ? g.clock[turn] : Infinity;
        const want = full ? 400 : (500 + Math.random() * 1000) * Math.min(1, left / 120000);
        const spent = performance.now() - t0;
        if (spent < want) await new Promise((res) => setTimeout(res, want - spent));
      }
      if (my !== gen.current || !uci) return;
      const c = replay(startFen, played);
      const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
      playSan(m.san, c.fen());
      const bm: BoardMove = { from: m.from, to: m.to, promotion: m.promotion, san: m.san, uci, fenAfter: c.fen() };
      const end = gameOver(c);
      if (end && !c.isCheckmate()) playMoveSound('end');
      setG((x) => ({ ...tick(x, turn), moves: [...x.moves, bm], ...(end ?? {}) }));
      setThinking(false);
    })();
  }, [fen, g.over, g.user, g.bot, g.gambit, turn, chess]); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (m: BoardMove) => {
    setWarn(null);
    const moves = [...g.moves, m];
    const end = gameOver(replay(g.startFen, moves));
    if (end && !m.san.endsWith('#')) playMoveSound('end');
    setG((x) => ({ ...tick(x, x.user), moves, ...(end ?? {}) }));
  };

  const onMove = async (m: BoardMove) => {
    setHint(null);
    setView(null);
    if (drill && tbNow && !tbLost) {
      const before = tbFor(tbNow, turn, g.user);
      const ply = g.moves.length + 1;
      const no = `${Math.floor((ply + (g.startFen.split(' ')[1] === 'b' ? 1 : 0) - 1) / 2) + (+g.startFen.split(' ')[5] || 1)}. ${m.san}`;
      probeTb(m.fenAfter).then((t) => {
        if (!t) return;
        const after = tbFor(t, turn === 'w' ? 'b' : 'w', g.user);
        const rank = { loss: 0, draw: 1, win: 2 };
        if (rank[after] < rank[before]) setTbLost({ ply, text: after === 'draw' ? T`${no} päästi voiton.` : T`${no} häviää.` });
      });
    }
    if (!help.warn || drill || boss || m.san.endsWith('#')) return commit(m);
    const at = fen;
    setChecking(true);
    const w = await blunderWarning(at, m, g.user);
    setChecking(false);
    if (at !== fenRef.current) return;
    if (w) setWarn({ m, ...w });
    else commit(m);
  };

  const undo = () => {
    setWarn(null);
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
    setWarn(null);
    gen.current++;
    engine.current?.stop();
    setThinking(false);
    setHint(null);
    setView(null);
    logged.current = false;
    setG({ ...g, moves: [], over: undefined, result: undefined });
  };
  const nextDrill = drill && !review && ENDGAMES.includes(drill) ? ENDGAMES[ENDGAMES.indexOf(drill) + 1] : undefined;

  // first press shows the piece to move, the second the whole move
  const getHint = async () => {
    if (hint) return setHint({ ...hint, full: true });
    const at = fen;
    const r = await evalOnce(at, 16);
    if (r?.bestmove) setHint({ fen: at, uci: r.bestmove, full: false });
  };

  // threat: what the opponent would play if it were their move again
  const userTurn = !g.over && turn === g.user && !chess.inCheck();
  useEffect(() => {
    if (!help.threat || !userTurn || drill || boss) return;
    let live = true;
    findThreat(fen, g.user).then((t) => live && t && setThreat({ fen, ...t }));
    return () => {
      live = false;
    };
  }, [fen, help.threat, userTurn]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownThreat = help.threat && !boss && threat?.fen === fen ? threat : null;

  // endgames: exact result from the tablebase while online
  const [tb, setTb] = useState<{ fen: string; t: Tb } | null>(null);
  useEffect(() => {
    if (!drill) return;
    let live = true;
    probeTb(fen).then((t) => live && t && setTb({ fen, t }));
    return () => {
      live = false;
    };
  }, [fen, drill]);
  const tbNow = tb?.fen === fen ? tb.t : null;
  const [tbLost, setTbLost] = useState<{ ply: number; text: string } | null>(null);
  useEffect(() => {
    if (tbLost && g.moves.length < tbLost.ply) setTbLost(null);
  }, [g.moves.length, tbLost]);

  const resign = () => {
    if (!confirm(T('Luovutetaanko peli?'))) return;
    gen.current++;
    engine.current?.stop();
    setThinking(false);
    playMoveSound('end');
    setG({ ...g, over: 'Luovutit.', result: g.user === 'w' ? '0-1' : '1-0' });
  };

  const pgn = () => {
    const c = new Chess(g.startFen);
    const white = g.user === 'w' ? T('Sinä') : `${g.bot.name} (botti)`;
    const black = g.user === 'b' ? T('Sinä') : `${g.bot.name} (botti)`;
    c.setHeader('Event', T('Ratsu harjoituspeli'));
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
          {thinking && <span className="muted small"> {T('miettii…')}</span>}
          {g.clock && <span className={`pclock ${turn !== g.user && !g.over ? 'on' : ''}`}>{fmtClock(leftOf(g.user === 'w' ? 'b' : 'w'))}</span>}
        </div>
        <Board
          fen={shownFen}
          orientation={g.user === 'w' ? 'white' : 'black'}
          interactive={canMove && !checking && !warn ? g.user : false}
          onMove={onMove}
          lastMove={last ? [last.from, last.to] : null}
          arrows={view !== null ? [] : warn ? [...uciArrow(warn.m.uci, ARROW_RGBA.blue), ...(warn.reply ? uciArrow(warn.reply, ARROW_RGBA.red) : [])] : [...(hint?.full ? uciArrow(hint.uci, 'rgba(233, 80, 31, 0.85)') : []), ...(shownThreat && !hint ? uciArrow(shownThreat.uci, ARROW_RGBA.red) : [])]}
          highlights={hint && !hint.full && view === null ? { [hint.uci.slice(0, 2)]: { background: 'rgba(233, 80, 31, 0.45)' } } : undefined}
          blind={blind && !g.over}
        />
        <div className="pstrip">
          <span className={`pdot ${g.user}`} />
          <strong>{T('Sinä')}</strong>
          {g.clock && <span className={`pclock ${turn === g.user && !g.over ? 'on' : ''}`}>{fmtClock(leftOf(g.user))}</span>}
        </div>
      </div>
      <div className="side-col">
        {drill && (
          <Card title={g.over ? (drillOk ? T('Onnistui!') : T('Ei vielä')) : `${drill.name} · ${drill.goal === 'win' ? T('voita') : T('pidä tasapeli')}`}>
            <p className="small">{g.over && !drillOk ? (drill.goal === 'win' ? T('Asema on voitettu. Kokeile uudelleen.') : T('Asema on tasapeli parhaalla puolustuksella. Kokeile uudelleen.')) : drill.tip}</p>
            {tbNow && !g.over && <p className="small muted">{T`Tablebase: ${tbText(tbNow, turn, g.user)}`}</p>}
            {tbLost && <p className="small">{tbLost.text}{g.over ? '' : T(' Peru siirto ja etsi parempi.')}</p>}
            {g.over && (
              <div className="row wrap">
                <button className={`btn ${drillOk ? '' : 'primary'}`} onClick={retry}>{T('Yritä uudelleen')}</button>
                {nextDrill && <button className={`btn ${drillOk ? 'primary' : ''}`} onClick={() => navigate(`pelaa?loppupeli=${nextDrill.id}`)}>{T('Seuraava')}</button>}
              </div>
            )}
          </Card>
        )}
        {boss && (
          <Card title={g.over ? (won ? T('Voitit pomon!') : T('Ei vielä')) : T`Pomo: ${boss.boss.name}`}>
            {g.over && won && <Milestone big={`${AREAS.indexOf(boss) + 1}/${AREAS.length}`} text={T('pomoa voitettu')} />}
            <p className="small">{g.over ? (won ? (AREAS[AREAS.indexOf(boss) + 1] ? T`Seuraava alue avautui: ${AREAS[AREAS.indexOf(boss) + 1].name}.` : T('Voitit kaikki pomot.')) : T('Pomo pitää voittaa. Yritä uudelleen.')) : T`${boss.boss.goal} Pomopelissä ei ole vihjeitä eikä perumista.`}</p>
            {g.over && (
              <div className="row wrap">
                {won ? <Go onClick={() => navigate(`kampanja/${AREAS[AREAS.indexOf(boss) + 1]?.id ?? boss.id}`)}>{AREAS[AREAS.indexOf(boss) + 1] ? T('Seuraava alue') : T('Tie mestariksi')}</Go> : <button className="btn primary" onClick={retry}>{T('Yritä uudelleen')}</button>}
              </div>
            )}
          </Card>
        )}
        {warn && (
          <Card title={T('Oletko varma?')}>
            <p className="small">{warn.text}{warn.reply && T` Vastustaja vastaa ${uciLineToSan(warn.m.fenAfter, [warn.reply])[0]}.`}</p>
            <div className="row wrap">
              <button className="btn primary" onClick={() => setWarn(null)}>{T('Valitse toinen')}</button>
              <button className="btn" onClick={() => commit(warn.m)}>{T('Pelaa silti')}</button>
            </div>
          </Card>
        )}
        <Card title={g.over ? g.over : thinking ? T('Botti miettii…') : checking ? T('Tarkistan siirron…') : turn === g.user ? T('Sinun vuorosi') : ''}>
          {shownThreat && !g.over && !warn && <p className="small">{T`Uhka: ${shownThreat.san}`}</p>}
          {g.over ? (
            <div className="row wrap">
              <button className={`btn ${drill ? '' : 'primary'}`} onClick={analyze}>{T('Analysoi peli')}</button>
              <button className="btn" onClick={onNew}>{review ? T('Takaisin kertaukseen') : drill ? (campReturn() ? T('Takaisin kampanjaan') : T('Kaikki loppupelit')) : boss ? boss.name : T('Uusi peli')}</button>
            </div>
          ) : (
            <div className="row wrap">
              {!boss && <button className="btn" onClick={getHint} disabled={!canMove || !!warn}>{hint && !hint.full ? T('Näytä siirto') : T('Vihje')}</button>}
              {!boss && <button className="btn" onClick={undo} disabled={g.moves.length === 0}>{T('Peru siirto')}</button>}
              <button className="btn ghost" onClick={resign}>{T('Luovuta')}</button>
              {drill || boss ? <button className="btn ghost" onClick={retry} disabled={!g.moves.length}>{T('Alusta')}</button> : <button className="btn ghost" onClick={onNew}>{T('Uusi peli')}</button>}
              <button className="btn ghost" onClick={() => blindPref.set(!blind)}>{blind ? T('Näytä nappulat') : T('Sokkopeli')}</button>
            </div>
          )}
          {blind && !g.over && <p className="muted small">{T('Sokkopeli: nappulat ovat piilossa. Siirrä napauttamalla lähtö- ja kohderuutua.')}</p>}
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
            {view !== null && <button className="btn small" onClick={() => setView(null)}>{T('Palaa nykyiseen asemaan')}</button>}
          </Card>
        )}
      </div>
    </div>
  );
}
