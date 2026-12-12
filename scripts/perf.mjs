// Speed and battery meter. Run before and after a change, copy the table to EDISTYMINEN.md.
// Usage: npm run build && node scripts/perf.mjs [--seed=path.json] [--power=saasto|normaali|taysi]
// 1) Page load on a phone-sized screen with 4× slower CPU: downloaded kB (JS), load time, main-thread work.
// 2) CPU seconds used by the whole browser in 15 s on a game page: while visible after browsing 6 moves,
//    with the engine on, and with the engine on while the tab is hidden. Hidden should be ~0.
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync } from 'node:fs';
import { chromiumPath, seedGames, startServer } from './browser.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const seed = JSON.parse(readFileSync(args.seed || new URL('../tests/fixtures/games.json', import.meta.url)));
const game = `peli/${seed[0].summary.id}`;
const PAGES = { etusivu: '', peli: game, tehtavat: 'taktiikka/tehtavat', harjoittele: 'harjoittele', valmentaja: 'valmentaja' };

/** CPU seconds (user + system) of a process and all its children. */
function treeCpu(root) {
  const tick = 100;
  const kids = new Map();
  for (const pid of readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
    try {
      const st = readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' ');
      kids.set(+pid, { ppid: +st[1], cpu: (+st[11] + +st[12]) / tick });
    } catch {}
  }
  let sum = 0;
  const walk = (p) => { sum += kids.get(p)?.cpu ?? 0; for (const [c, v] of kids) if (v.ppid === p) walk(c); };
  walk(root);
  return sum;
}

const { url, stop } = await startServer(4177);
const b = await chromium.launch({ executablePath: chromiumPath() });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
const setup = await ctx.newPage();
await setup.goto(url + '#/asetukset');
await seedGames(setup, seed);
if (args.power) await setup.evaluate((power) => localStorage.setItem('ratsu.settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('ratsu.settings') || '{}'), power })), args.power);
await setup.close();

const rows = [];
for (const [name, route] of Object.entries(PAGES)) {
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  let kb = 0, js = 0;
  cdp.on('Network.loadingFinished', (e) => (kb += e.encodedDataLength / 1024));
  const types = new Map();
  cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type));
  cdp.on('Network.loadingFinished', (e) => types.get(e.requestId) === 'Script' && (js += e.encodedDataLength / 1024));
  const t0 = Date.now();
  await p.goto(`${url}#/${route}`, { waitUntil: 'load' });
  await p.waitForLoadState('networkidle').catch(() => {});
  const ms = Date.now() - t0;
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  rows.push(`| ${name} | ${Math.round(kb)} | ${Math.round(js)} | ${ms} | ${Math.round(m.TaskDuration * 1000)} |`);
  await p.close();
}

// battery: CPU used on a game page
const pid = process.pid; // node + browser + preview server
async function cpuOver(hidden, engine) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 1675, height: 1040 });
  await p.goto(`${url}#/${game}`);
  await p.waitForTimeout(1500);
  await p.getByRole('button', { name: 'Siirrot', exact: true }).first().click();
  await p.waitForTimeout(300);
  if (engine) await p.locator('button[aria-label=Moottori]').first().click({ timeout: 5000 });
  for (let i = 0; i < 6; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); }
  if (hidden) await p.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true });
    Object.defineProperty(document, 'hidden', { get: () => true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.waitForTimeout(1000);
  const c0 = treeCpu(pid);
  await p.waitForTimeout(15000);
  const c = treeCpu(pid) - c0;
  await p.close();
  return c.toFixed(1);
}
const vis = await cpuOver(false, false);
const eng = await cpuOver(false, true);
const hid = await cpuOver(true, true);
await b.close();
stop();

console.log('| Sivu | Ladattu kt | JS kt | Latausaika ms (CPU ×4) | Pääsäikeen työ ms |\n|---|---|---|---|---|');
console.log(rows.join('\n'));
console.log(`\nCPU-sekunnit 15 s aikana pelisivulla: selaus ${vis} s · moottori päällä ${eng} s · moottori päällä ja välilehti piilossa ${hid} s`);
