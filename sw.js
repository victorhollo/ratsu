// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-O7XJ9AMR.js":"afc45126e99f","assets/Board-DbqZJoXB.js":"8612f9b09976","assets/Campaign-C6KMW3DK.js":"fc3983729fdf","assets/Coach-Tlt63fTr.js":"78ecf3c0df63","assets/CoachChat-D-xMx0nB.js":"45cfcfac377d","assets/Coords-DfTjbxvC.js":"bca8b468cccc","assets/Endgames-BdaWFGye.js":"bb94bbf0a995","assets/EngineLines-DrjCvbC0.js":"2fbfc9c409bc","assets/FreeBoard-4lLmV0ZA.js":"b14b5bdab135","assets/Gambits-Dnu5aSjP.js":"a4173937b5d0","assets/Guess-lMkJS000.js":"0b6018f56d2c","assets/Kertaus-eFK0EwDO.js":"7ba4618b12d3","assets/Material-CixIFW5f.js":"bf88a6ffb3f5","assets/Motivation-DXhsghBs.js":"52a8820d8de5","assets/MoveList-BMO8Ax52.js":"ea6aa90e090c","assets/Openings-DOMnt3_G.js":"0a4d86710853","assets/Play-BKkBcLzm.js":"26a859431a2b","assets/Practice-TK6PqgiJ.js":"e9dfe1a4f18c","assets/PrintSheet-BsKiN5JE.js":"17b58b4ddacd","assets/PuzzleSolver-Bw0dVow7.js":"70bb96d91662","assets/Quiz-DEqBsCBq.js":"55298fac6350","assets/RepBuilder-CansDPmn.js":"12322e4d57e4","assets/Repertoire-DQDE4zBM.js":"6b7ca3c28278","assets/Review-ecjZKyly.js":"998767687c05","assets/Rules-pEurg1Vp.js":"b9458780ce18","assets/Settings-uHRm8DRD.js":"c809e236b74e","assets/Stats-DerM-W5D.js":"aae62816f128","assets/Strategy-DDh3m73h.js":"6761c110f4c7","assets/Tactics-ruVtmnQh.js":"f0a64e0a8b09","assets/Tree-lo7gnEOR.js":"c70bb0c9a229","assets/Vision-Bom6yr3K.js":"16fe1b953493","assets/ai-CnUheFxf.js":"83b85901e4fe","assets/calc-D_Xkvty4.js":"ac14e3732644","assets/campaign-DomghiZz.js":"79c546812cce","assets/courses-CFZmVJzh.js":"1e7dea2e34e9","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CJBy9T-Z.js":"274c32c242e4","assets/index-DO1ozprx.css":"8d506e81cc93","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BnB7LGjZ.js":"fd24949dbf2d","assets/motivation-liZwH6Fx.js":"81e73bcb76f3","assets/node.browser-BYyTpar-.js":"341cc7c4d44e","assets/node.browser-CtRefFGA.js":"e0ae5043132f","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-BQWPCP-k.js":"bbc3739f3332","assets/reviewKeys-BqNlNM7G.js":"73f45c70ee11","assets/sdk-C10HrcpG.js":"9170cc268c73","assets/share-COAYBCHG.js":"69cb024b61c4","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-Bd4DE3Y0.js":"a93db8e3ba12","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"064bcf449012","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "f48e52b466";
const CACHE = 'ratsu-' + VERSION;
const scope = new URL(self.registration.scope);
const abs = (p) => new URL(p, scope).href;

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
      await Promise.all(
        Object.entries(FILES).map(async ([p, h]) => {
          if (old && oldFiles[p] === h) {
            const hit = await old.match(abs(p));
            if (hit) return cache.put(abs(p), hit);
          }
          const res = await fetch(abs(p), { cache: 'reload' });
          if (res.ok) await cache.put(abs(p), res);
        }),
      );
      await cache.put(abs('__files'), new Response(JSON.stringify(FILES)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('ratsu') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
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
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) cache.put(key, res.clone());
      return res;
    })(),
  );
});
