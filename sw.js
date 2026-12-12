// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-DbvfnsLg.js":"57bb4bf863f5","assets/Basics-M5PUxTO4.js":"7767bb2e2b18","assets/Board-A-6PHbEA.js":"de40ae09ccd0","assets/Campaign-B15VgOM3.js":"35bf69f006a0","assets/Coach-CK1fw30d.js":"3931fcbdefba","assets/CoachChat-DYx1Ej4I.js":"2adc68a25dd0","assets/Coords-ByWlCfWs.js":"82da8b1ae8ef","assets/Endgames-3UyZjCTU.js":"d674054fc896","assets/EngineLines-BJus1du5.js":"d37be002816e","assets/FreeBoard-CZfyGlFG.js":"fd53dd7214e1","assets/Gambits-6doKhNLL.js":"5313f40b37ef","assets/Gloss-DFdenm1-.js":"8566975c2eea","assets/Guess-qQoi1oOb.js":"12c903ab6c7e","assets/Kertaus-reBXa_Y2.js":"de1ad8b3e9be","assets/Material-boiwohAu.js":"dd5634390271","assets/Motivation-11NsPQsp.js":"d9bc66a6a04f","assets/MoveList-DltKK0o1.js":"c8d767ed6786","assets/Openings-DDqlzzbQ.js":"3e0672df3e78","assets/Play-DO1CTBHl.js":"b3fd3dc12f17","assets/Practice-DRJ1Wrt-.js":"e5cfcf53bc37","assets/PrintSheet-B9XucTpR.js":"74102a5c46f6","assets/PuzzleSolver-ZwEDhIoo.js":"df73fc780e21","assets/Quiz-D_pjC-G_.js":"4cd14499a7ff","assets/RepBuilder-gimCRcMl.js":"2fed1825ed17","assets/Repertoire-B91ZChTg.js":"4212e61b8a09","assets/Review-CQlbhDW3.js":"f60cdd3b4743","assets/Rules-BrXLAsN5.js":"49af44ea1b14","assets/Settings-Demgq04x.js":"586c94d84b0f","assets/Stats-CMU7wsDt.js":"e1410a9125d1","assets/Strategy-BJtPL4AH.js":"33d222d54d60","assets/Tactics-C0a5O8D7.js":"918349177930","assets/Tree-DVXO-pfS.js":"02061b8d1d5d","assets/Vision-DQG99bWB.js":"8aa135daede1","assets/ai-BRHADjcK.js":"9b16848ae26b","assets/calc-2EDrBEDp.js":"f07bd9b2f5f3","assets/courses-Cv3YfAXk.js":"212b30762085","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BJMvqqYm.js":"1fa935111492","assets/index-CrIm1eZl.css":"37b7fe4a0cd2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BhLCMYbU.js":"a71ac9a298f4","assets/motivation-CgXtHNFi.js":"a33b88a0ddca","assets/node.browser-BX7raUrp.js":"91a0880033d7","assets/node.browser-aezOG6Gc.js":"3cb33cb7648c","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-BpD81dcO.js":"908487368421","assets/reviewKeys-fFj8O5pg.js":"358ad7ac1464","assets/sdk-Bbty8_jn.js":"a9a9d38f945d","assets/share-DIzqoUKv.js":"b4846b6758de","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-CFaBDjLS.js":"495e5927b1dc","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"4ef12219985f","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "b53734d951";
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
