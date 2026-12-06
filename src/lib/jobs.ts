// Background analysis job that survives page navigation.
import { useSyncExternalStore } from 'react';
import { analyzeGame } from './analysis';
import { detectUserColor, gameId, saveGame, type GameSummary } from './storage';
import type { Color } from './chessutil';

export interface Job {
  id: string;
  label: string;
  done: number;
  total: number;
  startedAt: number;
  error?: string;
  finished?: boolean;
}

let job: Job | null = null;
let ctrl: AbortController | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function useJob(): Job | null {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => job,
  );
}

export function cancelJob() {
  ctrl?.abort();
  job = null;
  emit();
}

export async function runAnalysis(
  pgn: string,
  depth: number,
  extra: { userColor?: Color; source?: string; url?: string; ref?: { w: number; b: number } } = {},
): Promise<string> {
  ctrl?.abort();
  ctrl = new AbortController();
  const id = gameId(pgn);
  job = { id, label: 'Analysoidaan…', done: 0, total: 0, startedAt: Date.now() };
  emit();
  try {
    const a = await analyzeGame(
      pgn,
      depth,
      (done, total) => {
        job = { ...job!, done, total };
        emit();
      },
      ctrl.signal,
    );
    const summary: GameSummary = {
      id,
      white: a.meta.white,
      black: a.meta.black,
      whiteElo: a.meta.whiteElo,
      blackElo: a.meta.blackElo,
      result: a.meta.result,
      date: a.meta.date,
      accW: a.accuracy.w,
      accB: a.accuracy.b,
      userColor: extra.userColor ?? detectUserColor(a.meta.white, a.meta.black),
      opening: a.opening?.name,
      analyzedAt: Date.now(),
      depth,
      moves: a.plies.length,
      source: extra.source,
      url: extra.url ?? a.meta.url,
      refAcc: extra.ref,
    };
    await saveGame({ summary, pgn, analysis: a });
    job = { ...job!, finished: true };
    emit();
    return id;
  } catch (e) {
    const aborted = e instanceof DOMException && e.name === 'AbortError';
    job = aborted ? null : { ...job!, error: e instanceof Error ? e.message : String(e) };
    emit();
    throw e;
  }
}

// ---- batch: analyse several games one after another -------------------------

export interface BatchState {
  i: number;
  n: number;
  done: number;
}
let batch: BatchState | null = null;
let batchCancel = false;
const bsubs = new Set<() => void>();
const bemit = () => bsubs.forEach((f) => f());

export function useBatch(): BatchState | null {
  return useSyncExternalStore(
    (f) => {
      bsubs.add(f);
      return () => bsubs.delete(f);
    },
    () => batch,
  );
}

export function cancelBatch() {
  batchCancel = true;
  cancelJob();
}

export async function runBatch(items: { pgn: string; userColor?: Color; source?: string; url?: string; ref?: { w: number; b: number } }[], depth: number) {
  batchCancel = false;
  batch = { i: 0, n: items.length, done: 0 };
  bemit();
  for (let i = 0; i < items.length && !batchCancel; i++) {
    batch = { ...batch, i: i + 1 };
    bemit();
    const it = items[i];
    try {
      await runAnalysis(it.pgn, depth, { userColor: it.userColor, source: it.source, url: it.url, ref: it.ref });
      batch = { ...batch, done: batch.done + 1 };
    } catch (e) {
      // cancelled, or the user started another analysis that took over the engine: stop the batch
      if (batchCancel || (e instanceof DOMException && e.name === 'AbortError')) break;
    }
  }
  // don't wipe a single analysis the user started meanwhile
  const mine = new Set(items.map((it) => gameId(it.pgn)));
  if (job && mine.has(job.id)) job = null;
  emit();
  batch = null;
  bemit();
}
