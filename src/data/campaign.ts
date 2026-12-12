// "Tie mestariksi": ten areas, each one lesson → 5 puzzles → a boss game. Bosses grow from 600 to 2200.
import type { Style } from '../lib/humanBot';
import { createLocalStore } from '../lib/storage';
import { BASICS } from './basics';

export interface Area {
  id: string;
  name: string;
  /** the skill this area teaches */
  skill: string;
  lesson: { title: string; to: string };
  /** puzzle themes (any of them) */
  themes: string[];
  /** rules from principles.ts that this area trains */
  rules: string[];
  boss: { name: string; elo: number; style?: Style; desc: string; side: 'w' | 'b'; fen?: string; goal: string };
}

export const PUZZLES_PER_AREA = 5;

export const AREAS: Area[] = [
  {
    id: 'kyla', name: 'Sotilaskylä', skill: 'Suojattomat nappulat',
    lesson: { title: 'Suojattomat nappulat', to: 'taktiikka/oppitunti/suojattomat' },
    themes: ['hangingPiece'],
    rules: ['suojaton', 'uhka'],
    boss: { name: 'Kylänvartija Veikko', elo: 600, side: 'w', desc: 'Jättää nappuloita suojatta. Huomaatko ne?', goal: 'Voita peli.' },
  },
  {
    id: 'metsa', name: 'Haarukkametsä', skill: 'Haarukka',
    lesson: { title: 'Haarukka', to: 'taktiikka/oppitunti/haarukka' },
    themes: ['fork'],
    rules: ['haarukka'],
    boss: { name: 'Metsänvartija Aili', elo: 750, side: 'b', desc: 'Liikuttaa nappuloita huolettomasti yhteen riviin.', goal: 'Voita peli mustilla.' },
  },
  {
    id: 'kallio', name: 'Kiinnityskallio', skill: 'Kiinnitys ja vartaus',
    lesson: { title: 'Kiinnitys', to: 'taktiikka/oppitunti/kiinnitys' },
    themes: ['pin', 'skewer'],
    rules: ['linjassa', 'linja'],
    boss: { name: 'Kiipeilijä Onni', elo: 900, side: 'w', desc: 'Asettaa kuninkaan ja kuningattaren samalle linjalle.', goal: 'Voita peli.' },
  },
  {
    id: 'satama', name: 'Takarivin satama', skill: 'Takarivin matti',
    lesson: { title: 'Takarivi', to: 'taktiikka/oppitunti/takarivi' },
    themes: ['backRankMate', 'mateIn2'],
    rules: ['takarivi'],
    boss: { name: 'Satamakapteeni Saara', elo: 1050, side: 'b', desc: 'Unohtaa antaa kuninkaalle ilmaa.', goal: 'Voita peli mustilla.' },
  },
  {
    id: 'linnoitus', name: 'Linnoitus', skill: 'Muurin murtaminen',
    lesson: { title: 'Puolustajan poisto', to: 'taktiikka/oppitunti/puolustajan-poisto' },
    themes: ['capturingDefender', 'deflection'],
    rules: ['puolustaja', 'kuningas'],
    boss: { name: 'Linnanherra Muuri', elo: 1200, style: 'wall', side: 'w', desc: 'Linnoittautuu ja vaihtaa nappuloita.', goal: 'Voita peli.' },
  },
  {
    id: 'tori', name: 'Gambiittitori', skill: 'Gambiitin kumoaminen',
    lesson: { title: 'Gambiitit', to: 'gambiitit' },
    themes: ['opening', 'attackingF2F7'],
    rules: ['kehitys', 'ahneus'],
    boss: { name: 'Kauppias Gabriel', elo: 1350, style: 'gambit', side: 'b', desc: 'Uhraa sotilaan heti avauksessa.', goal: 'Voita peli mustilla.' },
  },
  {
    id: 'tasanko', name: 'Sotilastasanko', skill: 'Sotilasloppupelit',
    lesson: { title: 'Kaukainen vapaasotilas', to: 'pelaa?loppupeli=kaukainen' },
    themes: ['pawnEndgame'],
    rules: ['kuningasloppu', 'vapaasotilas'],
    boss: { name: 'Tasangon Tuomas', elo: 1500, style: 'endgame', side: 'w', fen: '8/5k2/6p1/8/P7/6P1/5K2/8 w - - 0 1', desc: 'Puolustaa sotilasloppupeliä sitkeästi.', goal: 'Voita sotilasloppupeli.' },
  },
  {
    id: 'ranta', name: 'Torniranta', skill: 'Torniloppupelit',
    lesson: { title: 'Lucenan asema', to: 'pelaa?loppupeli=lucena' },
    themes: ['rookEndgame'],
    rules: ['kuningasloppu', 'huonoin'],
    boss: { name: 'Rantavahti Riikka', elo: 1700, style: 'endgame', side: 'w', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', desc: 'Antaa sivushakkeja loputtomiin.', goal: 'Voita torniloppupeli.' },
  },
  {
    id: 'vuori', name: 'Hyökkääjien vuori', skill: 'Kuningashyökkäys',
    lesson: { title: 'Houkutus', to: 'taktiikka/oppitunti/houkutus' },
    themes: ['kingsideAttack', 'sacrifice'],
    rules: ['pakottavat', 'edusta'],
    boss: { name: 'Vuorenvalloittaja Ukko', elo: 1900, style: 'attack', side: 'b', desc: 'Käy kuninkaasi kimppuun ja uhraa tarvittaessa.', goal: 'Torju hyökkäys ja voita mustilla.' },
  },
  {
    id: 'torni', name: 'Mestarin torni', skill: 'Hiljaiset siirrot ja puolustus',
    lesson: { title: 'Välisiirto', to: 'taktiikka/oppitunti/valisiirto' },
    themes: ['quietMove', 'defensiveMove', 'intermezzo'],
    rules: ['vastaus', 'uhka'],
    boss: { name: 'Tornin Mestari', elo: 2200, side: 'w', desc: 'Pelaa kuin kansallinen mestari.', goal: 'Voita peli.' },
  },
];

export const areaById = (id: string) => AREAS.find((a) => a.id === id);

export interface AreaProgress {
  lesson?: boolean;
  /** puzzles solved right */
  puzzles?: number;
  boss?: boolean;
  /** boss games played */
  tries?: number;
}
export const campaignStore = createLocalStore<Record<string, AreaProgress>>('ratsu.campaign', {});

export const areaDone = (p?: AreaProgress) => !!p?.boss;
/** The first area is open; the next opens when the boss before it is beaten. */
export const areaOpen = (i: number, prog: Record<string, AreaProgress>) => i === 0 || areaDone(prog[AREAS[i - 1].id]);
/** The boss opens after the lesson and the puzzles. */
export const bossOpen = (p?: AreaProgress) => !!p?.lesson && (p?.puzzles ?? 0) >= PUZZLES_PER_AREA;

export function markArea(id: string, f: (p: AreaProgress) => AreaProgress) {
  campaignStore.set((o) => ({ ...o, [id]: f(o[id] ?? {}) }));
}

/** "kampanja/<area>" when a page was opened from the campaign (?paluu=…), so its back link returns there. */
export function campReturn(): string | undefined {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const p = q.get('paluu');
  return p && /^kampanja\/[a-z]+$/.test(p) ? p : undefined;
}

/** Finished "Perusteet" lessons (area 0). */
export const basicsStore = createLocalStore<Record<string, true>>('ratsu.basics', {});

/** The next step on the path: a basics lesson (only for beginners), else the first unfinished area. */
export function pathNext(withBasics: boolean): { title: string; to: string } | null {
  const b = basicsStore.get();
  const lesson = withBasics ? BASICS.find((l) => !b[l.id]) : undefined;
  if (lesson) return { title: `Perusteet: ${lesson.title}`, to: `perusteet/${lesson.id}` };
  const prog = campaignStore.get();
  const a = AREAS.find((x) => !areaDone(prog[x.id]));
  return a ? { title: `Tie mestariksi: ${a.name}`, to: `kampanja/${a.id}` } : null;
}
