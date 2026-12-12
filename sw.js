// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BLzGxeKW.js":"375e05dc822a","assets/Achievements-BKaFBVC-.js":"36105970bfa9","assets/App-Ccv2mpFh.js":"26ca01479cf0","assets/Basics-2A6w7mng.js":"1a88e4cee7ce","assets/Board-DkGM2_kl.js":"041a457499de","assets/Campaign-DZLhlJdU.js":"ca745b718092","assets/Coach-C5El5Djk.js":"5416547b204a","assets/CoachChat-C1UOiVCw.js":"6fd7ce00180c","assets/Coords-DJsBkkRR.js":"9f22a21c260f","assets/Endgames-BHi23JzV.js":"f56732c69c66","assets/EngineLines-BnRur-fO.js":"d2606ce16292","assets/FreeBoard-BXyj9OKG.js":"3e5d361e3ef0","assets/Gambits-Caz097tL.js":"53705805f623","assets/Gloss-DF-2_AIp.js":"80ab1a0baee9","assets/Guess-CqUGYhVp.js":"e594a4e41dad","assets/Kertaus-BkKUsOGb.js":"92b1ef0306c4","assets/Material-B3Cdm6X1.js":"7667b8cbe5f5","assets/Motivation-BxN4q8_6.js":"6beb162067d4","assets/MoveList-u8RaOjse.js":"019890103387","assets/Openings-nh-8sdeg.js":"516d19f67e75","assets/Play-iBLKf6iL.js":"d3658340eb61","assets/Practice-D5c8z1Qs.js":"183d5951ade8","assets/PrintSheet-BliGjqLb.js":"da1d887f8a29","assets/PuzzleSolver-CWYwcr5s.js":"5919d32c304e","assets/Quiz-NbGfwE7G.js":"79499684af05","assets/RepBuilder-Bl66l1XT.js":"a2d480a33002","assets/Repertoire-Bt-p2S72.js":"8d8f05028bc0","assets/Review-i2nNbCdL.js":"9d5bd8c34651","assets/Rules-DTlzg74u.js":"d9d1b317452f","assets/Settings-DKt0E4w8.js":"7178b75e8821","assets/Stats-cKMnGvYf.js":"ea99d79a91f9","assets/Strategy-BfbaAHH7.js":"39ff795da249","assets/Tactics-Ch-JWwwT.js":"eccb6ad2fd5c","assets/Tree-BnZfd7q1.js":"ee6b5481b6d2","assets/Vision-D_ESksOr.js":"a9c63ca6d110","assets/ai-CSNcUGMY.js":"68e08e1ec748","assets/calc-CFEGGpQA.js":"ad7a0b1021a8","assets/courses-CDYdwEJI.js":"75ca0c82a43c","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-B7BAQjb2.js":"96535faede5f","assets/index-pgJcS-j0.css":"da534ab98ab2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BsaZWRRt.js":"49270f168db1","assets/motivation-t0u0YFRZ.js":"ce5495f5631f","assets/node.browser-CKSyQMFm.js":"2b3729268cf8","assets/node.browser-Cd_Iepj7.js":"1c198f254265","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-iAGjJHMs.js":"397b7c429555","assets/reviewKeys-BIXptBrO.js":"ae71bd14c890","assets/sdk-zVzuDMK3.js":"b7890c52074b","assets/share-CRaNBq18.js":"82f68a4107ec","assets/sound-BF0jIIFW.js":"076df956cf5b","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BtMlYL87.js":"961814af41f8","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"c9cf91486f4f","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "0aa79fd09a";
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
      // an update waits until the user presses "Päivitä", so it never lands in the middle of a game
    })(),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'skip') self.skipWaiting();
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
