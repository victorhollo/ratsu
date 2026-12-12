// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-BQv113K1.js":"3ca12920a34c","assets/Board-Do3_1qPE.js":"aa40e0ae8f4d","assets/Campaign-BKr2VSZp.js":"f3ed8b64217c","assets/Coach-BHQRtJzj.js":"c04353dd645f","assets/CoachChat-BHKjNrzE.js":"14618ab1360d","assets/Coords-ICMcttWL.js":"96277d2753f4","assets/Endgames-DORg5eQe.js":"138eaccc8149","assets/EngineLines-CkTiMEOT.js":"60109b8d36f0","assets/FreeBoard-nklSG0yl.js":"fdf1fc3be0d6","assets/Gambits-BWY31PL3.js":"d130366c11f2","assets/Guess-C_RJ2rgb.js":"09e5f2baac59","assets/Kertaus-B-6hyaiR.js":"4210554a9835","assets/Material-lxjAY6e-.js":"94c318d043e4","assets/Motivation-PtaKoZn9.js":"62a2177d4476","assets/MoveList-B20rqF4n.js":"e96175aba72e","assets/Openings-D3Z0oECi.js":"bdc2494b8a9d","assets/Play-YXMLDu57.js":"5358896773b0","assets/Practice-BqBNCtJW.js":"b14710621906","assets/PrintSheet-TL8wK_7W.js":"59b98602f87f","assets/PuzzleSolver-DmcCJpuU.js":"0c9891ead621","assets/Quiz-BD5yiNFf.js":"9c556e2b4093","assets/RepBuilder-DQmShz9a.js":"ad9f039c9d7d","assets/Repertoire-CsFc8Hjt.js":"a9ccb3203192","assets/Review-C-zLvIxB.js":"8d06da62bf55","assets/Rules-848mNcxi.js":"feebb43d1d71","assets/Settings-Dmt0C0wm.js":"1f2635793a44","assets/Stats-D2kZm8P1.js":"85beef94a4a1","assets/Strategy-DkDQL1qg.js":"a600d3afe0ce","assets/Tactics-K3CkvZQv.js":"8f514f571311","assets/Tree-DyY7W9Ze.js":"38eebfeb9abd","assets/Vision-DxPrnNgQ.js":"3af195eecf46","assets/ai-CCCs6Dnl.js":"894b300b7333","assets/calc-DLg-7ORy.js":"c0a66cfa17a5","assets/campaign-CmYCCYBF.js":"a39462ff2384","assets/courses-Bpw_CON7.js":"9bb78552dea9","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-DFWJKN-M.js":"f23377e98815","assets/index-DuHxqpGM.css":"f0325ccb177f","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-Bu-lTcB9.js":"0ac23a94a729","assets/motivation-nP0Q4yVL.js":"4fbb251a6739","assets/node.browser-CMsSE0NS.js":"bc044daf739d","assets/node.browser-D1j3meHP.js":"69db67a837f6","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DxPXby87.js":"351e0694c130","assets/reviewKeys-HefP4PGp.js":"ca7978b5fe2a","assets/sdk-KcdC6L9O.js":"4e6c48840a0d","assets/share-BFdDTMnP.js":"db3109e7e138","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-wq-zAyNI.js":"a299b1dc3f59","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"e270433f526f","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "415afa138b";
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
