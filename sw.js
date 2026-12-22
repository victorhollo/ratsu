// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-DrsQivdX.js":"292eca35d9eb","assets/Achievements-DaNcvY2Q.js":"13a3060e80e4","assets/App-B-gZ1rDb.js":"47ac93a3c556","assets/Basics-CQa4f_1f.js":"6019e96b969d","assets/Board-BBsDlmcY.js":"12dacf514c53","assets/Brilliants-BBtY-AZM.js":"90c4ffaf3254","assets/Campaign-DGy4oglL.js":"703285c4089a","assets/Coach-DH8UczZc.js":"17ffa15aea09","assets/CoachChat-zl8mGVig.js":"b3e6055e33df","assets/Coords-DNEnB0Hr.js":"abdd603e2185","assets/Endgames-OgNDI9NN.js":"a36ef6e0521f","assets/EngineLines-91KpUOW-.js":"c61574902de3","assets/FreeBoard-ByLF-0e3.js":"e4aeefd7b5d3","assets/Gambits-ZDe22neB.js":"2664952d1342","assets/Gloss-Bb8drnte.js":"ad350399ea96","assets/Guess-BFWWoAyK.js":"74ce48eb80a4","assets/Kertaus-BFKeo1WD.js":"64dd68ac8f00","assets/Material-BOLudA7G.js":"da991dabff96","assets/Motivation-BLLJeBTJ.js":"756e5b4802d6","assets/MoveList-D6Bw_w-I.js":"91679680d7da","assets/Openings-DWX6BxyV.js":"ea90b77e5b63","assets/Play-Ds-hT70A.js":"02762c67634b","assets/Practice-CG_Tt2eI.js":"1dff4cb1f2e4","assets/PrintSheet-CFko7nYW.js":"16d4eae59776","assets/PuzzleSolver-cMg-l1s8.js":"e4b5c2ed8d1d","assets/Quiz-BAvWafD1.js":"978387cca3cd","assets/RepBuilder-DvCKJQDF.js":"19360314dff7","assets/Repertoire-BmsGn6CH.js":"a3560fa674bb","assets/Review-iLBAgNzR.js":"72d0f65ad8ba","assets/Rules-AND99xje.js":"69bc70983bbc","assets/Settings-CZKn-HjY.js":"bc819bc9e751","assets/Stats-Do3QZtUw.js":"708224e9930e","assets/Strategy-Cr0OgzDJ.js":"e66685d875ba","assets/Tactics-DZBr75e1.js":"2de1f63708ec","assets/Tree-ClsSdqEp.js":"019547d6b74f","assets/Vision-B15T63J1.js":"1772143f7737","assets/ai-CgKP6e8Q.js":"966db595a880","assets/calc-HtWZrIXr.js":"02d0d7c0314c","assets/courses-5gNYGO7m.js":"5ffa392839d9","assets/en-DOW9zJNN.js":"11691500ad02","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-BqYVxa02.js":"dba23df08f9d","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-AYr8xIhH.css":"a9ff6f61da77","assets/index-vpHDAZeu.js":"04ee847237d7","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BpxVcohF.js":"5a121035fec2","assets/motivation-B0OwfgZB.js":"def1c4ba6145","assets/node.browser-C_txyFyv.js":"53261c0dd4a6","assets/node.browser-DnRib1fR.js":"ceaacfc33a2a","assets/openingCourses-DP2gWQ4J.js":"bfd5302429d5","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-BkTcwKkY.js":"b776473aad30","assets/reviewKeys-Chxd0TSl.js":"b8c8598fef94","assets/sdk-CIEnteqy.js":"4e456d729fd4","assets/share-Cz0M8xY7.js":"a00cb993a995","assets/sound-CqlMgj5K.js":"dcef2fc23a87","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-D7ot4f7_.js":"c875bbda6ae5","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"fb48c46082a6","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "53291fddfc";
const CACHE = 'ratsu-' + VERSION;
const scope = new URL(self.registration.scope);
const abs = (p) => new URL(p, scope).href;
let healing = false;

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const olds = (await caches.keys()).filter((k) => k.startsWith('ratsu-') && k !== CACHE);
      let oldFiles = {};
      let old = null;
      for (const k of olds) {
        const c = await caches.open(k);
        const m = await c.match(abs('__files'));
        if (m) { oldFiles = await m.json(); old = c; break; }
      }
      // every file is checked against its build hash: a server that once sent empty files left phones with a blank app
      let broken = false;
      await Promise.all(
        Object.entries(FILES).map(async ([p, h]) => {
          if (old && oldFiles[p] === h) {
            const hit = await old.match(abs(p));
            if (hit && (await same(hit, h))) return cache.put(abs(p), hit);
            if (hit) broken = true;
          }
          for (let i = 0; i < 3; i++) {
            const res = await fetch(abs(p), { cache: 'reload' }).catch(() => null);
            if (res && res.ok && (await same(res, h))) return cache.put(abs(p), res);
          }
        }),
      );
      // the old copy was damaged, so the running app may be a blank page that cannot show the update button
      if (broken) {
        healing = true;
        self.skipWaiting();
      }
      await cache.put(abs('__files'), new Response(JSON.stringify(FILES)));
      // an update waits until the user presses "Päivitä", so it never lands in the middle of a game
    })(),
  );
});

async function same(res, h) {
  const buf = await res.clone().arrayBuffer();
  const d = await crypto.subtle.digest('SHA-1', buf);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12) === h;
}

self.addEventListener('message', (e) => {
  if (e.data === 'skip') self.skipWaiting();
});

self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('ratsu') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
      // open windows were showing the damaged copy: load them again from the repaired files
      if (healing) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
    })(),
  ),
);

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (e.request.mode === 'navigate') {
        try {
          const res = await fetch(e.request);
          if (res.ok) cache.put(abs('index.html'), res.clone());
          return res;
        } catch (err) {
          return (await cache.match(abs('index.html'))) || Promise.reject(err);
        }
      }
      const key = url.origin + url.pathname;
      const hit = await cache.match(key);
      if (hit && hit.headers.get('content-length') !== '0') return hit;
      const res = await fetch(e.request);
      if (res.ok && res.headers.get('content-length') !== '0') cache.put(key, res.clone());
      return res;
    })(),
  );
});
