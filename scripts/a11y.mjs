// Accessibility: axe-core on the main pages, light + dark. Prints serious/critical violations, exit code 1 if any.
// Usage: npm run build && npm run a11y
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { chromiumPath, seedGames, startServer } from './browser.mjs';
const seed = JSON.parse(readFileSync(new URL('../tests/fixtures/games.json', import.meta.url)));
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const pages = ['', 'harjoittele', 'analyysi', `peli/${seed[0].summary.id}`, 'pelaa', 'taktiikka/tehtavat', 'avaukset', 'kertaus', 'saannot', 'tilastot', 'kampanja', 'perusteet/ratsu', 'asetukset', 'valmentaja', 'tietoja', 'tietosuoja'];
const { url, stop } = await startServer(4178);
let n = 0;
const b = await chromium.launch({ executablePath: chromiumPath() });
for (const scheme of ['light', 'dark']) {
  const p = await (await b.newContext({ viewport: { width: 1675, height: 1040 }, colorScheme: scheme })).newPage();
  await p.goto(url + '#/asetukset'); await seedGames(p, seed);
  for (const r of pages) {
    await p.goto(`${url}?r=${Math.random()}#/${r}`); await p.waitForTimeout(1300);
    await p.evaluate(axe);
    const res = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' «' + (n.html || '').slice(0, 70) + '»').join(' || ')} (${v.nodes.length})`));
    n += res.length;
    if (res.length) console.log(`#${scheme} /${r}\n  ` + res.join('\n  '));
  }
}
await b.close(); stop();
console.log(n ? `${n} vakavaa saavutettavuusvirhettä` : 'Saavutettavuus OK');
process.exit(n ? 1 : 0);
