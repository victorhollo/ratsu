// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-D_euWLdi.js":"4ce9613f027e","assets/Board-zg1RZRxU.js":"ff6519890409","assets/Campaign-b-RvbMk9.js":"100c4f48cbbf","assets/Coach-Day9OQh6.js":"e43209c91da6","assets/CoachChat-BvphPZfC.js":"c3b72f059561","assets/Coords-4GSzu212.js":"413502122ac8","assets/Endgames-BBtina6G.js":"cd97b7ed848f","assets/EngineLines-2JdH3k8J.js":"927f416049cb","assets/FreeBoard-BjoMDLMC.js":"78a5e9f46d86","assets/Gambits-9dep1ZxK.js":"2e0838dfb185","assets/Guess-B5gJ6C7z.js":"21c58cdb854d","assets/Kertaus-DGGrzIYN.js":"17c0155343d5","assets/Material-BZ_ZVnlK.js":"50cc8a86fc21","assets/Motivation-ZtaKiiry.js":"14247b4466cb","assets/MoveList-io3KSkfP.js":"603d0777b8c9","assets/Openings-C1lp9K05.js":"98b9fda5f927","assets/Play-z7metrdc.js":"2e4cdee309fa","assets/Practice-6W31aI4v.js":"ae09a0376ca4","assets/PrintSheet-DgUjs9Pd.js":"af5ba0340b7e","assets/PuzzleSolver-CFdfQ_UO.js":"17b9816ca166","assets/Quiz-BYLHJVdp.js":"a0a8c6f3cd9b","assets/RepBuilder-U-JRJ9b2.js":"8056efba86f8","assets/Repertoire-B5faY6NK.js":"1c6749f4a560","assets/Review-dKk5dg1w.js":"079ee737df14","assets/Rules-_D-hCL-m.js":"566712360caa","assets/Settings-5wYHdmpy.js":"5de4d44ad7ab","assets/Stats-Blb7xr2T.js":"a54cd827f7d7","assets/Strategy-CTasaEuz.js":"7ccc15f66606","assets/Tactics-DpVL8YIC.js":"af4ff2fe9a1c","assets/Tree-mMYiNqzh.js":"684ed4d4d5f2","assets/Vision-caQG76kL.js":"9456d5d46984","assets/ai-DjpA-WKf.js":"c3ea5ad91d7e","assets/calc-CDhOp6e4.js":"26360af6f560","assets/campaign-wpCVtMgw.js":"87f8979ce241","assets/courses-D4HQQAhm.js":"88246affb13e","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CVItEM0y.js":"77ffa35cb125","assets/index-pEZ9vCxI.css":"c692df74010d","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-xyxnvrfr.js":"696007ae69aa","assets/motivation-BtY6tvAo.js":"a5c08347e177","assets/node.browser-B9GlPUD1.js":"54274e38e575","assets/node.browser-BSJO_L6p.js":"a5599191a86a","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-CZmuOtId.js":"00d958f0a25f","assets/reviewKeys-ZD9agblz.js":"169514908490","assets/sdk-CY89DJUO.js":"9dedb92e79f4","assets/share-DiBcHIp6.js":"9573f212cf8f","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BbDoJ5mw.js":"a51f9ef49623","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"2cc962aef1a8","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "d63beb276d";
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
