// Short vibration for right / wrong answers. Android only (iOS has no navigator.vibrate); off in Settings.
import { getSettings } from './storage';

export function buzz(kind: 'ok' | 'bad') {
  if (!getSettings().vibrate || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(kind === 'ok' ? 10 : [20, 40, 20]);
  } catch {
    /* blocked until the first touch */
  }
}
