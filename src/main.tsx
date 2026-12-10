import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import { startAutoUpload, syncOnStart } from './lib/sync';
import { installErrorLog } from './lib/errorLog';

installErrorLog();

// Pull in what the other devices did first, so nothing on screen changes under the user afterwards.
void syncOnStart().then((changed) => {
  if (changed) return location.reload();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  startAutoUpload();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
