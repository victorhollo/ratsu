// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-BJy4AHBf.js":"bf82159f410d","assets/Basics-CTQjX4cu.js":"203037f044cc","assets/Board-C0qMjIJs.js":"abbab0cab537","assets/Campaign-3IdSERF3.js":"ed18434b5aa3","assets/Coach-DcTZiYdW.js":"e236c664f5a6","assets/CoachChat-S4CtPV_C.js":"7c5793d6d0ba","assets/Coords-3si7QT5c.js":"93138a109202","assets/Endgames-DbeWSv-Z.js":"5695bae49c21","assets/EngineLines-B47Uk5JS.js":"6c390d299bd4","assets/FreeBoard-7rfY_aoW.js":"8533e7bbe4cc","assets/Gambits-B2Vh5pmh.js":"c74798458c68","assets/Guess-CxWrCKFa.js":"07d0ce0c5b46","assets/Kertaus-CfetP25u.js":"95178fe78bb3","assets/Material-BWzIKujD.js":"062cdd96546b","assets/Motivation-DIXPLHAY.js":"1d20c696a4d6","assets/MoveList-OAQq9FoV.js":"ee25f77b296e","assets/Openings-CSCer7do.js":"ba187ec435e4","assets/Play-BEr4EfkG.js":"b66b67c2b905","assets/Practice-DbrYRHh0.js":"4e9a057b6ef9","assets/PrintSheet-CKfW6MI6.js":"6791a6bc18a7","assets/PuzzleSolver-BqQwrqO3.js":"6a632d758543","assets/Quiz-Cd-ni3cU.js":"32f020d8df0b","assets/RepBuilder-DwYVlv79.js":"38b212f72bdb","assets/Repertoire-CSjnxQ7B.js":"34ee6a1ccaf4","assets/Review-D2T0UJ1Z.js":"c060febba319","assets/Rules-L219jTNs.js":"885920adac90","assets/Settings-hhwXasbX.js":"7e0e7e975677","assets/Stats-Bbzb2oz4.js":"1ddcd903c036","assets/Strategy-Ruaa52f1.js":"0a202bd691c5","assets/Tactics-B7njrATw.js":"d85e409894ba","assets/Tree-BmrD_XSp.js":"638e1ac58737","assets/Vision-D4VMULDY.js":"d17d515759a2","assets/ai-BMUek6sc.js":"8d4486b62a27","assets/calc-Dfl6q8e_.js":"25f6105f9821","assets/courses-BNxicKMy.js":"85ebe5776e4d","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CL2R-OmT.css":"e5a14089be80","assets/index-DKbvXZJ_.js":"caaf522e8362","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BNd6CosG.js":"f38e1f17a9db","assets/motivation-tLPxAtk-.js":"9dea9a6139ea","assets/node.browser--EJ-_QWz.js":"ee8b49b2fe9b","assets/node.browser-DAw8ug_J.js":"1b98b4d2736f","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DCBhjke5.js":"dfe2b3a7ddd5","assets/reviewKeys-CyLGt1JE.js":"fe9afe1e4761","assets/sdk-CmWtPti5.js":"c1b5a585844d","assets/share-BUWE4024.js":"650cdc2c0c9b","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DIjULAj2.js":"fb0cec71c6d3","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"96e1d6e23270","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "8963d54d77";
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
