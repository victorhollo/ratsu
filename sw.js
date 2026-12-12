// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-Bfl-4Uin.js":"fe71de402d7e","assets/Achievements-D8hliCQ4.js":"8c50a51947dc","assets/Basics-DS1wxLuO.js":"34618aaaccc5","assets/Board-Cht7sHZM.js":"9f98d4834ea4","assets/Campaign-DW4epqyb.js":"6ca01a3887be","assets/Coach-G3MCX0jl.js":"79e6689fda01","assets/CoachChat-DcAOvTTB.js":"a13a9ea72a35","assets/Coords-Bw3Jmlun.js":"708ca6dd140e","assets/Endgames-eS8_dQZC.js":"de1799ed3ba2","assets/EngineLines-Bb9_WRWt.js":"2135d05617b7","assets/FreeBoard-DmLVO16t.js":"00f6355253ef","assets/Gambits-BbcJTDZs.js":"f4092414b383","assets/Gloss-CbDxyHhw.js":"43300f534221","assets/Guess-MsUOviJ5.js":"88fc1d1a182f","assets/Kertaus-C57Admkb.js":"a48318b71445","assets/Material-h3AB5Pyk.js":"72fbecafd6c9","assets/Motivation-LD8hP0YQ.js":"420926f4862a","assets/MoveList-DTnlWYSp.js":"26e86b9b4110","assets/Openings-C5zhjA0C.js":"0b6f340994ce","assets/Play-icfEHc_m.js":"5da925e8fb73","assets/Practice-C0Z_fzQ4.js":"7c34e27b564f","assets/PrintSheet-zDLcjMTD.js":"a4bf758e4ba1","assets/PuzzleSolver-CrbqgvzR.js":"4a02bf6b6400","assets/Quiz-BrTK1oOH.js":"9913cbf79bb1","assets/RepBuilder-5jTU7lrp.js":"4d3c3f55a837","assets/Repertoire-BrvUq5vo.js":"a1f0039196ca","assets/Review-C3z8BTOh.js":"8e5c9d9a9e7f","assets/Rules-DQvk9F0t.js":"a1a4c95be5a4","assets/Settings-0i2pTTLS.js":"f856a14ac268","assets/Stats-z4ALUsMD.js":"09fc1bb53ebd","assets/Strategy-BoFHvr55.js":"e2765808cff4","assets/Tactics-B6DiA3Xc.js":"eb29b13caefc","assets/Tree-D2HGKEuY.js":"f71ae9943aea","assets/Vision-BH8avS46.js":"629c246ef33f","assets/ai-cTLtlMLY.js":"0dab8673345c","assets/calc-D0qWO3zb.js":"f12284a8134d","assets/courses-m2_B03rK.js":"7b788dbd7af2","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CrIm1eZl.css":"37b7fe4a0cd2","assets/index-CsfESdMv.js":"4422b13091f9","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-CvU3VUjA.js":"ad6e4ba90035","assets/motivation-CnbliXo-.js":"e1fa766266f7","assets/node.browser-D56Dtm7K.js":"81391b38d932","assets/node.browser-rrbKp03L.js":"5207f2aaf801","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-D30tgjOV.js":"579db7066a49","assets/reviewKeys-BlX_zRi-.js":"1d161374c042","assets/sdk-Cke7WUdW.js":"e01c55e2607b","assets/share-BP3ksWw9.js":"a6b2d367e670","assets/sound-EKfYF8ys.js":"f0bfeb877649","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-CffHG_z1.js":"c17e4d2e7641","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"a5b544b67687","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "1e146fa69c";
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
