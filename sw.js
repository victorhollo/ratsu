// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-C34dvXXS.js":"7a36f2ede028","assets/Basics-COlc_6Tf.js":"d1f8a3facc34","assets/Board-AqIC4_Rq.js":"134945432c4e","assets/Campaign-D1Jrl0ku.js":"e286a1f55798","assets/Coach-DELW9wxE.js":"1a1379653520","assets/CoachChat-fMTHIZgr.js":"d30b5e926927","assets/Coords-D2Z9vv96.js":"6cf2d71be345","assets/Endgames-BWxogf7n.js":"93be36dd5e59","assets/EngineLines-DPaFSR0F.js":"a350d27f207c","assets/FreeBoard-DhEli1zc.js":"465954f93426","assets/Gambits-CXS8Ozp9.js":"b3aa80badbf5","assets/Guess-B9QW4yAJ.js":"31319719e980","assets/Kertaus-tgfAY1aX.js":"4276fd17caa5","assets/Material-Ch3nKdx8.js":"99f80c3e41b5","assets/Motivation-DKi0giZC.js":"dcc3f481da2d","assets/MoveList-Uuu1BzAH.js":"5942b4f7cf9d","assets/Openings-CnjX_LOj.js":"51590f346b95","assets/Play-B8HktUDH.js":"36ed65979879","assets/Practice-DrprEK2j.js":"b8dea49a5c5d","assets/PrintSheet-BPtM_cC5.js":"9d6411190afd","assets/PuzzleSolver-CUr64jDo.js":"c491a88bfb0a","assets/Quiz-CLlxPXEa.js":"9d513c943eea","assets/RepBuilder-BLwYz-a6.js":"449663cb38ef","assets/Repertoire-DThSsTNY.js":"aff697249a07","assets/Review-6ipcss2F.js":"388c58f0c6a7","assets/Rules-Gi3N1ZXN.js":"0ba925b70bed","assets/Settings-CtXBu9yh.js":"a5591792351b","assets/Stats-Bs1-sKiu.js":"084465078973","assets/Strategy-iBL-WYB9.js":"fb70f6d6dc7d","assets/Tactics-VrqDqWCs.js":"3c03adfee199","assets/Tree-CVbV-HGJ.js":"0ac485d9364f","assets/Vision-Bo0soB8x.js":"a5836be110f4","assets/ai-Bl1k0INJ.js":"b350dd034c67","assets/calc-CnOeqONf.js":"6ce6c7609fe1","assets/courses--8UynrUn.js":"3853c5f2c4af","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-lAErZhhP.css":"f21cd94f2e53","assets/index-qYkAhAQ5.js":"6a286c671859","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-4XGvYIuu.js":"351c25f2f399","assets/motivation-CmmNXA6E.js":"12c3b003591a","assets/node.browser-CD2q_rtt.js":"71763d2342b1","assets/node.browser-DzReyZrG.js":"f827de160574","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-Dt5sXfF6.js":"bdc0efe1308b","assets/reviewKeys-CNL4jlS3.js":"f921bc4f665d","assets/sdk-B4-CfgyI.js":"37173fff5507","assets/share-9jmXMk6V.js":"cb0f29a59da0","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BEc1EWUY.js":"4087d45ba100","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"d4571ac4b53f","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "462acc2c78";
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
