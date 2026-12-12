// Page visibility: engines and timers pause while the app is in the background (battery).
import { useSyncExternalStore } from 'react';

const ls = new Set<() => void>();
export const isHidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => ls.forEach((f) => f()));

/** Called on every hide/show. Returns an unsubscribe function. */
export function onVisibility(f: () => void) {
  ls.add(f);
  return () => void ls.delete(f);
}

/** Resolves at once when visible, otherwise when the page is shown again. */
export function whenVisible(): Promise<void> {
  if (!isHidden()) return Promise.resolve();
  return new Promise((res) => {
    const off = onVisibility(() => {
      if (!isHidden()) {
        off();
        res();
      }
    });
  });
}

export function useVisible() {
  return useSyncExternalStore(onVisibility, () => !isHidden(), () => true);
}
