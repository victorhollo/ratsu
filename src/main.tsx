import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { startAutoUpload, syncOnStart } from './lib/sync';
import { installErrorLog } from './lib/errorLog';
import { setNotice } from './lib/notice';
import { loadLang } from './lib/i18n';

installErrorLog();

// iPhone Safari shows :active press effects only when the page listens to touches
document.addEventListener('touchstart', () => {}, { passive: true });

// Pull in what the other devices did first, so nothing on screen changes under the user afterwards.
// the dictionary loads before App's modules run, so their module-level texts are already translated
void Promise.all([syncOnStart(), loadLang()]).then(async ([changed]) => {
  if (changed) return location.reload();
  const { App } = await import('./App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  startAutoUpload();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    const reg = await navigator.serviceWorker.register('./sw.js').catch(() => null);
    if (!reg) return;
    // a new version that finished installing waits; offer it instead of swapping files under a running game
    const offer = (w: ServiceWorker) =>
      setNotice({
        update: () => {
          navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
          w.postMessage('skip');
        },
      });
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => w.state === 'installed' && navigator.serviceWorker.controller && offer(w));
    });
    // check for a new version when the app comes back to the front
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && reg.update().catch(() => {}));
  });
}
