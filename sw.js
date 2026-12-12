// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-C2Ftci9d.js":"d2b52b799464","assets/Board-DfyryYl_.js":"f49866e8c681","assets/Campaign-BA_sJGAP.js":"16f7d56916a5","assets/Coach-CL08gw4g.js":"2d316a2cea8b","assets/CoachChat-BgbQ0vqU.js":"43a579189932","assets/Coords-DQ9eo9Q3.js":"8378f52a39ef","assets/Endgames-DI2TLBcL.js":"32ef7bdd4159","assets/EngineLines-CaWuVYzh.js":"92aa1d4edab1","assets/FreeBoard-DhHQ_hJV.js":"87e52308b1bc","assets/Gambits-imdO1FK8.js":"165156c1c8dd","assets/Guess-BK51w2n5.js":"8c2673b4cfe0","assets/Kertaus-DtwhWhXn.js":"b7dbee8fd06c","assets/Material-CWh_hZwa.js":"459d959e4365","assets/Motivation-DRvwjPEl.js":"0a0b183bc5f5","assets/MoveList-DB0pwyZL.js":"15138950044f","assets/Openings-QqItsb3b.js":"a2f5d8db959a","assets/Play-6pF448HS.js":"69e7d360c811","assets/Practice-BHlACKO3.js":"ec627d3b254b","assets/PrintSheet-DaQKs6e4.js":"0f3e6363478d","assets/PuzzleSolver-Gmggp7Qe.js":"6765967b2fae","assets/Quiz-CnrujABc.js":"fad3f5bdc03a","assets/RepBuilder-KKbXY3zC.js":"9f37e00f4ff3","assets/Repertoire-DCKcCx9e.js":"4853054c2c0a","assets/Review-DDQIgMrj.js":"5e35b11496b9","assets/Rules-dCywvHTF.js":"6b178913402e","assets/Settings-CC3QXJJp.js":"456e095b89b1","assets/Stats-Dl683vya.js":"229efa7d0946","assets/Strategy-DPDa4mlL.js":"caf95d1262ab","assets/Tactics-Uosweryf.js":"0f19dd905bbe","assets/Tree-B3O0JuSE.js":"2a463ee94af3","assets/Vision-5onjNT9s.js":"cdc37502de7f","assets/ai-Cw3NJNro.js":"677f3e4f90db","assets/calc-NPrvDjiJ.js":"44bc691ca177","assets/campaign-Cqx7glVK.js":"48cdf853a4e6","assets/courses-DIsAKdnS.js":"2e15ff93c8e9","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-Cg4AOAVS.css":"e4c8ccb676f8","assets/index-DwfkL3u-.js":"c87756b4fda5","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BF3eaD8a.js":"d45b85bb95a7","assets/motivation-ZxuHz5jS.js":"c88117897311","assets/node.browser-CQbU2NE2.js":"7a19014d4ad0","assets/node.browser-Dm5ESxst.js":"af0a03230d3b","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-Czlji9Zk.js":"60093ae5b858","assets/reviewKeys-CBrjNu--.js":"c0aeedd680b3","assets/sdk-CVLY0_vf.js":"5d0955191846","assets/share-DEpPsALt.js":"44dda1d33bce","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BX202F4c.js":"6a49a073eabd","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"163bcc637b01","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "b0ae84b2d0";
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
