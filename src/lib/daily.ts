// Daily plan: three short, personal training items a day, picked from the user's own games and ticked off
// automatically as the work gets done in the app.
import { activity, dayStart, type Act } from './activity';
import { CLS_INFO, formatScore, type PlyAnalysis } from './analysis';
import { courseForOpening, userColorOf, type PlanAction, type PlanItem, type Profile } from './coach';
import { dayKey, gameTime, weekdayMon, type Goal } from './goal';
import { themeFi, todayKey, type PuzzleStats } from './puzzles';
import { leaks, TYPE_INFO, type Leak, type MistakeType } from './mistakeTypes';
import { gameStats, SKILL_INFO, weakest, type Skill, type SkillKey, type SkillProfile } from './skills';
import { createLocalStore, type GameSummary, type StoredGame } from './storage';

export interface DailyItem extends PlanItem {
  id: string;
  /** units of work that complete the item, e.g. 8 puzzles */
  target: number;
  /** unit word for the target (plural partitive: "8 tehtävää") */
  unit: string;
  /** the area this item trains, for the coach line */
  area?: SkillKey;
  /** the mistake type this item trains */
  leak?: MistakeType;
}

export interface Headline {
  text: string;
  gameId?: string;
  ply?: number;
}

export interface DailyPlan {
  day: string;
  /** what the plan was built from; a changed basis rebuilds an untouched plan */
  basis: string;
  items: DailyItem[];
  headline?: Headline;
  /** items ticked by hand (work done outside the app) */
  manual: string[];
  /** plan length in minutes it was built for */
  len?: PlanLen;
}

export type PlanLen = 10 | 20 | 45;
export const PLAN_LENS: PlanLen[] = [10, 20, 45];
export const planLen = createLocalStore<PlanLen>('ratsu.planLen', 20);

export const dailyStore = createLocalStore<DailyPlan | null>('ratsu.daily', null);
/** day → [items done, items in plan] */
export const dailyHistory = createLocalStore<Record<string, [number, number]>>('ratsu.dailyHist', {});

// ---------------------------------------------------------------- progress

export interface ProgressCtx {
  acts: Act[];
  puzzles: PuzzleStats;
  index: GameSummary[];
  manual: string[];
  now?: Date;
}

/** Work done today for each item, capped at its target. Puzzles go to themed items first, then to mixed ones. */
export function progressOf(items: DailyItem[], ctx: ProgressCtx): number[] {
  const start = dayStart(ctx.now);
  const acts = ctx.acts.filter((a) => a.t >= start);
  const out = items.map(() => 0);
  const count = (k: Act['k'], f: (a: Act) => boolean = () => true) => acts.filter((a) => a.k === k && f(a)).length;

  const solved = ctx.puzzles.recent.filter((r) => r.ts >= start);
  const themed = items.map((it, i) => (it.action.kind === 'puzzles' && it.action.theme ? i : -1)).filter((i) => i >= 0);
  const mixed = items.map((it, i) => (it.action.kind === 'puzzles' && !it.action.theme ? i : -1)).filter((i) => i >= 0);
  for (const r of solved) {
    const i = themed.find((j) => out[j] < items[j].target && r.themes.includes((items[j].action as { theme: string }).theme));
    const k = i ?? mixed.find((j) => out[j] < items[j].target);
    if (k !== undefined) out[k]++;
  }

  items.forEach((it, i) => {
    const a = it.action;
    switch (a.kind) {
      case 'mistakes':
        out[i] = count('card');
        break;
      case 'course':
        out[i] = count('line', (x) => x.d === a.id);
        break;
      case 'play':
        out[i] = count('play', (x) => (a.fen ? x.d === 'fen' : true));
        break;
      case 'review':
        out[i] = count('review', (x) => x.d === a.id);
        break;
      case 'rush':
        out[i] = count('rush');
        break;
      case 'daily':
        out[i] = ctx.puzzles.dailyDone === todayKey() ? 1 : 0;
        break;
      case 'analyze':
        out[i] = ctx.index.filter((g) => g.analyzedAt >= start).length;
        break;
    }
    if (ctx.manual.includes(it.id)) out[i] = it.target;
    out[i] = Math.min(out[i], it.target);
  });
  return out;
}

// ---------------------------------------------------------------- streak

/** Consecutive days (ending today, or yesterday if today is still open) with at least one item done. */
export function dailyStreak(hist: Record<string, [number, number]>, goal?: Goal | null, now = new Date()): number {
  const active = (k: string) => (hist[k]?.[0] ?? 0) > 0 || (goal?.done[k]?.length ?? 0) > 0;
  const d = new Date(now);
  if (!active(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Monday..Sunday of the current week: 0 = nothing, 1 = partly, 2 = all done; null = future day. */
export function weekDots(hist: Record<string, [number, number]>, goal?: Goal | null, now = new Date()): (0 | 1 | 2 | null)[] {
  const mon = new Date(now);
  mon.setDate(mon.getDate() - weekdayMon(now));
  const today = weekdayMon(now);
  return Array.from({ length: 7 }, (_, i) => {
    if (i > today) return null;
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const h = hist[dayKey(d)];
    if (!h || h[0] === 0) return (goal?.done[dayKey(d)]?.length ?? 0) > 0 ? 1 : 0;
    return h[0] >= h[1] ? 2 : 1;
  });
}

// ---------------------------------------------------------------- the coach line

const TAG_PHRASE: [string, string][] = [
  ['allowedMate', 'salli matin'],
  ['hangingPiece', 'jätti nappulan suojatta'],
  ['allowedFork', 'salli haarukan'],
  ['allowedPin', 'salli kiinnityksen'],
  ['allowedSkewer', 'salli varrastuksen'],
  ['missedMate', 'ohitti matin'],
  ['missedFork', 'ohitti haarukan'],
  ['missedPin', 'ohitti kiinnityksen'],
  ['missedSkewer', 'ohitti varrastuksen'],
  ['missedMaterial', 'ohitti materiaalivoiton'],
  ['lostMaterial', 'menetti materiaalia'],
  ['missedChance', 'jätti vastustajan virheen rankaisematta'],
  ['positional', 'heikensi asemaa'],
];

const moveLabel = (p: PlyAnalysis) => `${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '...'} ${p.san}${CLS_INFO[p.cls].sym}`;
const fi = (s: string) => s.replace('.', ',');

export function lastGameLine(games: StoredGame[]): Headline | undefined {
  const g = [...games].filter((x) => x.summary.userColor).sort((a, b) => gameTime(b) - gameTime(a))[0];
  if (!g) return undefined;
  const me = userColorOf(g);
  const a = g.analysis;
  const opp = me === 'w' ? a.meta.black : a.meta.white;
  const worst = a.plies
    .filter((p) => p.color === me && (p.cls === 'blunder' || p.cls === 'mistake' || p.cls === 'miss'))
    .sort((x, y) => y.loss - x.loss)[0];
  if (!worst) {
    const acc = a.accuracy[me];
    return { text: `Viime pelisi (vs. ${opp}) oli puhdas: ei yhtään virhettä, tarkkuus ${fi(acc.toFixed(1))} %.`, gameId: g.summary.id };
  }
  const phrase = TAG_PHRASE.find(([t]) => worst.tags.includes(t))?.[1]
    ?? (worst.cls === 'miss' ? 'jätti tilaisuuden käyttämättä' : 'heikensi asemaa selvästi');
  const before = a.positions[worst.ply - 1]?.lines[0]?.s;
  const mate = before?.mate !== undefined ? before.mate * (me === 'w' ? 1 : -1) : 0;
  const lead = worst.wpBefore < 70 || !before ? '' : mate > 0 ? `sinulla oli matti ${mate} siirrossa, mutta ` : mate < 0 ? '' : `olit ${fi(formatScore(before, me))} edellä, mutta `;
  const tt = worst.tags.includes('timeTrouble') ? ' aikapulassa' : '';
  return { text: `Viime pelissäsi (vs. ${opp}) ${lead}${moveLabel(worst)} ${phrase}${tt}.`, gameId: g.summary.id, ply: worst.ply };
}

// ---------------------------------------------------------------- building the plan

const uid = (a: PlanAction) => JSON.stringify(a);

function puzzleItem(title: string, desc: string, n: number, theme?: string, area?: SkillKey): DailyItem {
  const action: PlanAction = { kind: 'puzzles', theme };
  return { id: uid(action), title, desc, minutes: Math.round(n * 1.1), action, target: n, unit: 'tehtävää', area };
}

const MISSED: [string, string, string][] = [
  ['missedFork', 'fork', 'Haarukat'],
  ['missedMate', 'mateIn2', 'Mattikuviot'],
  ['missedPin', 'pin', 'Kiinnitykset'],
  ['missedSkewer', 'skewer', 'Varrastukset'],
];

/** "3,2 virhettä / 40 siirtoa, tasollasi tyypillisesti 2,5" */
const why = (s: Skill) => `${s.label}: ${s.value}, tasollasi tyypillisesti ${s.typical}.`;

/** Training item for one skill area, built from the user's own numbers. */
function itemForSkill(s: Skill, p: Profile | null, salt: number): DailyItem {
  switch (s.key) {
    case 'blunders':
      return puzzleItem('Suojattomat nappulat', `${why(s)} Etsi joka tehtävässä ensin lyötäväksi jäävä nappula.`, 8, 'hangingPiece', s.key);
    case 'tactics': {
      const w = p?.weaknesses.find((x) => MISSED.some(([t]) => t === x.key));
      const m = w && MISSED.find(([t]) => t === w.key)!;
      return m
        ? puzzleItem(m[2], `${why(s)} Peleissäsi on jäänyt huomaamatta etenkin tämä kuvio.`, 8, m[1], s.key)
        : puzzleItem('Taktiikkatehtävät', `${why(s)} Katso ensin shakit, lyönnit ja uhkaukset.`, 8, undefined, s.key);
    }
    case 'middlegame':
      return salt % 2
        ? puzzleItem('Keskipelin yhdistelmät', `${why(s)} Laske muunnelma loppuun ennen kuin siirrät.`, 8, 'middlegame', s.key)
        : puzzleItem('Puolustus', `${why(s)} Keskipelissä vastustajan uhkien torjunta ratkaisee usein pelin.`, 6, 'defensiveMove', s.key);
    case 'opening': {
      const o = p?.openings.find((x) => x.n >= 2 && courseForOpening(x.name) && x.l >= x.w) ?? p?.openings.find((x) => courseForOpening(x.name));
      const id = (o && courseForOpening(o.name)) ?? 'periaatteet';
      const action: PlanAction = { kind: 'course', id };
      const desc = o
        ? `${why(s)} ${o.name} ${o.color === 'w' ? 'valkeilla' : 'mustilla'}: ${o.w}V ${o.d}T ${o.l}H. Harjoittele linjat ulkoa.`
        : `${why(s)} Kertaa avauksen periaatteet ja pääjatkot.`;
      return { id: uid(action), title: o ? `Avaus: ${o.name}` : 'Avausperiaatteet', desc, minutes: 6, action, target: 3, unit: 'linjaa', area: s.key };
    }
  }
}

const recentOwn = (games: StoredGame[], now: Date, days: number) =>
  games
    .filter((g) => g.summary.userColor && gameTime(g) >= now.getTime() - days * 864e5)
    .map((g) => ({ g, st: gameStats(g) }))
    .sort((a, b) => b.st.t - a.st.t);

/** Play a won-but-not-converted position from a recent game against the bot. */
function convertItem(games: StoredGame[], now: Date): DailyItem | null {
  const c = recentOwn(games, now, 21).find(({ st }) => st.winningAt && st.score < 1 && st.winningAt.wpBefore <= 95);
  if (!c) return null;
  const me = c.st.color;
  const opp = me === 'w' ? c.g.analysis.meta.black : c.g.analysis.meta.white;
  const action: PlanAction = { kind: 'play', fen: c.st.winningAt!.fenBefore, color: me };
  return {
    id: uid(action), title: 'Vie voitto kotiin',
    desc: `Pelissä vs. ${opp} olit voittoasemassa, mutta voitto karkasi. Pelaa sama asema loppuun konetta vastaan.`,
    minutes: 8, action, target: 1, unit: 'peli',
  };
}

/** Look again at a recent loss at its turning point. */
function reviewItem(games: StoredGame[], acts: Act[], now: Date): DailyItem | null {
  const reviewed = new Set(acts.filter((a) => a.k === 'review').map((a) => a.d));
  const l = recentOwn(games, now, 14).find(({ g, st }) => st.score === 0 && !reviewed.has(g.summary.id));
  if (!l) return null;
  const me = l.st.color;
  const a = l.g.analysis;
  const turn = a.plies.filter((x) => x.color === me).sort((x, y) => y.loss - x.loss)[0];
  const action: PlanAction = { kind: 'review', id: l.g.summary.id, ply: turn?.ply };
  return {
    id: uid(action), title: 'Käy tappio läpi',
    desc: `Vs. ${me === 'w' ? a.meta.black : a.meta.white}${turn ? ` – käänne tuli siirrolla ${moveLabel(turn)}` : ''}. Katso, mitä olisi pitänyt pelata.`,
    minutes: 5, action, target: 1, unit: 'peli',
  };
}

const DAILY: DailyItem = { id: 'daily', title: 'Päivän tehtävä', desc: 'Yksi huolella valittu tehtävä joka päivälle.', minutes: 3, action: { kind: 'daily' }, target: 1, unit: 'tehtävä' };

/** First-open answers: how much chess the user knows. Set once on the welcome screen (or skipped = null). */
export type StartLevel = 'new' | 'rules' | 'player';
export const startStore = createLocalStore<{ level: StartLevel; at: number } | null>('ratsu.start', null);

const PATH: DailyItem = { id: uid({ kind: 'path' }), title: 'Tie mestariksi', desc: 'Aloita alusta: lyhyt oppitunti, muutama tehtävä ja peli.', minutes: 10, action: { kind: 'path' }, target: 1, unit: 'askel' };
const FIRST_GAME: DailyItem = { id: uid({ kind: 'play' }), title: 'Pelaa botin kanssa', desc: 'Rauhallinen peli helppoa bottia vastaan, harjoitusapu päällä.', minutes: 10, action: { kind: 'play' }, target: 1, unit: 'peli' };
const PRINCIPLES: DailyItem = { id: uid({ kind: 'course', id: 'periaatteet' }), title: 'Avausperiaatteet', desc: 'Keskusta, kehitys ja kuninkaan turvallisuus.', minutes: 6, action: { kind: 'course', id: 'periaatteet' }, target: 2, unit: 'linjaa' };

/** Plan for someone with no analysed games of their own yet, by what they said they know. */
const starterItems = (level: StartLevel | undefined = startStore.get()?.level): DailyItem[] =>
  level === 'new' ? [PATH, FIRST_GAME] : level === 'rules' ? [PRINCIPLES, DAILY, FIRST_GAME] : [
  { id: 'analyze', title: 'Analysoi oma peli', desc: 'Tuo pelejäsi Chess.comista tai Lichessistä – suunnitelma rakentuu niiden pohjalta.', minutes: 3, action: { kind: 'analyze' }, target: 1, unit: 'peli' },
  DAILY,
  PRINCIPLES,
];

/** Kertaus item: today's review queue, as many cards as fit the time. */
const reviewQueueItem = (due: number, min: number): DailyItem => {
  const n = Math.max(3, Math.min(due, Math.round(min * 1.5)));
  return { id: 'mistakes', title: 'Kertaus', desc: `${due} korttia odottaa: omat virheet, avauslinjat ja tehtävät.`, minutes: Math.max(1, Math.round(n / 2)), action: { kind: 'mistakes' }, target: n, unit: 'korttia' };
};

/** Training item for one mistake type, sized to the time. */
function leakItem(l: Leak, games: number, min: number): DailyItem {
  const info = TYPE_INFO[l.type];
  const a = l.action;
  const what = l.type === 'tactic' && a.kind === 'puzzles' && a.theme ? `, etenkin: ${themeFi(a.theme).toLowerCase()}` : '';
  const desc = `${info.did} ${l.n} kertaa ${games} viime pelissäsi${what}. ${info.tip}`;
  const base = { id: uid(a), title: info.title, desc, action: a, leak: l.type };
  if (a.kind === 'course') return { ...base, minutes: min, target: Math.max(1, Math.round(min / 3)), unit: 'linjaa' };
  if (a.kind === 'rush') return { ...base, minutes: 5, target: 1, unit: 'kerta' };
  const n = Math.max(3, Math.round(min / 1.1));
  return { ...base, minutes: Math.round(n * 1.1), target: n, unit: 'tehtävää' };
}

const RUSH: DailyItem = { id: 'rush', title: 'Tehtäväsprintti', desc: 'Niin monta tehtävää kuin ehdit ennen kuin aika loppuu.', minutes: 5, action: { kind: 'rush' }, target: 1, unit: 'kerta' };
const PLAY: DailyItem = { id: uid({ kind: 'play' }), title: 'Pelaa botin kanssa', desc: 'Yksi rauhallinen peli. Kokeile tänään opittua.', minutes: 12, action: { kind: 'play' }, target: 1, unit: 'peli' };

/** Recent own games the weaknesses are read from: the plan follows how the user plays now. */
export const recentGames = (games: StoredGame[], n = 30) =>
  games.filter((g) => g.summary.userColor).sort((a, b) => gameTime(b) - gameTime(a)).slice(0, n);

/** The plan for a day without an Elo goal: kertaus → weakest topic → one fun thing. */
function freePlan(games: StoredGame[], p: Profile | null, sp: SkillProfile | null, due: number, puzzles: PuzzleStats, acts: Act[], now: Date, len: PlanLen): DailyItem[] {
  const items: DailyItem[] = [];
  const add = (it: DailyItem | null) => {
    if (it && !items.some((x) => x.id === it.id) && items.length < 3) items.push(it);
  };
  if (!games.some((g) => g.summary.userColor)) return starterItems();
  const salt = Math.floor(now.getTime() / 864e5);
  // minutes for review, weakest topic and the fun item
  const [rMin, wMin, fMin] = len === 10 ? [4, 4, 3] : len === 20 ? [7, 8, 5] : [15, 18, 12];
  if (due > 0) add(reviewQueueItem(due, rMin));
  // weakest topics from recent games; the two biggest leaks take turns day by day
  const recent = recentGames(games);
  const lk = leaks(recent).filter((l) => l.n >= 2);
  const order = lk.length >= 2 && salt % 2 ? [lk[1], lk[0], ...lk.slice(2)] : lk;
  // kertaus + 1 topic, or 2 topics when nothing is due
  const topics = 2;
  for (const l of order) {
    if (items.length >= topics) break;
    add(leakItem(l, recent.length, due > 0 ? wMin : Math.round((rMin + wMin) / 2)));
  }
  // too few typed mistakes yet: weakest skill areas
  const weak = sp ? weakest(sp).filter((s) => !s.low) : [];
  for (const s of weak) {
    if (items.length >= topics) break;
    add(itemForSkill(s, p, salt));
  }
  // one fun thing, a different one each day
  const fun = [convertItem(games, now), reviewItem(games, acts, now), puzzles.dailyDone !== todayKey() ? DAILY : null, RUSH, PLAY]
    .filter((x): x is DailyItem => !!x && x.minutes <= fMin + 3);
  for (let i = 0; i < fun.length && items.length < 3; i++) add(fun[(salt + i) % fun.length]);
  add(puzzleItem('Sekalaiset tehtävät', 'Tasollesi sopivia tehtäviä – taktinen silmä kehittyy toistolla.', Math.round(fMin / 1.1) || 3));
  return items;
}

/** Turn the goal plan's items for today into trackable daily items. */
function fromGoal(items: PlanItem[], due: number): DailyItem[] {
  return items.map((it) => {
    const a = it.action;
    const base = { ...it, id: uid(a) };
    switch (a.kind) {
      case 'puzzles':
        return { ...base, target: Math.max(3, Math.min(20, Math.round(it.minutes / 1.2))), unit: 'tehtävää' };
      case 'mistakes':
        return due > 0
          ? { ...base, target: Math.max(1, Math.min(due, Math.round(it.minutes * 1.5))), unit: 'korttia' }
          : { ...base, action: { kind: 'puzzles', theme: 'hangingPiece' }, id: uid({ kind: 'puzzles', theme: 'hangingPiece' }), title: 'Suojattomat nappulat', target: Math.max(3, Math.round(it.minutes / 1.2)), unit: 'tehtävää' };
      case 'course':
        return { ...base, target: Math.max(1, Math.round(it.minutes / 3)), unit: 'linjaa' };
      default:
        return { ...base, target: 1, unit: a.kind === 'analyze' || a.kind === 'play' ? 'peli' : 'kerta' };
    }
  });
}

export interface BuildInput {
  games: StoredGame[];
  profile: Profile | null;
  skills: SkillProfile | null;
  due: number;
  puzzles: PuzzleStats;
  goalItems?: PlanItem[];
  len?: PlanLen;
  now?: Date;
}

export const planBasis = (games: StoredGame[], goalItems?: PlanItem[], len: PlanLen = 20) =>
  `${games.length}:${games[0]?.summary.id ?? ''}:${goalItems ? 'g' + goalItems.length : ''}:${len}:${startStore.get()?.level ?? ''}`;

export function buildDaily(inp: BuildInput): DailyPlan {
  const now = inp.now ?? new Date();
  const items = inp.goalItems?.length
    ? fromGoal(inp.goalItems, inp.due)
    : freePlan(inp.games, inp.profile, inp.skills, inp.due, inp.puzzles, activity.get(), now, inp.len ?? 20);
  return { day: dayKey(now), basis: planBasis(inp.games, inp.goalItems, inp.len), items, headline: lastGameLine(inp.games), manual: [], len: inp.len };
}

/** The starter plan (no own games yet) gives way to a real one once games are analysed, keeping what was already done. */
export function upgradeStarter(old: DailyPlan, next: DailyPlan, progress: number[]): DailyPlan | null {
  const starter = new Set((['new', 'rules', 'player'] as const).flatMap((l) => starterItems(l)).map((it) => it.id));
  if (!old.items.every((it) => starter.has(it.id)) || next.items.every((it) => starter.has(it.id))) return null;
  const keep = old.items.filter((it, i) => progress[i] > 0);
  const items = [...keep, ...next.items.filter((it) => !keep.some((k) => k.id === it.id))].slice(0, Math.max(3, keep.length));
  return { ...next, items, manual: old.manual.filter((id) => keep.some((k) => k.id === id)) };
}

/** Area the plan focuses on today, for the coach line ("Tänään: …"). */
export function focusText(plan: DailyPlan): string | undefined {
  const l = plan.items.find((x) => x.leak)?.leak;
  if (l) return `Tänään painopiste: ${TYPE_INFO[l].title.toLowerCase()}.`;
  const it = plan.items.find((x) => x.area);
  return it?.area ? `Tänään painopiste: ${SKILL_INFO[it.area].label.toLowerCase()}.` : undefined;
}
