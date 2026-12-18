// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-B-NJLQE0.js":"3f2bdfb43e7a","assets/Achievements-n7ustppj.js":"ce95b83ca968","assets/App-DgEs5cSD.js":"4fed956e615e","assets/Basics-BqGfFynT.js":"a2aebe0078ea","assets/Board-DIVGJxXh.js":"34eb0484e47b","assets/Brilliants-PUaK4JJ2.js":"1b87736bdda3","assets/Campaign-DCrP_DFt.js":"6604b4ea7f58","assets/Coach-Dq632rRO.js":"21bdab975d3e","assets/CoachChat-hi_6xhJX.js":"238f9979562e","assets/Coords-DDmb4HBD.js":"029d171728be","assets/Endgames-Df8Ej3GT.js":"f9cd9d0f52b2","assets/EngineLines-Bml2Y5Ol.js":"7d6a7ea2a42b","assets/FreeBoard-B5S6RK8c.js":"1df01a5c8186","assets/Gambits-xnbH2N6X.js":"457a885d4701","assets/Gloss-DR_N7kNw.js":"c9552bdc15a5","assets/Guess-BYMMn-3V.js":"8e7b9523624f","assets/Kertaus-BlC8gVcH.js":"e263418b0f29","assets/Material-Ue-MVYSq.js":"78279456833a","assets/Motivation-Dwu8wmTz.js":"9501cf227a18","assets/MoveList-BgDf72FJ.js":"84f973134ab6","assets/Openings-DfwVGXt3.js":"cb1edcd64256","assets/Play-BX7B4LUk.js":"daa0ec60d569","assets/Practice-CIIX9ZAU.js":"09c9abf6ffd5","assets/PrintSheet-DsxMOlXs.js":"d0e3a0219154","assets/PuzzleSolver-CCXTGeHk.js":"df07418af1df","assets/Quiz-C6zcRspy.js":"e386fab35986","assets/RepBuilder-BzPQpioD.js":"4d02ec2628e1","assets/Repertoire-Cy-B56w9.js":"28a611704b1a","assets/Review-Bgxefa6Z.js":"8c43aa0dc4de","assets/Rules-DTI2Ym9Q.js":"ee87c813e757","assets/Settings-BIzlutOc.js":"42e85d5eaf0d","assets/Stats-BFBLsNzn.js":"44ef9472a01f","assets/Strategy-DpMI2XKq.js":"22ed75a99167","assets/Tactics-Dgmbzh_w.js":"d7232a3f4d03","assets/Tree-CIAnLuv1.js":"7797995f4192","assets/Vision-Dk31gRfy.js":"2e9325685678","assets/ai-BHM_YIRP.js":"d2369c54fe58","assets/calc-Dc5kxPmP.js":"0d841cf563e4","assets/courses-2mJ8r80c.js":"bc348faac27a","assets/en-DHX2T_6a.js":"b3e951a96d9c","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BT1URa4e.css":"fd8e8d2c0cb1","assets/index-BqgogCuQ.js":"e0ca9e9808aa","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-y-4KgVsO.js":"15863b3b31cd","assets/motivation-yfFWVUkr.js":"82c5ccf90fa5","assets/node.browser-BREX9jRm.js":"b87067339221","assets/node.browser-CDRUdqM-.js":"a88406b5850c","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-CAwHsRCR.js":"257fe8b3d812","assets/reviewKeys-CBH-J7CX.js":"e1ffca5ef9aa","assets/sdk-CnYyimVl.js":"f6c35cf04458","assets/share-CwkaAvwn.js":"3f01e9370af0","assets/sound-C_SHP7Ck.js":"c6b86a2b9c61","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DLP-4k00.js":"58eb296659b0","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"d5d1605fda7f","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "e3d626797a";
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
