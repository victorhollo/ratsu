// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BPG2utuD.js":"9ccacb0669dc","assets/Achievements-BzMKgr-7.js":"30707753a56c","assets/App-BKp2hYwI.js":"f7787c9320a4","assets/Basics-Cn67tAPU.js":"5b61f1a7aad1","assets/Board-C4KgBAY4.js":"7e4bdf1b4dc7","assets/Campaign-B-7YpjE0.js":"7050ecccebe1","assets/Coach-A6HMv1SZ.js":"c744a80a5805","assets/CoachChat-CVVjJZ-2.js":"082478e86b76","assets/Coords-D4VeSkm-.js":"e51d18ab1f02","assets/Endgames-D-tRl0Lp.js":"97ce611bcf08","assets/EngineLines-Do1si0zH.js":"0ff203ecf98e","assets/FreeBoard-uXFiNLP8.js":"8fe02f2d2aff","assets/Gambits-B4PCyXSd.js":"78fddd807d1a","assets/Gloss-ETM1dSH8.js":"75d5aeab21d8","assets/Guess-BPJwRQ3c.js":"0e5768093781","assets/Kertaus-D46Sh4Ja.js":"e0dfd8aaf068","assets/Material-DGkWiOYk.js":"2285a4a130f5","assets/Motivation-DeLMT6SU.js":"f96f2bc50b11","assets/MoveList-D0eyOuyg.js":"1fab2d3ff961","assets/Openings-OZ5MmrCl.js":"c1606dd99821","assets/Play-BLlxbysL.js":"34cbdae94e36","assets/Practice-CyUuT8d4.js":"f288a89c43c1","assets/PrintSheet-BnxgT2dG.js":"ad5114ad6aa9","assets/PuzzleSolver-BBkcGMBN.js":"03fe9261ef7c","assets/Quiz-Aib1ft5F.js":"a2dbf81b83a9","assets/RepBuilder-DniL45AR.js":"f0adc4d470d5","assets/Repertoire-7G34xsHW.js":"b51c21c688e1","assets/Review-I2eE9S5F.js":"8adc20f64620","assets/Rules-D2AT8N7A.js":"29e825f5353c","assets/Settings-CEBqV2tr.js":"051aefe3038b","assets/Stats-CQkPI0p7.js":"34bc85687b9d","assets/Strategy-CW9L-5ni.js":"fe142039a169","assets/Tactics-axUlNMhB.js":"0cc3b03cf86a","assets/Tree-DgqG4f50.js":"a3ebf2c0ead9","assets/Vision-DVvGj6_3.js":"1608d9a85db2","assets/ai-f7MnN_rn.js":"87076d7ff456","assets/calc-BjKCYxKv.js":"e613d7166a82","assets/courses-KVNx_dZ1.js":"5143b78a3a42","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BWi5Rc3G.js":"2cb484f4f9f9","assets/index-pgJcS-j0.css":"da534ab98ab2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-C4G569Dw.js":"495a20d38d42","assets/motivation-DnWA8C2M.js":"2b918ec10978","assets/node.browser-CWaYv4qZ.js":"b541d859d656","assets/node.browser-DsZHFHkk.js":"1f0d00958915","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DQxMooJ4.js":"e236fe14feb4","assets/reviewKeys-CLwlAsj5.js":"b2be712e3c76","assets/sdk-iXTWefp6.js":"ea068d6527f5","assets/share-CBjAAa79.js":"3c3b3b4b92d3","assets/sound-clQH1FWc.js":"6f973f3dba27","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-4MgI6Yox.js":"894331a8b931","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"09f201f8c6a5","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "5ca77b096c";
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
