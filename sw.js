// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-CrAh3zAx.js":"fda24ed0c7b6","assets/Achievements-CdLbV1C9.js":"c26f13caebbb","assets/Basics-BIG_sdS0.js":"3072f32a7c60","assets/Board-LO176vZ8.js":"3128e4cd50ec","assets/Campaign-me6CMokq.js":"69f98ff37348","assets/Coach-D2nyq2V-.js":"fd56b5d91851","assets/CoachChat-DRBc3H9L.js":"33fb6efe43d0","assets/Coords-w4kmg6xT.js":"a5f1c55f9c63","assets/Endgames-Ct-c9hn8.js":"85a130e78e62","assets/EngineLines-BwWPH9ip.js":"53cf89633646","assets/FreeBoard-C1y9wBh8.js":"b743e912d121","assets/Gambits-D6yhqpBf.js":"b9d9ed33b4c8","assets/Gloss-C4D7enw5.js":"a4d6c68d8773","assets/Guess-DtTrR7T3.js":"49371baa9bf6","assets/Kertaus-CMGIUD2_.js":"cc5a92adefb3","assets/Material-6sqltV8I.js":"3bf3493e5deb","assets/Motivation-cM8F1ENG.js":"adca185145d4","assets/MoveList-BNSRD-MM.js":"747f3f02a2d4","assets/Openings-D3ozuLCs.js":"59078aaf0abf","assets/Play-Ck1A9o9c.js":"9de323d07817","assets/Practice-De2kzVdn.js":"684451229595","assets/PrintSheet-CiY2fbC_.js":"0579d2a33286","assets/PuzzleSolver-CB5evUMh.js":"c24712e78db4","assets/Quiz-Dn4EdBOR.js":"d827a0e38c9e","assets/RepBuilder-CFBW0Iic.js":"c67a23539a7f","assets/Repertoire-ng87rLOV.js":"4395eb159921","assets/Review-Cb6e6h1_.js":"d9927039c99d","assets/Rules-C96TvCIM.js":"9d2c6ae83a7c","assets/Settings-bAZC0coK.js":"1878f1278fcc","assets/Stats-pn2_Q9W3.js":"59e153da772a","assets/Strategy-DadJWDZr.js":"517258ba2798","assets/Tactics-BP9pUf_m.js":"0a41c9592b7b","assets/Tree-2M2mvCPU.js":"110ce75caf0b","assets/Vision-CbbRj4WC.js":"5b6777f11992","assets/ai-DcmfIr9n.js":"2538bc04a23e","assets/calc-DjvOyteQ.js":"20c4bf6f0cd9","assets/courses--bvI5ETI.js":"6639e50d45dd","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-CrIm1eZl.css":"37b7fe4a0cd2","assets/index-SrygaE5H.js":"5994632bbe3b","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-Bhs5HOVo.js":"01179ac81102","assets/motivation-D3vAoyUq.js":"94a732c9f7f2","assets/node.browser-BXx9m1Ie.js":"5ade7e9fc0df","assets/node.browser-CEZUsx3q.js":"7c845313dad3","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-BXvDSNri.js":"ebdc615c1959","assets/reviewKeys-DonXkYZ2.js":"cb0a9f3b5bb8","assets/sdk-D9eKMvp9.js":"f1956f5d3e33","assets/share-Bqes7zve.js":"7b785c741e7d","assets/sound-DXquxrhE.js":"304507352739","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-BS6lzy8t.js":"0eb30d0c5d56","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"0718058a7935","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "b093f8c305";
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
