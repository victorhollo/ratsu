// Pure merge of two Ratsu snapshots (this device + the copy in the cloud). No browser APIs here.

export interface Snap {
  app: 'ratsu';
  v: 2;
  at: string;
  /** localStorage values (ratsu.* keys, AI keys removed). */
  local: Record<string, string>;
  /** When each local key last changed (ms). A key without a stamp is older than any stamped one. */
  stamps: Record<string, number>;
  /** IndexedDB game records by id. */
  games: Record<string, GameRec>;
  /** Deleted game ids → when they were deleted. */
  deleted: Record<string, number>;
}
export interface GameRec {
  summary: { id: string; analyzedAt: number };
  analysis: { version?: number };
  [k: string]: unknown;
}

/** Keys that belong to one device only and never travel. */
export const DEVICE_KEYS = new Set(['ratsu.stamps', 'ratsu.analysisVersion', 'ratsu.newGames', 'ratsu.sync', 'ratsu.syncToken', 'ratsu.look', 'ratsu.deletedGames', 'ratsu.aiCache']);
export const syncable = (k: string) => k.startsWith('ratsu.') && !DEVICE_KEYS.has(k);

const newerGame = (a: GameRec, b: GameRec) => {
  const va = a.analysis?.version ?? 1, vb = b.analysis?.version ?? 1;
  if (va !== vb) return va > vb ? a : b;
  return (b.summary?.analyzedAt ?? 0) > (a.summary?.analyzedAt ?? 0) ? b : a;
};

/** Newest value of every key wins; games are joined, minus the ones deleted after they were analysed. `a` wins ties. */
export function mergeSnaps(a: Snap, b: Snap): Snap {
  const local: Record<string, string> = {};
  const stamps: Record<string, number> = {};
  for (const k of new Set([...Object.keys(a.local), ...Object.keys(b.local)])) {
    if (!syncable(k)) continue;
    const ta = k in a.local ? (a.stamps[k] ?? 0) : -1;
    const tb = k in b.local ? (b.stamps[k] ?? 0) : -1;
    const fromB = tb > ta;
    local[k] = fromB ? b.local[k] : a.local[k];
    const t = fromB ? tb : ta;
    if (t > 0) stamps[k] = t;
  }
  const deleted: Record<string, number> = { ...a.deleted };
  for (const [id, t] of Object.entries(b.deleted)) deleted[id] = Math.max(deleted[id] ?? 0, t);
  const games: Record<string, GameRec> = {};
  for (const id of new Set([...Object.keys(a.games), ...Object.keys(b.games)])) {
    const g = a.games[id] && b.games[id] ? newerGame(a.games[id], b.games[id]) : a.games[id] ?? b.games[id];
    if (deleted[id] && deleted[id] >= (g.summary?.analyzedAt ?? 0)) continue;
    games[id] = g;
  }
  for (const id of Object.keys(deleted)) if (games[id]) delete deleted[id];
  return { app: 'ratsu', v: 2, at: new Date().toISOString(), local, stamps, games, deleted };
}

/** Did the merge bring anything this device doesn't have yet? */
export function changedFor(mine: Snap, merged: Snap): boolean {
  const lk = Object.keys(merged.local);
  if (lk.length !== Object.keys(mine.local).filter(syncable).length) return true;
  if (lk.some((k) => merged.local[k] !== mine.local[k])) return true;
  const gk = Object.keys(merged.games);
  if (gk.length !== Object.keys(mine.games).length) return true;
  return gk.some((id) => merged.games[id] !== mine.games[id]);
}
