// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BN7IwijV.js":"c2946c8c20c7","assets/Achievements-CiiXSJAd.js":"cf791ab287fe","assets/Basics-D693loYA.js":"20614aa8e47c","assets/Board-BYTY4fo5.js":"0078ebdd2d74","assets/Campaign-BelLwuC9.js":"d17177e09881","assets/Coach-Pr5JkywW.js":"be4f5fa5f99a","assets/CoachChat-DxQ_q_Z7.js":"25cfa07d4876","assets/Coords-RwE8zoa7.js":"adb8e3d9d4c4","assets/Endgames-_XYwsOO6.js":"03fcbe34dab2","assets/EngineLines-DUjZK26d.js":"cadaff272f5e","assets/FreeBoard-DGBZf1Pg.js":"3e104a8eceb8","assets/Gambits-BjpV5yr_.js":"4329a4ff10d4","assets/Gloss-TqkYazuS.js":"f687b8fee303","assets/Guess-DRX-mTzZ.js":"aa7eefbab16b","assets/Kertaus-Cc7KZO_F.js":"48d7a7ccc751","assets/Material-C6B-lpVg.js":"274e2756bfbd","assets/Motivation-Bf1vbSxy.js":"9597e2d515f5","assets/MoveList-DliH9uAG.js":"e5e3cc1ca807","assets/Openings-BgQV61re.js":"36d68b56eac6","assets/Play-BVa0acon.js":"25dd28c756b2","assets/Practice-DLzp1-hl.js":"da2468dda191","assets/PrintSheet-C5djeH2n.js":"12613a1c023f","assets/PuzzleSolver-CX7_6RZi.js":"982e9f0de7ea","assets/Quiz-BMZenXW9.js":"bb7be8c2398e","assets/RepBuilder-hQUTEyOP.js":"05bdce5f3516","assets/Repertoire-BIno0VHb.js":"23ce684031ad","assets/Review-COK3b317.js":"f21a2dae2d1f","assets/Rules-CO7nBlKP.js":"362d9b2bdbe7","assets/Settings-BU80zFK1.js":"061722659ea1","assets/Stats-5bvFuO-6.js":"94dfa0759727","assets/Strategy-DPY7r51P.js":"be106dc89980","assets/Tactics-BOetgD-_.js":"4731030a6455","assets/Tree-CHrTichY.js":"d618334ef05d","assets/Vision-C2VqPr0o.js":"d00953a27795","assets/ai-DnHMSByv.js":"24d84d618f0f","assets/calc-DPwf4Xrb.js":"b33595310352","assets/courses-B6Y3sQUU.js":"1a36d14bd746","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CeDUyZPW.js":"3be1f41a9263","assets/index-pgJcS-j0.css":"da534ab98ab2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DR6jCx-1.js":"e0103dce7c5b","assets/motivation-IiK5yrrE.js":"814222f18e1c","assets/node.browser-BP_8Suo-.js":"8f35ecdaa829","assets/node.browser-D-RHwGN1.js":"2a6bb2e668bf","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-7gj6d28g.js":"f9164dbe1ec3","assets/reviewKeys-BODQDlRt.js":"72132a20d650","assets/sdk-BhJ94-Jx.js":"f9094eff2d4f","assets/share-CK1oiabX.js":"524b81ef9899","assets/sound-CAiE8VGb.js":"692265603ac7","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-D6isXWvt.js":"e237868e5eab","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"4ef111b79755","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "b3b30ce8a0";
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
