import { clear, createStore, del, entries, get, set, setMany } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { setNotice } from './notice';
import { ANALYSIS_VERSION, reclassify, type GameAnalysis } from './analysis';
import type { Color } from './chessutil';
import { syncable, type GameRec, type Snap } from './syncMerge';

// ---------------------------------------------------------------- settings (localStorage)

export interface Settings {
  chesscom: string;
  lichess: string;
  aiProvider: 'gemini' | 'groq' | 'anthropic';
  apiKey: string;
  model: string;
  groqKey: string;
  groqModel: string;
  geminiKey: string;
  geminiModel: string;
  depth: number;
  coachEffort: 'low' | 'medium';
  sound: boolean;
  /** short vibration on right / wrong answers (Android) */
  vibrate: boolean;
  pieceSet: string;
  boardTheme: string;
  coords: boolean;
  /** auto = follow the system */
  theme: 'auto' | 'light' | 'dark';
  /** engine power; auto = battery saver on phones */
  power: 'auto' | 'saasto' | 'normaali' | 'taysi';
}

const SKEY = 'ratsu.settings';
const DEFAULTS: Settings = {
  chesscom: '',
  lichess: '',
  aiProvider: 'gemini',
  apiKey: '',
  model: 'claude-opus-5-5',
  groqKey: '',
  groqModel: 'openai/gpt-oss-120b',
  geminiKey: '',
  geminiModel: 'gemini-3.8-flash',
  depth: 16,
  coachEffort: 'low',
  sound: true,
  vibrate: true,
  pieceSet: 'maestro',
  boardTheme: 'kivi',
  coords: true,
  theme: 'auto',
  power: 'auto',
};

let settings: Settings = { ...DEFAULTS, ...readJson<Partial<Settings>>(SKEY, {}) };
// The new look came with a new default board: move the old default over once.
if (!localStorage.getItem('ratsu.look')) {
  if (settings.boardTheme === 'sini') {
    settings = { ...settings, boardTheme: 'kivi' };
    writeJson(SKEY, settings);
  }
  writeJson('ratsu.look', 2);
}
const subs = new Set<() => void>();

// ---------------------------------------------------------------- light / dark
const darkMq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  if (typeof document === 'undefined') return;
  const dark = settings.theme === 'dark' || (settings.theme !== 'light' && !!darkMq?.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121110' : '#eeebe7');
}
applyTheme();
darkMq?.addEventListener?.('change', applyTheme);

export function readJson<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function writeJson(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    setNotice({ full: true });
    return;
  }
  if (syncable(key)) stamp(key);
}

// ---------------------------------------------------------------- sync bookkeeping

const STAMPS = 'ratsu.stamps';
let stamps: Record<string, number> = readJson(STAMPS, {});
const changeSubs = new Set<() => void>();
/** Remember when a key changed, so syncing keeps the newest copy of each. */
function stamp(key: string) {
  stamps = { ...stamps, [key]: Date.now() };
  localStorage.setItem(STAMPS, JSON.stringify(stamps));
  changeSubs.forEach((f) => f());
}
/** Called after any change that should reach the other devices. */
export function onDataChange(f: () => void) {
  changeSubs.add(f);
  return () => changeSubs.delete(f);
}

export const getSettings = () => settings;
export function saveSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  writeJson(SKEY, settings);
  if ('theme' in patch) applyTheme();
  subs.forEach((f) => f());
}
export function useSettings(): Settings {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => settings,
  );
}

/** Tiny generic localStorage-backed store with a React hook. */
export function createLocalStore<T>(key: string, initial: T) {
  let value: T = readJson<T>(key, initial);
  const ls = new Set<() => void>();
  return {
    get: () => value,
    set(next: T | ((v: T) => T)) {
      value = typeof next === 'function' ? (next as (v: T) => T)(value) : next;
      writeJson(key, value);
      ls.forEach((f) => f());
    },
    use(): T {
      return useSyncExternalStore(
        (f) => {
          ls.add(f);
          return () => ls.delete(f);
        },
        () => value,
      );
    },
  };
}

// ---------------------------------------------------------------- analysed games (IndexedDB)

export interface GameSummary {
  id: string;
  white: string;
  black: string;
  whiteElo?: string;
  blackElo?: string;
  result: string;
  date?: string;
  accW: number;
  accB: number;
  userColor?: Color;
  opening?: string;
  analyzedAt: number;
  depth: number;
  moves: number;
  source?: string;
  url?: string;
  /** chess.com's own accuracy for the game, kept for comparison. */
  refAcc?: { w: number; b: number };
}

export interface StoredGame {
  summary: GameSummary;
  pgn: string;
  analysis: GameAnalysis;
}

const store = createStore('ratsu', 'games');
let index: GameSummary[] | null = null;
const idxSubs = new Set<() => void>();
let idxSnapshot: GameSummary[] = [];

async function loadIndex(): Promise<GameSummary[]> {
  if (!index) {
    index = ((await get<GameSummary[]>('index', store)) ?? []).sort((a, b) => b.analyzedAt - a.analyzedAt);
    idxSnapshot = index;
    idxSubs.forEach((f) => f());
  }
  return index;
}
if (typeof indexedDB !== 'undefined') void loadIndex();

// After a scoring change, bring every stored game (and the list's accuracy numbers) up to date in the background.
const MIGRATED_KEY = 'ratsu.analysisVersion';
setTimeout(async () => {
  if (typeof indexedDB === 'undefined' || Number(localStorage.getItem(MIGRATED_KEY) ?? 0) >= ANALYSIS_VERSION) return;
  for (const s of await loadIndex()) await loadGame(s.id);
  localStorage.setItem(MIGRATED_KEY, String(ANALYSIS_VERSION));
}, 1500);

export function useGameIndex(): GameSummary[] {
  return useSyncExternalStore(
    (f) => {
      idxSubs.add(f);
      return () => idxSubs.delete(f);
    },
    () => idxSnapshot,
  );
}

export function gameId(pgn: string): string {
  // Hash only the moves so the same game imported twice gets the same id
  const moves = pgn.replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim();
  const head = /\[(White|Black|Date|UTCDate|UTCTime) "([^"]*)"\]/g;
  let h = 5381;
  const s = moves + [...pgn.matchAll(head)].map((m) => m[2]).join('|');
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'g' + (h >>> 0).toString(36);
}

export async function saveGame(g: StoredGame) {
  const idx = await loadIndex();
  await set('game:' + g.summary.id, g, store);
  index = [g.summary, ...idx.filter((x) => x.id !== g.summary.id)];
  idxSnapshot = index;
  await set('index', index, store);
  idxSubs.forEach((f) => f());
  changeSubs.forEach((f) => f());
}

// a re-grade in progress is shared, so the background migration and a page loading the same game do the work once
const loading = new Map<string, Promise<StoredGame | undefined>>();
export function loadGame(id: string): Promise<StoredGame | undefined> {
  let p = loading.get(id);
  if (!p) {
    p = loadGameNow(id).finally(() => loading.delete(id));
    loading.set(id, p);
  }
  return p;
}

async function loadGameNow(id: string): Promise<StoredGame | undefined> {
  const g = await get<StoredGame>('game:' + id, store);
  if (g && (g.analysis.version ?? 1) < ANALYSIS_VERSION) {
    try {
      // one game at a time with a breath in between, so the screen keeps answering taps during a re-grade
      await new Promise((r) => setTimeout(r, 16));
      g.analysis = await reclassify(g.pgn, g.analysis);
      g.summary = { ...g.summary, accW: g.analysis.accuracy.w, accB: g.analysis.accuracy.b };
      await set('game:' + id, g, store);
      const idx = await loadIndex();
      if (idx.some((x) => x.id === id)) {
        index = idx.map((x) => (x.id === id ? { ...x, accW: g.summary.accW, accB: g.summary.accB } : x));
        idxSnapshot = index;
        await set('index', index, store);
        idxSubs.forEach((f) => f());
      }
    } catch {
      /* keep the old classification */
    }
  }
  return g;
}

export async function deleteGame(id: string) {
  const idx = await loadIndex();
  await del('game:' + id, store);
  writeJson('ratsu.deletedGames', { ...readJson<Record<string, number>>('ratsu.deletedGames', {}), [id]: Date.now() });
  changeSubs.forEach((f) => f());
  index = idx.filter((x) => x.id !== id);
  idxSnapshot = index;
  await set('index', index, store);
  idxSubs.forEach((f) => f());
}

export async function clearAllGames() {
  await clear(store);
  index = [];
  idxSnapshot = index;
  idxSubs.forEach((f) => f());
}

export async function loadAllGames(limit = 50): Promise<StoredGame[]> {
  const idx = await loadIndex();
  const out: StoredGame[] = [];
  for (const s of idx.slice(0, limit)) {
    const g = await loadGame(s.id);
    if (g) out.push(g);
  }
  return out;
}

/** Which side the user played, judged from the configured usernames. */
export function detectUserColor(white: string, black: string): Color | undefined {
  const names = [settings.chesscom, settings.lichess].filter(Boolean).map((n) => n.toLowerCase());
  if (names.includes(white.toLowerCase())) return 'w';
  if (names.includes(black.toLowerCase())) return 'b';
  return undefined;
}

/** PGN date "2026.12.06" as "6.12.", with the year when it is not this one. */
export const shortDate = (d?: string) => {
  if (!d || d.includes('?')) return '';
  const [y, m, day] = d.split(/[.-]/).map(Number);
  return `${day}.${m}.${y === new Date().getFullYear() ? '' : y}`;
};

/** Number with a Finnish decimal comma. */
export const n1 = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

// ---------------------------------------------------------------- backup

/** Never leave this device: AI keys, and the engine power (a phone and a computer want different ones). */
const SECRET = ['apiKey', 'groqKey', 'geminiKey', 'power', 'vibrate'];
/** Everything Ratsu keeps (games, progress, settings), without AI keys, as one JSON object. */
export async function exportBackup() {
  const local: Record<string, string> = {};
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith('ratsu.')) continue;
    let v = localStorage.getItem(k) ?? '';
    if (k === SKEY) {
      const o = JSON.parse(v);
      for (const x of SECRET) delete o[x];
      v = JSON.stringify(o);
    }
    local[k] = v;
  }
  const games = await entries(store);
  return { app: 'ratsu', v: 1, at: new Date().toISOString(), local, games };
}

/** Restores a backup over the current data. Keeps the AI keys already in this browser. */
export async function importBackup(b: unknown) {
  const o = b as { app?: string; local?: Record<string, string>; games?: [IDBValidKey, unknown][] };
  if (o?.app !== 'ratsu' || typeof o.local !== 'object' || !Array.isArray(o.games)) throw new Error('Tiedosto ei ole Ratsun varmuuskopio.');
  const keys = Object.fromEntries(SECRET.map((x) => [x, (settings as unknown as Record<string, unknown>)[x]]));
  for (const k of Object.keys(localStorage)) if (k.startsWith('ratsu.')) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(o.local)) if (k.startsWith('ratsu.')) localStorage.setItem(k, v);
  const st = readJson<Record<string, unknown>>(SKEY, {});
  writeJson(SKEY, { ...st, ...keys });
  await clear(store);
  await setMany(o.games, store);
}

// ---------------------------------------------------------------- sync snapshot

/** Everything that travels between devices (no AI keys). */
export async function takeSnapshot(): Promise<Snap> {
  const local: Record<string, string> = {};
  for (const k of Object.keys(localStorage)) {
    if (!syncable(k)) continue;
    let v = localStorage.getItem(k) ?? '';
    if (k === SKEY) {
      const o = JSON.parse(v);
      for (const x of SECRET) delete o[x];
      v = JSON.stringify(o);
    }
    local[k] = v;
  }
  const games: Record<string, GameRec> = {};
  for (const [k, v] of await entries(store)) if (String(k).startsWith('game:')) games[String(k).slice(5)] = v as GameRec;
  return { app: 'ratsu', v: 2, at: new Date().toISOString(), local, stamps: { ...stamps }, games, deleted: readJson('ratsu.deletedGames', {}) };
}

/** Puts a merged snapshot in place on this device. The AI keys already here are kept. Reload afterwards. */
export async function applySnapshot(s: Snap, mine: Snap) {
  const keys = Object.fromEntries(SECRET.map((x) => [x, (settings as unknown as Record<string, unknown>)[x]]));
  for (const k of Object.keys(localStorage)) if (syncable(k) && !(k in s.local)) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(s.local)) localStorage.setItem(k, v);
  writeJson(SKEY, { ...readJson<Record<string, unknown>>(SKEY, {}), ...keys });
  stamps = { ...s.stamps, [SKEY]: s.stamps[SKEY] ?? 0 };
  localStorage.setItem(STAMPS, JSON.stringify(stamps));
  localStorage.setItem('ratsu.deletedGames', JSON.stringify(s.deleted));
  const put: [IDBValidKey, unknown][] = [];
  for (const [id, g] of Object.entries(s.games)) if (mine.games[id] !== g) put.push(['game:' + id, g]);
  for (const id of Object.keys(mine.games)) if (!s.games[id]) await del('game:' + id, store);
  if (put.length) await setMany(put, store);
  const idx = Object.values(s.games).map((g) => (g as unknown as StoredGame).summary).sort((a, b) => b.analyzedAt - a.analyzedAt);
  await set('index', idx, store);
}

/** "Mitä ajattelit?" notes on own mistakes, by `${gameId}:${ply}`. */
export const moveNotes = createLocalStore<Record<string, string>>('ratsu.notes', {});
