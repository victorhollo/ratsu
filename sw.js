// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-Ca-xAPSl.js":"f53e44b34187","assets/Achievements-Bt-7stLG.js":"dbfe53b1e75e","assets/App-BZ48l7Vi.js":"a590890be07d","assets/Basics-ne6adRz_.js":"a8cc622674b0","assets/Board-848o4dbl.js":"3266b3d68519","assets/Campaign-Bv87dRfQ.js":"464a0a37f7a3","assets/Coach-BDSQcEz6.js":"5da6909ff877","assets/CoachChat-Deno7KCP.js":"3637014f183b","assets/Coords-DyWXdRHJ.js":"81d2750470b0","assets/Endgames-BSqRUDQi.js":"3111b4287534","assets/EngineLines-fEi3md36.js":"89ba792d0007","assets/FreeBoard-CNY7rV5T.js":"1c61914aacac","assets/Gambits-dOZyO2Li.js":"1beac45068b1","assets/Gloss-BdwitRZc.js":"9273c1b3ba7b","assets/Guess-Dq6Yq8HK.js":"c95be5582ced","assets/Kertaus-BTdwgO_s.js":"046fa9dff466","assets/Material-CF793ZfV.js":"1e2bfabb3fff","assets/Motivation-CD97ONyl.js":"e280f0d22321","assets/MoveList-CpV3cgdw.js":"0a903323082a","assets/Openings-Dtn_mcBr.js":"1c66652b745c","assets/Play-BYrtb14n.js":"ba8e2e6cccce","assets/Practice-B7aAOzEN.js":"8db9f81fc01e","assets/PrintSheet-Bskkof3L.js":"f9d3b9ddea30","assets/PuzzleSolver-B6s1RkBA.js":"267577e34469","assets/Quiz-D_UbKhBV.js":"3c9b59bc49b0","assets/RepBuilder-kZoPwAhO.js":"2093add648b2","assets/Repertoire-DsE9-QVZ.js":"0b3a5396f6fb","assets/Review-DtoKJwdH.js":"d01465ad7b24","assets/Rules-B-VtXXj2.js":"a8007fd278f9","assets/Settings-D_B3G34V.js":"08907e2b1c09","assets/Stats-Dk7_vlyX.js":"c350906003ae","assets/Strategy-BQoDDYvk.js":"418a20d3f8d5","assets/Tactics-rhpurNCz.js":"63ccf0ef5313","assets/Tree-DwW77OUF.js":"abc95a0ebf64","assets/Vision-DX9zaMkv.js":"2999a05f3916","assets/ai-B4NJxPWI.js":"11e15d3cc5b4","assets/calc-CNVq5PWo.js":"c2f2060a1c3f","assets/courses-D3QNlYda.js":"5a203464d337","assets/en-DOwCrGXH.js":"9b5675132078","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CeaD3wvx.js":"bbae6ac92343","assets/index-pgJcS-j0.css":"da534ab98ab2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-Cq6bh0-L.js":"0b9de602768a","assets/motivation-Ctemwe60.js":"dcee30aeab3e","assets/node.browser-Bz-hpQvU.js":"a4d8a495165e","assets/node.browser-C9I0rpvP.js":"34a628497918","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-C4ZUUzKh.js":"9f018dad4a33","assets/reviewKeys-Gah95DJw.js":"2824c67d78f5","assets/sdk-DHAZJkt2.js":"822474550b90","assets/share-Dgc_4LxH.js":"9e4f0a247f6e","assets/sound-38CTv575.js":"31d8a188f37e","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BzligdXY.js":"2d6554119a7e","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"089b62af1f66","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "9270027cc6";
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
