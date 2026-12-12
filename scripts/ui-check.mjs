// UI check: every main page in three sizes, light + dark, seeded + empty data.
// Reports page errors, sideways scroll, clipped text and touch targets under 44 px; saves screenshots.
// Usage: npm run build && node scripts/ui-check.mjs [--quick] [--strict] [--only=home,peli] [--seed=path.json]
// Exit code 1 on page errors or sideways scroll (and with --strict also on clipped text / small targets).
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromiumPath, seedGames, startServer } from './browser.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const OUT = '/tmp/ui-check';
const PORT = 4176;
const seed = JSON.parse(readFileSync(args.seed || new URL('../tests/fixtures/games.json', import.meta.url)));
const firstId = seed[0].summary.id;

const PAGES = {
  home: '', harjoittele: 'harjoittele', analysoi: 'analyysi', peli: `peli/${firstId}`, pelaa: 'pelaa',
  taktiikka: 'taktiikka', tehtavat: 'taktiikka/tehtavat', avaukset: 'avaukset', loppupelit: 'loppupelit',
  strategia: 'strategia', kertaus: 'kertaus', saannot: 'saannot', valmentaja: 'valmentaja', tilastot: 'tilastot',
  kampanja: 'kampanja', perusteet: 'perusteet', perusteet1: 'perusteet/ratsu', saavutukset: 'saavutukset', asetukset: 'asetukset', tietoja: 'tietoja', tietosuoja: 'tietosuoja',
};
const SIZES = args.quick ? [[390, 844, 'm'], [1675, 1040, 'd']] : [[390, 844, 'm'], [1024, 768, 't'], [1675, 1040, 'd']];
const only = args.only ? String(args.only).split(',') : null;

const { url, stop } = await startServer(PORT);

mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: chromiumPath() });
const report = [];
let hard = 0, soft = 0;

for (const data of args.quick ? ['seed'] : ['seed', 'empty']) for (const scheme of args.quick ? ['light'] : ['light', 'dark']) {
  const ctx = await b.newContext({ colorScheme: scheme, hasTouch: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  await p.goto(url + '#/asetukset');
  await seedGames(p, data === 'seed' ? seed : []);
  for (const [name, route] of Object.entries(PAGES)) {
    if (only && !only.includes(name)) continue;
    if (data === 'empty' && name === 'peli') continue;
    for (const [w, h, s] of SIZES) {
      const tag = `${name}-${s}-${scheme}-${data}`;
      errors.length = 0;
      await p.setViewportSize({ width: w, height: h });
      await p.goto(`${url}?r=${Math.random()}#/${route}`);
      await p.waitForTimeout(1200);
      const r = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const over = Math.max(0, document.documentElement.scrollWidth - W);
        const small = [], clip = [];
        // tap area: the element, its wrapping label, or an absolute ::after/::before that widens it
        const hit = (e) => {
          const t = e.matches('input') && e.closest('label') ? e.closest('label') : e;
          const r = t.getBoundingClientRect();
          let h = r.height, w = r.width;
          for (const pe of ['::after', '::before']) {
            const cs = getComputedStyle(t, pe);
            if (cs.content === 'none' || cs.position !== 'absolute') continue;
            const n = (v) => (v.endsWith('px') ? parseFloat(v) : 0);
            h = Math.max(h, r.height - n(cs.top) - n(cs.bottom));
            w = Math.max(w, r.width - n(cs.left) - n(cs.right));
          }
          return { height: h, width: w };
        };
        for (const e of document.querySelectorAll('a,button,input,select,summary,textarea,[role=button]')) {
          if (e.closest('[data-boardid],.board,svg')) continue;
          if (!e.getBoundingClientRect().width || getComputedStyle(e).visibility === 'hidden') continue;
          const b = hit(e);
          if (W < 700 && (b.height < 43.5 || b.width < 43.5)) small.push(`${(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 18)} ${Math.round(b.width)}x${Math.round(b.height)}`);
        }
        for (const e of document.querySelectorAll('main *')) {
          // screen-reader-only text and containers that clip decoration on purpose (data-clip) are fine
          if (e.closest('svg,[data-boardid],.board,[data-clip]') || e.clientWidth <= 1) continue;
          const cs = getComputedStyle(e);
          if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'visible' && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && cs.textOverflow !== 'ellipsis') clip.push((e.textContent || '').trim().slice(0, 24));
        }
        // last clickable element must not hide under the bottom nav once scrolled to the end
        let covered = null;
        const nav = document.querySelector('.bottomnav,nav.tabbar,.tabbar');
        if (nav && getComputedStyle(nav).position === 'fixed') {
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nb = nav.getBoundingClientRect();
          const btns = [...document.querySelectorAll('main button, main a')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = btns[btns.length - 1];
          if (last) { const lb = last.getBoundingClientRect(); if (lb.bottom > nb.top + 2 && lb.top < nb.bottom) covered = (last.textContent || '').trim().slice(0, 24); }
        }
        return { over, small: [...new Set(small)], clip: [...new Set(clip)], covered };
      });
      await p.screenshot({ path: `${OUT}/${tag}.png` });
      const line = { tag, errors: [...errors], ...r };
      report.push(line);
      if (line.errors.length || line.over) hard++;
      if (line.small.length || line.clip.length || line.covered) soft++;
    }
  }
  await ctx.close();
}
await b.close();
stop();

writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
for (const l of report) {
  const bits = [];
  if (l.errors.length) bits.push(`VIRHE ${l.errors[0]}`);
  if (l.over) bits.push(`sivuttain +${l.over}px`);
  if (l.covered) bits.push(`navin alla: ${l.covered}`);
  if (l.clip.length) bits.push(`leikattu ${l.clip.length}: ${l.clip.slice(0, 2).join(' | ')}`);
  if (l.small.length) bits.push(`pieniä ${l.small.length}: ${l.small.slice(0, 3).join(', ')}`);
  if (bits.length) console.log(`${l.tag}: ${bits.join(' · ')}`);
}
console.log(`\n${report.length} näkymää · ${hard} vakavaa · ${soft} varoitusta · kuvat ${OUT}`);
process.exit(hard || (args.strict && soft) ? 1 : 0);
