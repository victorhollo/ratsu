import { createLocalStore } from './storage';
import { DAY, addCard } from './srs';

export interface Puzzle {
  id: string;
  fen: string; // position BEFORE the opponent's first move
  moves: string[]; // moves[0] = opponent, then solver, opponent, ...
  rating: number;
  themes: string[];
}

let all: Puzzle[] | null = null;
let loading: Promise<Puzzle[]> | null = null;

export function loadPuzzles(): Promise<Puzzle[]> {
  if (all) return Promise.resolve(all);
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}data/puzzles.json`)
      .then((r) => r.json())
      .then((rows: [string, string, string, number, string][]) => {
        all = rows.map(([id, fen, moves, rating, themes]) => ({
          id, fen, moves: moves.split(' '), rating, themes: themes.split(' '),
        }));
        return all;
      });
  }
  return loading;
}

export const THEME_FI: Record<string, string> = {
  fork: 'Haarukka',
  pin: 'Kiinnitys',
  skewer: 'Vartaus',
  discoveredAttack: 'Paljastushyökkäys',
  doubleCheck: 'Kaksoisshakki',
  backRankMate: 'Takarivimatti',
  mateIn1: 'Matti 1 siirrossa',
  mateIn2: 'Matti 2 siirrossa',
  mateIn3: 'Matti 3 siirrossa',
  mate: 'Matti',
  hangingPiece: 'Suojaton nappula',
  trappedPiece: 'Ansaan jäänyt nappula',
  deflection: 'Poisveto',
  attraction: 'Houkutus',
  sacrifice: 'Uhraus',
  clearance: 'Linjan avaus',
  interference: 'Väliintulo',
  intermezzo: 'Välisiirto',
  xRayAttack: 'Röntgenhyökkäys',
  zugzwang: 'Siirtopakko',
  capturingDefender: 'Puolustajan poisto',
  smotheredMate: 'Tukahdutusmatti',
  promotion: 'Korotus',
  advancedPawn: 'Pitkälle edennyt sotilas',
  endgame: 'Loppupeli',
  rookEndgame: 'Torniloppupeli',
  pawnEndgame: 'Sotilasloppupeli',
  quietMove: 'Hiljainen siirto',
  defensiveMove: 'Puolustussiirto',
  exposedKing: 'Paljas kuningas',
  kingsideAttack: 'Kuningassivustan hyökkäys',
  opening: 'Avaus',
  middlegame: 'Keskipeli',
  enPassant: 'Ohestalyönti',
  underPromotion: 'Alikorotus',
  castling: 'Linnoitus',
  arabianMate: 'Arabialainen matti',
  anastasiaMate: 'Anastasian matti',
  bodenMate: 'Bodenin matti',
  doubleBishopMate: 'Lähettiparin matti',
  dovetailMate: 'Pääskysenpyrstömatti',
  hookMate: 'Koukkumatti',
  operaMate: 'Oopperamatti',
  killBoxMate: 'Laatikkomatti',
  vukovicMate: 'Vukovicin matti',
  queenEndgame: 'Kuningatarloppupeli',
  bishopEndgame: 'Lähettiloppupeli',
  knightEndgame: 'Ratsuloppupeli',
  queenRookEndgame: 'Kuningatar ja torni',
  attackingF2F7: 'Isku f2:een tai f7:ään',
};

/** Every theme the theme page offers, grouped. */
export const THEME_GROUPS: { title: string; themes: string[] }[] = [
  { title: 'Matit', themes: ['mateIn1', 'mateIn2', 'mateIn3', 'backRankMate', 'smotheredMate', 'arabianMate', 'anastasiaMate', 'hookMate', 'bodenMate', 'doubleBishopMate', 'dovetailMate', 'operaMate', 'killBoxMate', 'vukovicMate'] },
  { title: 'Taktiset iskut', themes: ['fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'deflection', 'attraction', 'capturingDefender', 'clearance', 'interference', 'intermezzo', 'xRayAttack', 'sacrifice', 'trappedPiece', 'hangingPiece'] },
  { title: 'Hyökkäys', themes: ['attackingF2F7', 'exposedKing', 'kingsideAttack'] },
  { title: 'Loppupelit', themes: ['pawnEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'queenEndgame', 'queenRookEndgame', 'promotion', 'underPromotion', 'advancedPawn', 'zugzwang'] },
  { title: 'Ajattelu', themes: ['quietMove', 'defensiveMove', 'opening', 'middlegame'] },
  { title: 'Erikoissiirrot', themes: ['enPassant', 'castling'] },
];
export const ALL_THEMES = THEME_GROUPS.flatMap((g) => g.themes);
export const themeFi = (t: string) => THEME_FI[t] ?? t;

/** Themes worth offering as filters in the UI. */
export const MAIN_THEMES = [
  'fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'hangingPiece', 'trappedPiece', 'deflection',
  'attraction', 'capturingDefender', 'sacrifice', 'clearance', 'interference', 'intermezzo', 'xRayAttack',
  'backRankMate', 'smotheredMate', 'mateIn1', 'mateIn2', 'mateIn3', 'promotion', 'advancedPawn', 'zugzwang',
  'quietMove', 'defensiveMove', 'exposedKing', 'kingsideAttack', 'endgame', 'rookEndgame', 'pawnEndgame', 'opening',
];

export interface PuzzleStats {
  rating: number;
  games: number;
  streak: number;
  best: number;
  rushBest: number;
  recent: { id: string; ok: boolean; r: number; ts: number; themes: string[] }[];
  dailyDone?: string; // yyyy-mm-dd
  /** puzzle rating per theme */
  themes?: Record<string, { r: number; n: number }>;
}

export const puzzleStats = createLocalStore<PuzzleStats>('ratsu.puzzles', {
  rating: 1200, games: 0, streak: 0, best: 1200, rushBest: 0, recent: [],
});

export function eloUpdate(user: number, puzzle: number, ok: boolean, games: number): number {
  const k = games < 20 ? 48 : 32;
  const exp = 1 / (1 + 10 ** ((puzzle - user) / 400));
  return Math.round(user + k * ((ok ? 1 : 0) - exp));
}

/** Themes that get their own rating (phase tags say nothing about a pattern). */
const RATED = new Set(ALL_THEMES.filter((t) => t !== 'opening' && t !== 'middlegame'));

/** Theme ratings rebuilt from the recent history, for stats saved before theme ratings existed. */
function backfillThemes(s: PuzzleStats): Record<string, { r: number; n: number }> {
  const out: Record<string, { r: number; n: number }> = {};
  for (const x of [...s.recent].reverse())
    for (const t of x.themes) {
      if (!RATED.has(t)) continue;
      const v = out[t] ?? { r: x.r, n: 0 };
      // the puzzle was picked near your rating at the time
      out[t] = { r: Math.max(400, eloUpdate(v.r, x.r, x.ok, v.n)), n: v.n + 1 };
    }
  return out;
}

export function recordResult(p: Puzzle, ok: boolean) {
  puzzleStats.set((s) => {
    const rating = Math.max(400, eloUpdate(s.rating, p.rating, ok, s.games));
    const themes = { ...(s.themes ?? backfillThemes(s)) };
    for (const t of p.themes) {
      if (!RATED.has(t)) continue;
      const v = themes[t] ?? { r: s.rating, n: 0 };
      themes[t] = { r: Math.max(400, eloUpdate(v.r, p.rating, ok, v.n)), n: v.n + 1 };
    }
    return {
      ...s,
      themes,
      rating,
      games: s.games + 1,
      streak: ok ? s.streak + 1 : 0,
      best: Math.max(s.best, rating),
      recent: [{ id: p.id, ok, r: rating, ts: Date.now(), themes: p.themes }, ...s.recent].slice(0, 300),
    };
  });
  // a missed puzzle comes back tomorrow in the review queue
  if (!ok) addCard('p:' + p.id, Date.now() + DAY);
}

export interface ThemeRating {
  theme: string;
  r: number;
  n: number;
}

/** Your rating in each theme you have met at least `min` times, weakest first. */
export function themeRatings(min = 3, s = puzzleStats.get()): ThemeRating[] {
  const t = s.themes ?? backfillThemes(s);
  return Object.entries(t)
    .filter(([, v]) => v.n >= min)
    .map(([theme, v]) => ({ theme, ...v }))
    .sort((a, b) => a.r - b.r);
}

/**
 * Difficulty to aim for: a bit under your rating, so that about 3 of 4 puzzles go right,
 * nudged by how the last 20 went (the best place to learn is 70–80 % success).
 */
export function targetRating(theme?: string, s = puzzleStats.get()): number {
  const tr = theme ? (s.themes ?? backfillThemes(s))[theme] : undefined;
  const base = tr && tr.n >= 5 ? tr.r : s.rating;
  const last = s.recent.filter((r) => !theme || r.themes.includes(theme)).slice(0, 20);
  const rate = last.length >= 5 ? last.filter((r) => r.ok).length / last.length : 0.75;
  return Math.round(base - 120 + Math.max(-230, Math.min(270, (rate - 0.75) * 900)));
}

/** Picks a puzzle near `rating`, optionally of a given theme, avoiding recently seen ones. */
export function pickPuzzle(list: Puzzle[], rating: number, theme?: string, seen?: Set<string>): Puzzle | null {
  const pool = theme ? list.filter((p) => p.themes.includes(theme)) : list;
  if (!pool.length) return null;
  const recent = seen ?? new Set(puzzleStats.get().recent.slice(0, 150).map((r) => r.id));
  for (const span of [100, 200, 350, 600, 3000]) {
    const c = pool.filter((p) => Math.abs(p.rating - rating) <= span && !recent.has(p.id));
    if (c.length) return c[Math.floor(Math.random() * c.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export const todayKey = () => new Date().toISOString().slice(0, 10);

export function dailyPuzzle(list: Puzzle[]): Puzzle {
  const key = todayKey();
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const pool = list.filter((p) => p.rating >= 1300 && p.rating <= 1900 && p.themes.length > 0);
  return pool[Math.abs(h) % pool.length];
}

/** Ordered puzzles for Puzzle Rush: start easy, get harder. */
export function rushSequence(list: Puzzle[], n = 60): Puzzle[] {
  const out: Puzzle[] = [];
  const used = new Set<string>();
  for (let i = 0; i < n; i++) {
    const target = 600 + i * 35;
    const c = list.filter((p) => Math.abs(p.rating - target) < 80 && !used.has(p.id));
    const p = c[Math.floor(Math.random() * c.length)];
    if (p) {
      used.add(p.id);
      out.push(p);
    }
  }
  return out;
}

/** Per-theme success rate from the user's recent puzzle history. */
export function themeStats(): { theme: string; ok: number; n: number }[] {
  const m = new Map<string, { ok: number; n: number }>();
  for (const r of puzzleStats.get().recent) {
    for (const t of r.themes) {
      if (!ALL_THEMES.includes(t)) continue;
      const v = m.get(t) ?? { ok: 0, n: 0 };
      v.n++;
      if (r.ok) v.ok++;
      m.set(t, v);
    }
  }
  return [...m.entries()].map(([theme, v]) => ({ theme, ...v })).sort((a, b) => b.n - a.n);
}
