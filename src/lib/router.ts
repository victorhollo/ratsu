import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));

// One route value for the whole app, so a page change can run inside a single view transition.
let current = read();
const subs = new Set<() => void>();
/** Page identity: the first two path parts (peli/<id>); moving inside the same game does not fade. */
const page = (h: string) => h.split('?')[0].split('/').filter(Boolean).slice(0, 2).join('/');
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// tab bar switches show the new page at once, like a native tab bar (no fade)
let instant = false;
export const switchInstantly = () => {
  instant = true;
  setTimeout(() => (instant = false), 200); // tapping the tab you are on changes nothing
};
window.addEventListener('hashchange', () => {
  const next = read();
  const now = instant;
  instant = false;
  if (next === current) return;
  const swap = () => {
    current = next;
    flushSync(() => subs.forEach((f) => f()));
  };
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (d.startViewTransition && !now && page(next) !== page(current) && !calm() && !document.hidden) d.startViewTransition(swap);
  else swap();
});

export function useRoute(): { path: string[]; query: URLSearchParams } {
  const h = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
  );
  const [p, q = ''] = h.split('?');
  return { path: p.split('/').filter(Boolean), query: new URLSearchParams(q) };
}

export function navigate(to: string) {
  location.hash = '#/' + to.replace(/^\/+/, '');
  window.scrollTo(0, 0);
}

// Plain <a href="#/..."> links and back/forward don't go through navigate(): start new pages from the top too.
let lastPath = read().split('?')[0];
window.addEventListener('hashchange', () => {
  const p = read().split('?')[0];
  if (p !== lastPath) window.scrollTo(0, 0);
  lastPath = p;
});
