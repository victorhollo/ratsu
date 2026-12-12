// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-wpn_-PMS.js":"a1b65c3be077","assets/Board-oZGA3SU4.js":"748e606177b2","assets/Campaign-D_XlrNX_.js":"f5df6383c8c5","assets/Coach-ClUzQ79b.js":"31db69a84ec7","assets/CoachChat-BRba71np.js":"6acde4fbb391","assets/Coords--5qVvwnz.js":"163e3bbbb1d5","assets/Endgames-B8yJKl2x.js":"7c0720c453ea","assets/EngineLines-ZT32E4rs.js":"8dc817128eab","assets/FreeBoard-D3vH1Crp.js":"57a8c5eb174c","assets/Gambits-BPDYJVcq.js":"9213f8453df0","assets/Guess-EUF2Eh0q.js":"d129d4ff7bc8","assets/Kertaus-BFuiwv6i.js":"bc48b65ee43f","assets/Material-BesEhPU1.js":"bf78e64b9bcf","assets/Motivation-BdCMaOY7.js":"2c47ca04741f","assets/MoveList--YfL8MMN.js":"9685e6721fed","assets/Openings-DO9tVRkq.js":"4b9baa23f9a4","assets/Play-D0C-PXsn.js":"415e5fca7cfa","assets/Practice-C__aDMPs.js":"c10c9668f530","assets/PrintSheet-ghxzLTHQ.js":"e718059ca8ae","assets/PuzzleSolver-cMA6yW8-.js":"0d83c03b4730","assets/Quiz-DXdvZPh_.js":"abe7d5b20f74","assets/RepBuilder-C2_xwW-1.js":"f1f109191913","assets/Repertoire-D1siKPu6.js":"70341d17c8ee","assets/Review-DlkLOYgH.js":"834ff599c8e0","assets/Rules-CIYGuMVR.js":"fd0c82283e1e","assets/Settings-BESlFaIk.js":"6a650577c8f7","assets/Stats-DsQEipNU.js":"8d6d48983160","assets/Strategy-m20Ami28.js":"39cfb1b83b4c","assets/Tactics-B4bh8NUr.js":"62a5a82f0298","assets/Tree-Bu3olu5O.js":"996b1bd7abc6","assets/Vision-B4EjMvP-.js":"edd4d44e4dc9","assets/ai-EFaANXU9.js":"550f841c5352","assets/calc-BW4Bwloa.js":"0a63a076931a","assets/campaign-DBhnwSiv.js":"f2828a639799","assets/courses-DPQh6RQm.js":"c6c7d5b6a088","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-RsX5wlje.css":"aa0d6269a698","assets/index-XZYd2SfJ.js":"c6af6415b26d","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DPJR7wtw.js":"fc6bad855f36","assets/motivation-YmSV2LK4.js":"5e2692099b65","assets/node.browser-CyhSne25.js":"0bbe0c6cd621","assets/node.browser-DZrLzLrQ.js":"bddc483bdba9","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-BbPVLfi4.js":"24f58354eabd","assets/reviewKeys-C6FaLKwR.js":"899f15ca6650","assets/sdk-BLrO6BLW.js":"2a45e4349a66","assets/share-CzFVmxbR.js":"ecea817164a6","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-CE8QKWfU.js":"f47c9fb52f24","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"fd54d36ca871","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "efcd1623d5";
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
