import { useSyncExternalStore } from 'react';

const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));

export function useRoute(): { path: string[]; query: URLSearchParams } {
  const h = useSyncExternalStore(
    (f) => {
      window.addEventListener('hashchange', f);
      return () => window.removeEventListener('hashchange', f);
    },
    read,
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
