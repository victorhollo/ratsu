// Board sounds: recorded wooden pieces (src/sounds), decoded once and played without delay.
import { useEffect, useRef } from 'react';
import { buzz } from './haptic';
import { getSettings } from './storage';

const files = import.meta.glob<string>('../sounds/*.mp3', { eager: true, query: '?url', import: 'default' });

export type Sound = 'move' | 'capture' | 'castle' | 'check' | 'promote' | 'end' | 'success' | 'error';
/** Several takes of the common sounds: the same click over and over sounds like a machine. */
const TAKES: Record<Sound, string[]> = {
  move: ['move1', 'move2', 'move3'],
  capture: ['capture1', 'capture2'],
  castle: ['castle'],
  check: ['check'],
  promote: ['promote'],
  end: ['end'],
  success: ['success'],
  error: ['error'],
};
/** These answer a move that is being heard at the same moment, so they come right after it (s). */
const AFTER: Partial<Record<Sound, number>> = { success: 0.11, error: 0.1 };

let ctx: AudioContext | null = null;
let last: { kind: Sound; take: string; t: number } = { kind: 'move', take: '', t: -1e9 };
const buffers = new Map<string, AudioBuffer>();

const raw = new Map<string, Promise<ArrayBuffer>>();
const decoding = new Set<string>();

/** Download the sounds (again, if it failed the last time). */
function download() {
  for (const [path, url] of Object.entries(files)) {
    const name = path.slice(path.lastIndexOf('/') + 1, -4);
    if (raw.has(name)) continue;
    const r = fetch(url).then((x) => (x.ok ? x.arrayBuffer() : Promise.reject(new Error(`${x.status}`))));
    raw.set(name, r);
    r.catch(() => raw.delete(name));
  }
}

function load(c: AudioContext) {
  download();
  for (const [name, r] of raw) {
    if (decoding.has(name)) continue;
    decoding.add(name);
    // the callback form also works in older Safaris
    r.then((b) => new Promise<AudioBuffer>((ok, no) => void c.decodeAudioData(b, ok, no)))
      .then((b) => buffers.set(name, b))
      .catch(() => {
        // offline before the first load: the next touch tries again
        raw.delete(name);
        decoding.delete(name);
      });
  }
}

/** Browsers only let sound start from a touch, and iOS stops it again after a call or a locked screen. */
function unlock() {
  if (!getSettings().sound) return;
  try {
    if (!ctx) {
      // mix with music instead of pausing it
      const session = (navigator as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'ambient';
      ctx = new AudioContext({ latencyHint: 'interactive' });
    }
    if (buffers.size < Object.keys(files).length) load(ctx);
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  } catch {
    /* audio not available */
  }
}
// downloaded ahead once the page is up, so that the very first move is heard too
if (getSettings().sound) window.addEventListener('load', () => setTimeout(download, 300), { once: true });
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, unlock, { capture: true, passive: true });

export function playMoveSound(kind: Sound = 'move') {
  if (kind === 'error') buzz('bad');
  if (!getSettings().sound) return;
  const now = performance.now();
  // a mate or a promotion already ends in a melody of its own
  if (kind === 'success' && (last.kind === 'end' || last.kind === 'promote') && now - last.t < 600) return;
  const takes = TAKES[kind];
  const fresh = takes.filter((t) => t !== last.take);
  const take = fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : takes[0];
  last = { kind, take, t: now };
  const c = ctx;
  if (!c) return;
  const play = () => {
    const b = buffers.get(take);
    // too late is worse than silent
    if (!b || performance.now() - now > 200) return;
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = b;
    g.gain.value = takes.length > 1 ? 0.88 + Math.random() * 0.12 : 1;
    s.connect(g).connect(c.destination);
    s.start(c.currentTime + (AFTER[kind] ?? 0));
  };
  if (c.state === 'running') play();
  else c.resume().then(play, () => {});
}

let heard = ''; // position whose move was just played aloud

/** The sound of a played move, read from its notation. `fen`: the position after it, so that useStepSound stays quiet. */
export function playSan(san: string, fen = '') {
  heard = fen;
  playMoveSound(
    san.includes('#') ? 'end' : san.includes('=') ? 'promote' : san.includes('+') ? 'check' : san.startsWith('O-O') ? 'castle' : san.includes('x') ? 'capture' : 'move',
  );
}

/** Sounds for browsing a game: `n` moves played, `san` the last of them. Moves made on the board have already been heard. */
export function useStepSound(fen: string, n: number, san?: string) {
  const prev = useRef({ fen, n });
  useEffect(() => {
    const p = prev.current;
    if (p.fen === fen) return;
    prev.current = { fen, n };
    const silent = heard === fen;
    heard = '';
    if (silent || (!n && !p.n)) return;
    if (n >= p.n && san) playSan(san);
    else playMoveSound('move');
  }, [fen, n, san]);
}
