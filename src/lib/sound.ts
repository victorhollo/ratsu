import { getSettings } from './storage';

let ctx: AudioContext | null = null;

/** Short synthesized click for moves (no audio files needed). */
export function playMoveSound(kind: 'move' | 'capture' | 'check' | 'error' | 'success' = 'move') {
  if (!getSettings().sound) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const freq = { move: 420, capture: 300, check: 620, error: 180, success: 760 }[kind];
    o.type = kind === 'error' ? 'sawtooth' : 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (kind === 'success') o.frequency.linearRampToValueAtTime(freq * 1.5, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'success' ? 0.25 : 0.09));
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.3);
  } catch {
    /* audio not available */
  }
}
