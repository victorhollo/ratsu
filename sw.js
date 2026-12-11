// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-DCTFe1CC.js":"a2fd4d034381","assets/Board-CvMGfxE_.js":"a1338f62e684","assets/Campaign-CIKCKXjf.js":"b92928006d07","assets/Coach-CaUefKJ6.js":"dccf98d17352","assets/CoachChat-CvU3iXNn.js":"c3f8e1276877","assets/Coords-DK2aQ47w.js":"54240aad631f","assets/Endgames-BRo9Scmx.js":"228b211f7cbd","assets/EngineLines-BIsscQOA.js":"e8ae2defc110","assets/FreeBoard-0ySDVpop.js":"95f6146adbab","assets/Gambits-DY2OK_Eo.js":"021fad80cfe2","assets/Guess-TMtUuLPx.js":"54c7f0c3a3e2","assets/Kertaus-C-i8m2b6.js":"626d48f3c2e1","assets/Material-C43EfnJH.js":"a538e2fef1b2","assets/Motivation-D5VWdEoT.js":"341fd36107bb","assets/MoveList-DH_-u-JP.js":"73e6525d6ffa","assets/Openings-BjJ9Ps0R.js":"59964c8d97d5","assets/Play-BKRU3lzl.js":"03f5b926d0bf","assets/Practice-CNYwkhl8.js":"0f1f18bd7521","assets/PrintSheet-5aN0Ut-t.js":"d5e7d9c861e6","assets/PuzzleSolver-ukHAP5W9.js":"d7942baa3dc2","assets/Quiz-CKHhSNaM.js":"704f8de7ba8f","assets/RepBuilder-DVHMOiSL.js":"2a11c66b3b87","assets/Repertoire-CQnPFLIo.js":"2ddbf8a0dfa3","assets/Review-CAc0KFj9.js":"b988fa1b49ba","assets/Settings-BW9_U0E7.js":"1ebf6690783b","assets/Stats-DR-owTvz.js":"b714a3f559bc","assets/Strategy-B3PZo-LY.js":"f5e7a80184a2","assets/Tactics-8Cmyzd_1.js":"fd44ce669347","assets/Tree-B_hDY161.js":"4391440cd21a","assets/Vision-gLQRskBY.js":"816ed5d64150","assets/ai-BnP6ltS7.js":"8574abc8afe8","assets/calc-CRvjeJYQ.js":"a6d68375ee67","assets/campaign-_p5lgCCb.js":"7ade5f1178a8","assets/capture1-IYvfImLp.wav":"67b9228ea81c","assets/capture2-DvkH75BD.wav":"3f4ec6b8d5da","assets/castle-DzHgJe7c.wav":"c680dcc890ac","assets/check-DdI0bXcF.wav":"c2349cc42161","assets/end-Dm6VK9e4.wav":"9f329cf44969","assets/error-DWKdc48K.wav":"478506a56b7d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-CJGrhcMH.js":"a85db2d751aa","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CjoY-r-1.js":"24ec3731bef7","assets/index-qncScW2Z.css":"76f8f2cf9eda","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-D1DCNO7c.js":"d90326ff097c","assets/motivation-CYadpZIx.js":"60785371404d","assets/move1-Dy4aimLs.wav":"7dfa6b33795e","assets/move2-DwW5TO5K.wav":"592151df7fd7","assets/move3-BsDyBfgu.wav":"4220fcaf6342","assets/node.browser-D3Zj_q_b.js":"3ca2cb4f3848","assets/node.browser-e6t2h0u7.js":"54f607119a2e","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BhayRIKA.wav":"77979eb6db84","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/share-CKVNdqLP.js":"25e4578d3b4d","assets/stage-BBO74al4.webp":"a22e83b703ac","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-5tP9pADp.js":"8711b6410978","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","assets/success-CQ6-YtGo.wav":"e7844d9308b2","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"98b84ff85b67","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "85ebd42fb0";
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
