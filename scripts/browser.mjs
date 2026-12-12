// Shared helpers for the browser scripts (ui-check, perf): Chromium path, preview server, seeding.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';

/** Chromium from Playwright's cache (headless shell) or the system preinstall. */
export function chromiumPath() {
  for (const dir of [homedir() + '/.cache/ms-playwright/', '/opt/pw-browsers/']) {
    if (!existsSync(dir)) continue;
    for (const d of readdirSync(dir).filter((d) => d.startsWith('chromium'))) for (const x of readdirSync(dir + d)) {
      for (const bin of ['chrome-headless-shell', 'chrome']) if (existsSync(`${dir}${d}/${x}/${bin}`)) return `${dir}${d}/${x}/${bin}`;
    }
  }
}

/** Serves dist/ with vite preview; resolves to { url, stop }. */
export async function startServer(port) {
  const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'ignore' });
  const url = `http://localhost:${port}/`;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(url)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  return { url, stop: () => server.kill() };
}

/** Replaces the games store with the given games (runs in the page). */
export async function seedGames(page, games) {
  await page.evaluate(async (games) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('ratsu'); r.onupgradeneeded = () => r.result.createObjectStore('games'); r.onsuccess = () => res(r.result); r.onerror = rej; });
    const tx = db.transaction('games', 'readwrite'); const st = tx.objectStore('games');
    st.clear();
    for (const g of games) st.put(g, 'game:' + g.summary.id);
    st.put(games.map((g) => g.summary), 'index');
    await new Promise((r) => (tx.oncomplete = r));
  }, games);
}
