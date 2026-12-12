// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-gBlY7des.js":"967f29242634","assets/Board-CsdbtsZy.js":"08a5e0f86a05","assets/Campaign-a8LNKdih.js":"c96a4cd77158","assets/Coach-D2MXZiCU.js":"ffe375d70619","assets/CoachChat-17ZNrBLg.js":"55d0af456ddc","assets/Coords-quNyhArf.js":"7e7ac1ac70e2","assets/Endgames-B5QEUMk-.js":"b7956e68e0fa","assets/EngineLines-BFufAFbw.js":"529a976e33d5","assets/FreeBoard-Cda534k7.js":"bfde1d500c76","assets/Gambits-Cj8pJho9.js":"c6c62a991577","assets/Guess-DqEO7pjl.js":"d5d13c66fc16","assets/Kertaus-eyLFl0Mh.js":"6b9fb14f9ee3","assets/Material-BcaLslzp.js":"adc8fc6eeb99","assets/Motivation-DExTrDn4.js":"88d40e7081cb","assets/MoveList-AyCa0I_U.js":"85847cf6d561","assets/Openings-CChOVxUq.js":"6b7637da07ec","assets/Play-DijIY4kW.js":"731741390432","assets/Practice-tt2YTPAB.js":"2c9fa35343de","assets/PrintSheet-BM1mbYff.js":"820e365f352c","assets/PuzzleSolver-DWrjhPL9.js":"2ac8c69a7489","assets/Quiz-BTVxP9ta.js":"162fc1fb897c","assets/RepBuilder-GlbnCUay.js":"4d6219a96888","assets/Repertoire-B5fePDQb.js":"002bf238fd25","assets/Review-CTLqdVGR.js":"23a87af830db","assets/Rules-C_xgpZT_.js":"767984a6e62f","assets/Settings-z2ene5UC.js":"a400c615dce1","assets/Stats-QwOC6cYT.js":"170a58f47191","assets/Strategy-fBNbcUM6.js":"68255995cb43","assets/Tactics-C1pdDf8y.js":"704e87faee9d","assets/Tree-DaCPSdTq.js":"c3af769b36ea","assets/Vision-B1ooyL28.js":"4ff09db746c8","assets/ai-C8Fu07A9.js":"8c3a2e87c899","assets/calc-Bb9XOfyv.js":"f9477ecbe88f","assets/campaign-wo0qR4Kp.js":"a29fd1a63b3a","assets/capture1-IYvfImLp.wav":"67b9228ea81c","assets/capture2-DvkH75BD.wav":"3f4ec6b8d5da","assets/castle-DzHgJe7c.wav":"c680dcc890ac","assets/check-DdI0bXcF.wav":"c2349cc42161","assets/end-Dm6VK9e4.wav":"9f329cf44969","assets/error-DWKdc48K.wav":"478506a56b7d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-CQKe2W_M.js":"77f66c2608e0","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-DamYq9__.css":"792400443414","assets/index-DczZCRkg.js":"7560511e19a0","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-CZDOFC26.js":"403e0ae35fb5","assets/motivation-B2YT-5VR.js":"b11dd3ef0a34","assets/move1-Dy4aimLs.wav":"7dfa6b33795e","assets/move2-DwW5TO5K.wav":"592151df7fd7","assets/move3-BsDyBfgu.wav":"4220fcaf6342","assets/node.browser-Bma8i7y6.js":"686535773fa8","assets/node.browser-DVTQEReJ.js":"537ae654ce42","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BhayRIKA.wav":"77979eb6db84","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/share-jk6tm6El.js":"d025993a022a","assets/stage-BBO74al4.webp":"a22e83b703ac","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-Cgtz8d_O.js":"2378a690e20d","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","assets/success-CQ6-YtGo.wav":"e7844d9308b2","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"1375ad05d59e","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "197b97dc5f";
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
