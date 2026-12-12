// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-Ci9gy4Xh.js":"9cfd7a36b1c6","assets/Achievements-BceV8CvI.js":"1dd109b976e2","assets/App-CgoRaumE.js":"994e4a07a7a7","assets/Basics-B9mV_Tsb.js":"596c577df004","assets/Board-Dpghxb14.js":"c70bc2451653","assets/Campaign-ULTSOwEx.js":"9e5d698174df","assets/Coach-CngKIYW1.js":"3af0cf4df147","assets/CoachChat-qEjIambM.js":"4df284b435eb","assets/Coords-BTUxOc2C.js":"6af4540b3fe3","assets/Endgames-CBvHl0Ug.js":"794ed9c2b5f7","assets/EngineLines-Ct_JIsK6.js":"1174cc356de4","assets/FreeBoard-BhUgXVeq.js":"37d15ae69353","assets/Gambits-CbQk9Ova.js":"6151c01258d5","assets/Gloss-TMBYJr4Q.js":"c86e45709ff0","assets/Guess-CmYirBVn.js":"b5911afdb7d3","assets/Kertaus-DQvq4nWS.js":"16247ce8fa5c","assets/Material-BG6C4yYa.js":"849bf8d11dae","assets/Motivation-CtLSnMWB.js":"bb139f41f642","assets/MoveList-r500wQz9.js":"472b07001acd","assets/Openings-Dn_IvjSz.js":"49b7d24751b7","assets/Play-CpHPi7As.js":"5019b2d315b9","assets/Practice-BfI1El5U.js":"bb827bc9214e","assets/PrintSheet-CwHj06Cb.js":"e111ea299a05","assets/PuzzleSolver-Z7HUzDJI.js":"cf713834975c","assets/Quiz-Dy8hrGac.js":"fc46988ee687","assets/RepBuilder-y2W_Zotn.js":"5b11aed71c88","assets/Repertoire-CiHFqOLi.js":"feb4836fd151","assets/Review-DS7ly_S7.js":"78f1e7af38aa","assets/Rules-DOP9O4JQ.js":"428fd4d7fe3a","assets/Settings-BFn_TtbD.js":"9dba4354307b","assets/Stats-C_S8tsxw.js":"14944e89b8ba","assets/Strategy-Bw7fq8uk.js":"0e80f635cb85","assets/Tactics-DdtDD9tg.js":"7da805403547","assets/Tree-Bb0MWqR5.js":"9ff745b1a0c5","assets/Vision-C6Yi4K1v.js":"11074330fd61","assets/ai-ucPTHBbH.js":"f260d0d1a2d4","assets/calc-8DTJ_JLz.js":"ea108a708ef3","assets/courses-CkHahKv0.js":"a89c97cc864f","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CNlooqUJ.js":"efaf62f8ca8a","assets/index-pgJcS-j0.css":"da534ab98ab2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DZxxfARl.js":"1c0eedc5c3b9","assets/motivation-DaL33GFx.js":"a791a9b5d098","assets/node.browser-CR6CnbFg.js":"b11f9983654c","assets/node.browser-DP91nB4-.js":"999c45a71ce0","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DImVYi_E.js":"b06907f3c663","assets/reviewKeys-zItbXJgG.js":"5269a39b729d","assets/sdk-Dm9O4y1v.js":"bd06d37991a6","assets/share-DHK4Wtuj.js":"81c4cf0ef352","assets/sound-yPk7nVhM.js":"8f8774cea68b","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DCM8c1jN.js":"ee618c3b44af","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"3e2f3c6c5def","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "de3a48ed09";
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
