// Sync between devices through the user's own Google Drive (hidden app folder that only Ratsu can see).
import { applySnapshot, createLocalStore, onDataChange, takeSnapshot } from './storage';
import { changedFor, mergeSnaps, type Snap } from './syncMerge';

/** OAuth client id (public, not a secret). Empty = sync is not offered. */
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const FILE = 'ratsu-sync.json.gz';

export interface SyncState {
  on: boolean; // the user has signed in on this device
  last?: number; // last successful sync
  error?: string;
  busy?: boolean;
}
export const syncState = createLocalStore<SyncState>('ratsu.sync', { on: false });
const token = createLocalStore<{ t: string; exp: number } | null>('ratsu.syncToken', null);
const validToken = () => {
  const x = token.get();
  return x && x.exp > Date.now() + 60_000 ? x.t : null;
};
export const canAutoSync = () => syncState.get().on && !!validToken();

// ------------------------------------------------ Google sign-in (Google Identity Services)

type TokenResp = { access_token?: string; expires_in?: number; error?: string };
let gis: Promise<void> | null = null;
function loadGis() {
  gis ??= new Promise<void>((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => res();
    s.onerror = () => {
      gis = null;
      rej(new Error('Googlen kirjautumista ei saatu ladattua. Tarkista verkkoyhteys.'));
    };
    document.head.appendChild(s);
  });
  return gis;
}

/** Opens Google's sign-in (needs a click). Resolves with an access token. */
async function signIn(): Promise<string> {
  await loadGis();
  return new Promise((res, rej) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = (window as any).google;
    const client = g.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: SCOPE,
      prompt: syncState.get().on ? '' : 'consent',
      callback: (r: TokenResp) => {
        if (!r.access_token) return rej(new Error(r.error === 'access_denied' ? 'Kirjautuminen peruttiin.' : 'Kirjautuminen ei onnistunut.'));
        token.set({ t: r.access_token, exp: Date.now() + (r.expires_in ?? 3600) * 1000 });
        res(r.access_token);
      },
      error_callback: () => rej(new Error('Kirjautumisikkuna suljettiin.')),
    });
    client.requestAccessToken();
  });
}

// ------------------------------------------------ Drive

async function drive(t: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${t}` } });
  if (r.status === 401) {
    token.set(null);
    throw new Error('Kirjautuminen vanheni. Paina Synkronoi uudelleen.');
  }
  if (!r.ok) throw new Error(`Google Drive vastasi virheellä ${r.status}.`);
  return r;
}

async function gz(s: string): Promise<Blob> {
  return new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
async function gunzip(b: Blob): Promise<string> {
  return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();
}

async function findFile(t: string): Promise<string | null> {
  const q = encodeURIComponent(`name='${FILE}'`);
  const r = await drive(t, `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id)`);
  const j = (await r.json()) as { files: { id: string }[] };
  return j.files[0]?.id ?? null;
}

async function download(t: string, id: string): Promise<Snap | null> {
  const r = await drive(t, `https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
  try {
    const s = JSON.parse(await gunzip(await r.blob())) as Snap;
    return s.app === 'ratsu' && s.v === 2 ? s : null;
  } catch {
    return null;
  }
}

async function upload(t: string, id: string | null, s: Snap) {
  const meta = id ? {} : { name: FILE, parents: ['appDataFolder'] };
  const body = new FormData();
  body.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
  body.append('file', await gz(JSON.stringify(s)), FILE);
  const url = id
    ? `https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=multipart`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
  await drive(t, url, { method: id ? 'PATCH' : 'POST', body });
}

// ------------------------------------------------ sync

let running: Promise<boolean> | null = null;
let dirty = false;
/** A start-up sync may only change this device's data while the app is not on screen yet. */
let startDeadline = 0;

/**
 * Joins this device's data with the cloud copy and saves the result to both.
 * `interactive`: may open Google's sign-in (only from a click). Returns true if this device got new data (reload to show it).
 */
export function syncNow(interactive: boolean, applyHere = true): Promise<boolean> {
  running ??= (async () => {
    syncState.set((s) => ({ ...s, busy: true, error: undefined }));
    try {
      const t = validToken() ?? (interactive ? await signIn() : null);
      if (!t) throw new Error('Kirjaudu uudelleen painamalla Synkronoi.');
      const mine = await takeSnapshot();
      dirty = false;
      const id = await findFile(t);
      const cloud = id ? await download(t, id) : null;
      const merged = cloud ? mergeSnaps(mine, cloud) : mine;
      await upload(t, id, merged);
      const changed = applyHere && (interactive || Date.now() < startDeadline) && changedFor(mine, merged);
      if (changed) await applySnapshot(merged, mine);
      syncState.set({ on: true, last: Date.now() });
      return changed;
    } catch (e) {
      syncState.set((s) => ({ ...s, busy: false, error: e instanceof Error ? e.message : String(e) }));
      return false;
    } finally {
      running = null;
    }
  })();
  return running;
}

export function signOut() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = token.get()?.t, g = (window as any).google;
  if (t && g) g.accounts.oauth2.revoke(t, () => {});
  token.set(null);
  syncState.set({ on: false });
}

/** At start-up (before the app shows anything): pull the other devices' changes in if the sign-in is still valid. */
export async function syncOnStart(): Promise<boolean> {
  if (!GOOGLE_CLIENT_ID || !canAutoSync()) return false;
  startDeadline = Date.now() + 5000;
  return Promise.race([syncNow(false), new Promise<boolean>((r) => setTimeout(() => r(false), 5000))]);
}

/** While the app is open, send changes to the cloud a little after they happen. Data from elsewhere waits for the next start. */
export function startAutoUpload() {
  if (!GOOGLE_CLIENT_ID) return;
  let timer = 0;
  onDataChange(() => {
    dirty = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => dirty && canAutoSync() && void syncNow(false, false), 60_000);
  });
  window.addEventListener('pagehide', () => dirty && canAutoSync() && void syncNow(false, false));
}
