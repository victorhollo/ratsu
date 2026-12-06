// Progress coach: Elo goal, gap analysis against the target level and a personalised multi-week plan.
import { courseForOpening, type PlanItem, type Profile } from './coach';
import { createLocalStore, type StoredGame } from './storage';

export type TimeClass = 'bullet' | 'blitz' | 'rapid' | 'daily';
export const TC_FI: Record<TimeClass, string> = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid', daily: 'Kirje' };

export interface Goal {
  target: number;
  tc: TimeClass;
  source: string; // 'chess.com' | 'lichess' | '' (any)
  weeks: number;
  minutes: number; // per day
  start: number; // timestamp
  startRating: number;
  startAcc?: number;
  startBlunders?: number;
  done: Record<string, number[]>; // yyyy-mm-dd → completed item indexes
  ai?: { text: string; key: string };
}
export const goalStore = createLocalStore<Goal | null>('ratsu.goal', null);

// ---------------------------------------------------------------- rating history

export interface RatingPoint {
  t: number;
  r: number;
  id: string;
  tc?: TimeClass;
  source: string;
  result: 'w' | 'd' | 'l';
}

export function timeClassOf(tc?: string): TimeClass | undefined {
  if (!tc || tc === '-') return undefined;
  if (tc.includes('/')) return 'daily';
  const m = tc.match(/^(\d+)(?:\+(\d+))?/);
  if (!m) return undefined;
  const est = +m[1] + 40 * +(m[2] ?? 0);
  return est < 180 ? 'bullet' : est < 600 ? 'blitz' : 'rapid';
}

function tag(pgn: string, name: string) {
  return pgn.match(new RegExp(`\\[${name} "([^"]*)"\\]`))?.[1];
}

export function gameTime(g: StoredGame): number {
  const d = tag(g.pgn, 'UTCDate') ?? tag(g.pgn, 'Date') ?? g.summary.date;
  const t = tag(g.pgn, 'EndTime') ?? tag(g.pgn, 'UTCTime') ?? '12:00:00';
  const ms = d && /^\d{4}\.\d\d\.\d\d$/.test(d) ? Date.parse(`${d.replace(/\./g, '-')}T${t.slice(0, 8)}Z`) : NaN;
  return Number.isFinite(ms) ? ms : g.summary.analyzedAt;
}

/** User's own rating in each imported game, oldest first. */
export function ratingHistory(games: StoredGame[]): RatingPoint[] {
  const out: RatingPoint[] = [];
  for (const g of games) {
    const s = g.summary;
    if (!s.userColor) continue;
    const r = parseInt((s.userColor === 'w' ? s.whiteElo : s.blackElo) ?? '', 10);
    if (!r || r < 100) continue;
    const res = s.result;
    const result = res !== '1-0' && res !== '0-1' ? 'd' : (res === '1-0') === (s.userColor === 'w') ? 'w' : 'l';
    out.push({ t: gameTime(g), r, id: s.id, tc: timeClassOf(g.analysis.meta.timeControl), source: s.source ?? '', result });
  }
  return out.sort((a, b) => a.t - b.t);
}

export function filterHistory(h: RatingPoint[], tc: TimeClass, source: string) {
  return h.filter((p) => p.tc === tc && (!source || p.source === source));
}

/** Most played (source, time class) pair. */
export function mainPool(h: RatingPoint[]): { tc: TimeClass; source: string } | null {
  const cnt = new Map<string, number>();
  for (const p of h) if (p.tc) cnt.set(`${p.source}|${p.tc}`, (cnt.get(`${p.source}|${p.tc}`) ?? 0) + 1);
  const best = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!best) return null;
  const [source, tc] = best[0].split('|');
  return { tc: tc as TimeClass, source };
}

/** Current rating = median of the last 3 games (smooths single swings). */
export function currentRating(h: RatingPoint[]): number | undefined {
  if (!h.length) return undefined;
  const last = h.slice(-3).map((p) => p.r).sort((a, b) => a - b);
  return last[Math.floor(last.length / 2)];
}

// ---------------------------------------------------------------- benchmarks

// Typical values at each rating (online pools, rough averages from engine-analysed games).
const BENCH: [number, { acc: number; blunder: number; mistake: number; miss: number }][] = [
  [400, { acc: 55, blunder: 3.6, mistake: 2.6, miss: 2.0 }],
  [800, { acc: 66, blunder: 2.4, mistake: 2.2, miss: 1.5 }],
  [1000, { acc: 71, blunder: 1.9, mistake: 2.0, miss: 1.2 }],
  [1200, { acc: 75, blunder: 1.5, mistake: 1.8, miss: 1.0 }],
  [1400, { acc: 78, blunder: 1.2, mistake: 1.6, miss: 0.8 }],
  [1600, { acc: 81, blunder: 0.9, mistake: 1.4, miss: 0.6 }],
  [1800, { acc: 84, blunder: 0.7, mistake: 1.2, miss: 0.45 }],
  [2000, { acc: 86, blunder: 0.5, mistake: 1.0, miss: 0.35 }],
  [2200, { acc: 88, blunder: 0.35, mistake: 0.8, miss: 0.25 }],
  [2500, { acc: 91, blunder: 0.2, mistake: 0.6, miss: 0.15 }],
];

export function bench(r: number) {
  if (r <= BENCH[0][0]) return BENCH[0][1];
  for (let i = 1; i < BENCH.length; i++) {
    const [r1, b1] = BENCH[i];
    if (r <= r1) {
      const [r0, b0] = BENCH[i - 1];
      const f = (r - r0) / (r1 - r0);
      return {
        acc: b0.acc + (b1.acc - b0.acc) * f,
        blunder: b0.blunder + (b1.blunder - b0.blunder) * f,
        mistake: b0.mistake + (b1.mistake - b0.mistake) * f,
        miss: b0.miss + (b1.miss - b0.miss) * f,
      };
    }
  }
  return BENCH[BENCH.length - 1][1];
}

/** Rough Elo gain per week for given level and daily training minutes. */
export function weeklyGain(r: number, minutes: number) {
  const perMonth = r < 1000 ? 60 : r < 1400 ? 45 : r < 1800 ? 28 : r < 2100 ? 16 : 8;
  return (perMonth / 4.3) * Math.sqrt(minutes / 30);
}

export function feasibility(cur: number, target: number, weeks: number, minutes: number) {
  const exp = weeklyGain(cur, minutes) * weeks;
  const need = target - cur;
  const ratio = need <= 0 ? 0 : need / Math.max(1, exp);
  return {
    expected: Math.round(cur + exp),
    label: ratio <= 1.05 ? 'Realistinen' : ratio <= 1.7 ? 'Kunnianhimoinen' : 'Erittäin kova',
    tone: ratio <= 1.05 ? 'good' : ratio <= 1.7 ? 'warn' : 'bad',
  } as const;
}

// ---------------------------------------------------------------- gap analysis

export type Area = 'blunders' | 'tactics' | 'opening' | 'middlegame' | 'endgame' | 'time' | 'puzzles';

export interface Gap {
  area: Area;
  title: string;
  now: string;
  goal: string;
  /** 0 = already at target level, 1 = far behind */
  gap: number;
  pct: number; // progress bar 0..100
  tip: string;
}

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function gaps(p: Profile, target: number, puzzleRating: number): Gap[] {
  const b = bench(target);
  const out: Gap[] = [];
  const ratioGap = (now: number, goal: number) => clamp((now - goal) / Math.max(goal, 0.3));
  const pctLower = (now: number, goal: number) => Math.round(clamp(goal / Math.max(now, 0.01)) * 100);

  out.push({
    area: 'blunders', title: 'Möhläykset', now: `${p.perGame.blunder.toFixed(1)} / peli`, goal: `≤ ${b.blunder.toFixed(1)}`,
    gap: ratioGap(p.perGame.blunder, b.blunder), pct: pctLower(p.perGame.blunder, b.blunder),
    tip: 'Tee joka siirrolla tarkistus: mitä vastustaja uhkaa, ja jääkö jokin nappula suojatta?',
  });
  out.push({
    area: 'tactics', title: 'Ohitetut taktiikat', now: `${p.perGame.miss.toFixed(1)} / peli`, goal: `≤ ${b.miss.toFixed(2)}`,
    gap: ratioGap(p.perGame.miss, b.miss), pct: pctLower(p.perGame.miss, b.miss),
    tip: 'Etsi ensin pakottavat siirrot: shakit, lyönnit ja uhkaukset.',
  });
  const phases: [Area, string, string][] = [
    ['opening', 'Avausvaihe', 'Opettele oman repertuaarisi pääjatkot ja avausten ideat.'],
    ['middlegame', 'Keskipeli', 'Taktiikkatehtävät ja suunnitelman teko keskipelissä.'],
    ['endgame', 'Loppupeli', 'Harjoittele perusloppupelit ja kuninkaan aktivointi.'],
  ];
  for (const [ph, title, tip] of phases) {
    const v = p.phaseAcc[ph as 'opening'];
    if (v === undefined) continue;
    const goal = b.acc + (ph === 'opening' ? 4 : ph === 'endgame' ? -2 : 0);
    out.push({ area: ph, title, now: `${v.toFixed(0)} %`, goal: `${goal.toFixed(0)} %`, gap: clamp((goal - v) / 15), pct: Math.round(clamp(v / goal) * 100), tip });
  }
  const pzGoal = target + 250;
  out.push({
    area: 'puzzles', title: 'Tehtävävahvuus', now: String(puzzleRating), goal: `${pzGoal}`,
    gap: clamp((pzGoal - puzzleRating) / 600), pct: Math.round(clamp(puzzleRating / pzGoal) * 100),
    tip: 'Taktiikkaluku kannattaa pitää noin 200–300 pistettä pelivahvuuden yläpuolella.',
  });
  if (p.timeTroubleShare > 0.1)
    out.push({
      area: 'time', title: 'Aikapula', now: `${(p.timeTroubleShare * 100).toFixed(0)} % virheistä`, goal: '≤ 10 %',
      gap: clamp((p.timeTroubleShare - 0.1) / 0.3), pct: Math.round(clamp(0.1 / p.timeTroubleShare) * 100),
      tip: 'Käytä aikaa avauksessa vähemmän ja säästä kriittisiin hetkiin.',
    });
  return out.sort((x, y) => y.gap - x.gap);
}

// ---------------------------------------------------------------- the plan

export interface Week {
  n: number;
  block: string;
  focus: string;
  days: PlanItem[][]; // 7 days, Mon..Sun
}
export interface Milestone {
  week: number;
  rating: number;
  text: string;
}
export interface GoalPlan {
  weeks: Week[];
  milestones: Milestone[];
  focus: Gap[];
}

function itemFor(area: Area, p: Profile, minutes: number, variant: number): PlanItem {
  const w = p.weaknesses.find((x) => x.theme && !x.key.startsWith('phase'));
  switch (area) {
    case 'blunders':
      return variant % 2
        ? { title: 'Opi virheistäsi', desc: 'Kertaa omien peliesi möhläysasemat, kunnes löydät oikean siirron.', minutes, action: { kind: 'mistakes' } }
        : { title: 'Suojattomat nappulat', desc: 'Tehtäviä, joissa nappula jää lyötäväksi – opi huomaamaan ne.', minutes, action: { kind: 'puzzles', theme: 'hangingPiece' } };
    case 'tactics':
      return w && variant % 2
        ? { title: `Taktiikka: ${w.title.toLowerCase()}`, desc: w.desc, minutes, action: { kind: 'puzzles', theme: w.theme } }
        : { title: 'Taktiikkatehtävät', desc: 'Ratkaise rauhassa – laske muunnelma loppuun ennen siirtoa.', minutes, action: { kind: 'puzzles' } };
    case 'puzzles':
      return { title: 'Päivän taktiikat', desc: 'Sekalaisia tehtäviä hieman tasosi yläpuolelta.', minutes, action: { kind: 'puzzles' } };
    case 'opening': {
      const o = p.openings.find((x) => x.n >= 2 && courseForOpening(x.name) && (x.l > x.w || x.acc < p.avgAcc));
      const id = (o && courseForOpening(o.name)) ?? 'periaatteet';
      return { title: o ? `Avaus: ${o.name}` : 'Avausperiaatteet', desc: 'Harjoittele linjoja, kunnes osaat ne ulkoa.', minutes, action: { kind: 'course', id } };
    }
    case 'middlegame':
      return { title: 'Keskipelin taktiikka', desc: 'Tehtäviä keskipeliasemista: yhdistelmät ja hyökkäys.', minutes, action: { kind: 'puzzles', theme: 'middlegame' } };
    case 'endgame':
      return { title: 'Loppupelit', desc: 'Loppupelitehtäviä: vapaasotilaat, kuninkaan aktiivisuus, tornien loppupelit.', minutes, action: { kind: 'puzzles', theme: 'endgame' } };
    case 'time':
      return { title: 'Harjoituspeli ajankäytöllä', desc: 'Pelaa botteja vastaan ja tee avaussiirrot nopeasti, mieti kriittisissä kohdissa.', minutes, action: { kind: 'play' } };
  }
}

export function buildPlan(goal: Goal, p: Profile, puzzleRating: number, hasMistakes: boolean): GoalPlan {
  const g = gaps(p, goal.target, puzzleRating);
  const focus = g.filter((x) => x.gap > 0.05).slice(0, 3);
  const top = focus.length ? focus : g.slice(0, 2);
  const M = goal.minutes;
  const blocks = goal.weeks <= 4 ? 2 : 3;
  const per = Math.ceil(goal.weeks / blocks);
  const weeks: Week[] = [];
  for (let n = 1; n <= goal.weeks; n++) {
    const bi = Math.min(blocks - 1, Math.floor((n - 1) / per));
    const last = bi === blocks - 1 && blocks > 2;
    const main = top[bi % top.length].area;
    const second = top[(bi + 1) % top.length].area;
    const days: PlanItem[][] = [];
    for (let d = 0; d < 7; d++) {
      const items: PlanItem[] = [];
      const warm = Math.max(5, Math.round(M * 0.3));
      const rest = M - warm;
      if (d === 5) {
        // Saturday: play a longer game and analyse it
        items.push({ title: 'Pelaa pitkä peli', desc: `${TC_FI[goal.tc]} tai pidempi – keskity jokaiseen siirtoon.`, minutes: Math.round(M * 0.6), action: { kind: 'play' } });
        items.push({ title: 'Analysoi pelisi', desc: 'Käy peli läpi ja katso, missä tarkkuus putosi.', minutes: Math.round(M * 0.4), action: { kind: 'analyze' } });
      } else if (d === 6) {
        items.push({ title: 'Viikon kertaus', desc: 'Kertaa viikon virheasemat.', minutes: Math.round(M * 0.5), action: hasMistakes ? { kind: 'mistakes' } : { kind: 'puzzles' } });
        items.push({ title: 'Vapaa harjoituspeli', desc: 'Kokeile viikon oppeja käytännössä.', minutes: Math.round(M * 0.5), action: { kind: 'play' } });
      } else {
        items.push({ title: 'Lämmittely: taktiikat', desc: 'Nopeita tehtäviä näkemyksen herättelyyn.', minutes: warm, action: { kind: 'puzzles' } });
        const area = last ? (d % 2 ? main : 'time') : d % 3 === 2 ? second : main;
        items.push(itemFor(area === 'time' && !g.some((x) => x.area === 'time') ? 'tactics' : area, p, rest, d + n));
        if (hasMistakes && (d === 1 || d === 3) && rest >= 15 && items[1].action.kind !== 'mistakes') {
          items[1] = { ...items[1], minutes: rest - 10 };
          items.push({ title: 'Opi virheistäsi', desc: 'Kertaa omien peliesi virheasemat.', minutes: 10, action: { kind: 'mistakes' } });
        }
      }
      days.push(items);
    }
    const label = (a: Area) => g.find((x) => x.area === a)?.title.toLowerCase() ?? a;
    weeks.push({
      n,
      block: last ? 'Kilpailuvaihe' : bi === 0 ? 'Perusta' : 'Syvennys',
      focus: last ? 'Pelaa paljon, analysoi jokainen tappio' : `Pääpaino: ${label(main)}${second !== main ? `, lisäksi ${label(second)}` : ''}`,
      days,
    });
  }
  const milestones: Milestone[] = [];
  for (let k = 1; k <= blocks; k++) {
    const w = k === blocks ? goal.weeks : k * per;
    const r = Math.round((goal.startRating + ((goal.target - goal.startRating) * w) / goal.weeks) / 5) * 5;
    const a = top[(k - 1) % top.length];
    milestones.push({ week: w, rating: r, text: k === blocks ? `Tavoite ${goal.target}` : `${a.title}: ${a.goal}` });
  }
  return { weeks, milestones, focus: g };
}

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const weekdayMon = (d = new Date()) => (d.getDay() + 6) % 7;

export function currentWeek(goal: Goal, now = Date.now()) {
  return Math.min(goal.weeks, Math.max(1, Math.floor((now - goal.start) / (7 * 864e5)) + 1));
}

export function streak(goal: Goal): number {
  let n = 0;
  const d = new Date();
  if (!goal.done[dayKey(d)]?.length) d.setDate(d.getDate() - 1);
  while (goal.done[dayKey(d)]?.length) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function goalContext(goal: Goal, cur: number, plan: GoalPlan): string {
  const L = [
    `TAVOITE: ${TC_FI[goal.tc]}-vahvuus ${goal.startRating} → ${goal.target} ${goal.weeks} viikossa (${goal.source || 'kaikki palvelut'}), harjoitusaikaa ${goal.minutes} min/päivä.`,
    `Nykyinen vahvuus ${cur}. Viikko ${currentWeek(goal)}/${goal.weeks}.`,
    'Erot tavoitetason tyypillisiin arvoihin (suurin ero ensin): ' + plan.focus.map((g) => `${g.title}: nyt ${g.now}, tavoitetasolla ${g.goal}`).join('; ') + '.',
  ];
  return L.join('\n');
}
