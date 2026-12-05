// Rule-based coach: aggregates analysed games into a profile, weaknesses and a training plan.
import { winPct, type Cls, type GameAnalysis, type Phase } from './analysis';
import type { Color } from './chessutil';
import { createLocalStore, type StoredGame } from './storage';

export interface Weakness {
  key: string;
  title: string;
  desc: string;
  score: number; // weighted occurrences per game
  count: number;
  theme?: string; // puzzle theme to practise
  lesson?: string; // tactic lesson id
}

export interface OpeningStat {
  name: string;
  color: Color;
  n: number;
  w: number;
  d: number;
  l: number;
  acc: number;
}

export interface Profile {
  games: number;
  avgAcc: number;
  estRating: number;
  trend: { id: string; acc: number; date?: string; result: 'w' | 'd' | 'l' }[];
  phaseAcc: Partial<Record<Phase, number>>;
  perGame: { blunder: number; mistake: number; inaccuracy: number; miss: number; brilliant: number; great: number };
  weaknesses: Weakness[];
  strengths: string[];
  openings: OpeningStat[];
  timeTroubleShare: number;
}

const W_INFO: Record<string, Omit<Weakness, 'key' | 'score' | 'count'>> = {
  hangingPiece: {
    title: 'Suojattomat nappulat',
    desc: 'Jätät nappuloita lyötäviksi. Ennen jokaista siirtoa: mitä vastustaja voi lyödä, ja onko kaikki suojattu?',
    theme: 'hangingPiece', lesson: 'suojattomat',
  },
  allowedFork: {
    title: 'Vastustajan haarukat',
    desc: 'Vastustaja pääsee haarukoimaan nappuloitasi. Katso ratsun hyppyruudut ja shakit ennen siirtoa.',
    theme: 'fork', lesson: 'haarukka',
  },
  missedFork: {
    title: 'Ohitetut haarukat',
    desc: 'Sinulla oli haarukka, mutta et löytänyt sitä. Etsi siirtoja, jotka uhkaavat kahta asiaa kerralla.',
    theme: 'fork', lesson: 'haarukka',
  },
  allowedMate: {
    title: 'Mattiuhkat jäävät huomaamatta',
    desc: 'Vastustaja sai mattihyökkäyksen. Tarkista aina kuninkaasi turvallisuus: takarivi, avoimet linjat, shakit.',
    theme: 'mateIn2', lesson: 'mattikuviot',
  },
  missedMate: {
    title: 'Ohitetut matit',
    desc: 'Sinulla oli matti laudalla. Käy läpi kaikki shakit ja lyönnit ensin – pakottavat siirrot ensin!',
    theme: 'mateIn2', lesson: 'mattikuviot',
  },
  allowedPin: {
    title: 'Kiinnitykset',
    desc: 'Nappulasi jäävät kiinnitetyiksi. Varo asettamasta kuningasta tai kuningatarta samalle linjalle muiden nappuloiden kanssa.',
    theme: 'pin', lesson: 'kiinnitys',
  },
  missedPin: {
    title: 'Ohitetut kiinnitykset',
    desc: 'Et hyödyntänyt kiinnitysmahdollisuuksia. Etsi linjoja, joilla vastustajan nappula suojaa arvokkaampaa.',
    theme: 'pin', lesson: 'kiinnitys',
  },
  allowedSkewer: {
    title: 'Vartaukset',
    desc: 'Arvokkaat nappulasi jäävät samalle linjalle ja joutuvat vartaukseen.',
    theme: 'skewer', lesson: 'vartaus',
  },
  missedSkewer: {
    title: 'Ohitetut vartaukset',
    desc: 'Vartausmahdollisuus jäi käyttämättä.',
    theme: 'skewer', lesson: 'vartaus',
  },
  missedMaterial: {
    title: 'Ilmaista materiaalia jää lyömättä',
    desc: 'Vastustaja jätti nappulan suojatta tai salli taktiikan, mutta et huomannut sitä. Kysy joka siirrolla: mitä voin lyödä?',
    theme: 'hangingPiece', lesson: 'suojattomat',
  },
  lostMaterial: {
    title: 'Laskuvirheet vaihdoissa',
    desc: 'Menetät materiaalia lyöntisarjoissa. Laske vaihdot loppuun: kuka lyö viimeisenä?',
    theme: 'capturingDefender', lesson: 'puolustajan-poisto',
  },
  missedChance: {
    title: 'Virheiden rankaiseminen',
    desc: 'Vastustaja teki virheen, mutta et rankaissut sitä. Kun vastustaja tekee yllättävän siirron, etsi heti mitä se jätti auki.',
    theme: 'hangingPiece', lesson: 'suojattomat',
  },
  positional: {
    title: 'Asemalliset virheet',
    desc: 'Osa virheistä ei ole suoraa taktiikkaa vaan huonoja suunnitelmia. Opettele avauksesi ideat ja nappuloiden parhaat paikat.',
  },
  timeTrouble: {
    title: 'Aikapula',
    desc: 'Teet virheitä, kun kello käy vähiin. Käytä aikaa tasaisemmin avauksessa ja keskipelissä, älä jää miettimään yhtä siirtoa liian pitkään.',
  },
};

const CLS_WEIGHT: Partial<Record<Cls, number>> = { inaccuracy: 1, mistake: 2, miss: 2, blunder: 3 };

export function userColorOf(g: StoredGame): Color {
  return g.summary.userColor ?? 'w';
}

export function buildProfile(games: StoredGame[]): Profile | null {
  if (!games.length) return null;
  const tagScore = new Map<string, { s: number; n: number }>();
  const phase: Record<Phase, [number, number]> = { opening: [0, 0], middlegame: [0, 0], endgame: [0, 0] };
  const per = { blunder: 0, mistake: 0, inaccuracy: 0, miss: 0, brilliant: 0, great: 0 };
  const openings = new Map<string, OpeningStat & { accSum: number }>();
  let accSum = 0;
  let ratingSum = 0;
  let errors = 0;
  let ttErrors = 0;
  const trend: Profile['trend'] = [];

  for (const g of games) {
    const a = g.analysis;
    const me = userColorOf(g);
    const acc = me === 'w' ? a.accuracy.w : a.accuracy.b;
    accSum += acc;
    ratingSum += me === 'w' ? a.rating.w : a.rating.b;
    const res = a.meta.result;
    const result: 'w' | 'd' | 'l' = res === '1/2-1/2' ? 'd' : (res === '1-0') === (me === 'w') ? 'w' : res === '*' ? 'd' : 'l';
    trend.push({ id: g.summary.id, acc, date: a.meta.date, result });

    for (const p of a.plies) {
      if (p.color !== me) continue;
      if (p.cls in per) per[p.cls as keyof typeof per]++;
      if (p.cls !== 'book' && p.cls !== 'forced') {
        phase[p.phase][0] += p.accuracy;
        phase[p.phase][1]++;
      }
      const w = CLS_WEIGHT[p.cls];
      if (!w) continue;
      errors++;
      if (p.tags.includes('timeTrouble')) ttErrors++;
      for (const t of new Set(p.tags)) {
        if (!(t in W_INFO)) continue;
        const v = tagScore.get(t) ?? { s: 0, n: 0 };
        v.s += w;
        v.n++;
        tagScore.set(t, v);
      }
    }

    const name = (a.opening?.name ?? 'Tuntematon avaus').split(':')[0];
    const key = me + name;
    const o = openings.get(key) ?? { name, color: me, n: 0, w: 0, d: 0, l: 0, acc: 0, accSum: 0 };
    o.n++;
    o[result]++;
    o.accSum += acc;
    openings.set(key, o);
  }

  const n = games.length;
  const weaknesses: Weakness[] = [...tagScore.entries()]
    .map(([key, v]) => ({ key, ...W_INFO[key], score: v.s / n, count: v.n }))
    .filter((w) => w.count >= 2 || n <= 2)
    .sort((a, b) => b.score - a.score);

  const phaseAcc: Profile['phaseAcc'] = {};
  for (const [k, [s, c]] of Object.entries(phase) as [Phase, [number, number]][]) if (c >= 5) phaseAcc[k] = s / c;

  // Weakest phase becomes a weakness if clearly below the others
  const ph = Object.entries(phaseAcc) as [Phase, number][];
  if (ph.length >= 2) {
    ph.sort((a, b) => a[1] - b[1]);
    if (ph[1][1] - ph[0][1] >= 6) {
      const p = ph[0][0];
      weaknesses.push({
        key: 'phase-' + p,
        title: p === 'endgame' ? 'Loppupelit' : p === 'opening' ? 'Avausvaihe' : 'Keskipeli',
        desc: p === 'endgame'
          ? 'Tarkkuutesi putoaa loppupelissä. Harjoittele perusloppupelejä: kuninkaan aktivointi, vapaasotilaat ja tornien loppupelit.'
          : p === 'opening'
            ? 'Avausvaihe on heikoin osa-alueesi. Käy läpi avauskurssit ja avausperiaatteet.'
            : 'Keskipelin tarkkuus jää jälkeen. Taktiikkatehtävät ja omien virheiden kertaus auttavat eniten.',
        score: 0.5, count: 0,
        theme: p === 'endgame' ? 'endgame' : p === 'opening' ? 'opening' : 'middlegame',
      });
    }
  }

  const strengths: string[] = [];
  const avgAcc = accSum / n;
  if (per.brilliant + per.great > 0) strengths.push(`Löysit ${per.brilliant + per.great} loistavaa tai briljanttia siirtoa.`);
  if (avgAcc >= 80) strengths.push(`Keskimääräinen tarkkuutesi on vahva (${avgAcc.toFixed(1)} %).`);
  if (ph.length >= 2) {
    const best = [...ph].sort((a, b) => b[1] - a[1])[0];
    strengths.push(`Vahvin pelivaiheesi on ${best[0] === 'opening' ? 'avaus' : best[0] === 'middlegame' ? 'keskipeli' : 'loppupeli'} (${best[1].toFixed(0)} %).`);
  }
  if (per.blunder / n < 0.5) strengths.push('Möhläyksiä on vähän – hyvä merkki huolellisuudesta.');

  return {
    games: n,
    avgAcc,
    estRating: Math.round(ratingSum / n / 25) * 25,
    trend: trend.reverse(),
    phaseAcc,
    perGame: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v / n])) as Profile['perGame'],
    weaknesses,
    strengths,
    openings: [...openings.values()]
      .map(({ accSum: s, ...o }) => ({ ...o, acc: s / o.n }))
      .sort((a, b) => b.n - a.n),
    timeTroubleShare: errors ? ttErrors / errors : 0,
  };
}

// ---------------------------------------------------------------- training plan

export type PlanAction =
  | { kind: 'puzzles'; theme?: string }
  | { kind: 'mistakes' }
  | { kind: 'lesson'; id: string }
  | { kind: 'course'; id: string }
  | { kind: 'play' }
  | { kind: 'analyze' };

export interface PlanItem {
  title: string;
  desc: string;
  minutes: number;
  action: PlanAction;
}

const COURSE_KEYWORDS: [RegExp, string][] = [
  [/Sisilialainen|Sicilian/i, 'sisilialainen'],
  [/Caro-Kann/i, 'caro-kann'],
  [/Ranskalainen|French/i, 'ranskalainen'],
  [/Skandinaavinen|Scandinavian/i, 'skandinaavinen'],
  [/Kuninkaan-intialainen|King's Indian/i, 'kuninkaan-intialainen'],
  [/Slaavilainen|Slav/i, 'slaavilainen'],
  [/Italialainen|Italian|Kahden ratsun|Two Knights|Giuoco/i, 'italialainen'],
  [/Espanjalainen|Ruy Lopez/i, 'espanjalainen'],
  [/Lontoon|London/i, 'lontoo'],
  [/Kuningattaren gambiitti|Queen's Gambit/i, 'kuningattaren-gambiitti'],
];

export function courseForOpening(name: string): string | undefined {
  return COURSE_KEYWORDS.find(([re]) => re.test(name))?.[1];
}

export function trainingPlan(p: Profile | null, dueMistakes: number): PlanItem[] {
  const plan: PlanItem[] = [];
  if (!p) {
    plan.push(
      { title: 'Analysoi ensimmäinen pelisi', desc: 'Tuo pelejä Chess.comista tai Lichessistä, niin valmentaja oppii tuntemaan pelisi.', minutes: 5, action: { kind: 'analyze' } },
      { title: 'Päivän taktiikat', desc: '10 tehtävää tasollesi sopivaa taktiikkaa.', minutes: 10, action: { kind: 'puzzles' } },
      { title: 'Avausperiaatteet', desc: 'Kertaa avauksen perusperiaatteet ja valitse oma avausrepertuaari.', minutes: 10, action: { kind: 'course', id: 'periaatteet' } },
    );
    return plan;
  }
  if (dueMistakes > 0) {
    plan.push({
      title: 'Opi virheistäsi',
      desc: `${dueMistakes} asemaa omista peleistäsi odottaa kertausta. Löydä siirto, joka sinulta jäi näkemättä.`,
      minutes: Math.min(15, 2 + dueMistakes),
      action: { kind: 'mistakes' },
    });
  }
  for (const w of p.weaknesses.slice(0, 2)) {
    if (w.theme) {
      plan.push({ title: `Harjoittele: ${w.title.toLowerCase()}`, desc: w.desc, minutes: 10, action: { kind: 'puzzles', theme: w.theme } });
    } else if (w.key === 'positional') {
      plan.push({ title: 'Avausten ideat', desc: w.desc, minutes: 15, action: { kind: 'course', id: 'periaatteet' } });
    } else if (w.key === 'timeTrouble') {
      plan.push({ title: 'Ajankäyttö', desc: w.desc + ' Pelaa harjoituspeli botteja vastaan ja tee siirrot rauhassa.', minutes: 15, action: { kind: 'play' } });
    }
  }
  const weakOpening = p.openings.find((o) => o.n >= 2 && (o.l > o.w || o.acc < p.avgAcc - 5));
  const cid = weakOpening && courseForOpening(weakOpening.name);
  if (weakOpening && cid) {
    plan.push({
      title: `Avaus: ${weakOpening.name}`,
      desc: `Tulokset ${weakOpening.color === 'w' ? 'valkeilla' : 'mustilla'}: ${weakOpening.w}V ${weakOpening.d}T ${weakOpening.l}H. Kertaa avauksen pääjatkot ja ideat.`,
      minutes: 10,
      action: { kind: 'course', id: cid },
    });
  }
  plan.push({ title: 'Päivän taktiikat', desc: 'Sekalaisia tehtäviä tasollesi – taktinen näkemys kehittyy toistolla.', minutes: 10, action: { kind: 'puzzles' } });
  return plan.slice(0, 5);
}

// ---------------------------------------------------------------- "learn from your mistakes"

export interface MistakeDrill {
  key: string;
  gameId: string;
  ply: number;
  fen: string;
  color: Color;
  played: string;
  playedUci: string;
  best: string[]; // acceptable UCI moves
  bestSan: string;
  bestLine?: string;
  cls: Cls;
  text: string;
  opponent: string;
  date?: string;
}

export const drillProgress = createLocalStore<Record<string, { box: number; due: number; seen: number }>>(
  'ratsu.drills', {},
);

const BOX_DAYS = [0, 1, 3, 7, 16, 35];

export function gradeDrill(key: string, ok: boolean) {
  drillProgress.set((d) => {
    const cur = d[key] ?? { box: 0, due: 0, seen: 0 };
    const box = ok ? Math.min(cur.box + 1, BOX_DAYS.length - 1) : 0;
    return { ...d, [key]: { box, due: Date.now() + BOX_DAYS[box] * 86400000, seen: cur.seen + 1 } };
  });
}

export function mistakeDrills(games: StoredGame[]): MistakeDrill[] {
  const out: MistakeDrill[] = [];
  for (const g of games) {
    const a: GameAnalysis = g.analysis;
    const me = userColorOf(g);
    for (const p of a.plies) {
      if (p.color !== me || !p.bestUci || !p.bestSan) continue;
      if (!(p.cls === 'mistake' || p.cls === 'blunder' || p.cls === 'miss')) continue;
      const pos = a.positions[p.ply - 1];
      const bestWp = p.wpBefore;
      const ok = pos.lines.filter((l) => l.pv[0] && winPct(l.s, me) >= bestWp - 3).map((l) => l.pv[0]);
      out.push({
        key: `${g.summary.id}:${p.ply}`,
        gameId: g.summary.id,
        ply: p.ply,
        fen: p.fenBefore,
        color: me,
        played: p.san,
        playedUci: p.uci,
        best: ok.length ? ok : [p.bestUci],
        bestSan: p.bestSan,
        bestLine: p.bestLine,
        cls: p.cls,
        text: p.text,
        opponent: me === 'w' ? a.meta.black : a.meta.white,
        date: a.meta.date,
      });
    }
  }
  return out;
}

export function dueDrills(all: MistakeDrill[]): MistakeDrill[] {
  const prog = drillProgress.get();
  const now = Date.now();
  return all.filter((d) => (prog[d.key]?.due ?? 0) <= now);
}
