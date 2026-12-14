// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-B-St-m3j.js":"5c81614ec820","assets/Achievements-DxK2JEJ-.js":"f6d3d404f5a9","assets/App-C4qegi0k.js":"996fdc8bbf0d","assets/Basics-COD4niS2.js":"94fc732b430d","assets/Board-CzKGWdA7.js":"db850aec5c1b","assets/Campaign-C5PWPba2.js":"2e76d17acbf6","assets/Coach-CJGfur2B.js":"47146200820d","assets/CoachChat-BeGcXJsh.js":"54233c9c2485","assets/Coords-D9HUAjEF.js":"0d4cb7a8b04e","assets/Endgames-igBhEa-X.js":"e30f4bf51bc6","assets/EngineLines-DlNd6Xx1.js":"e903437ca4b7","assets/FreeBoard-CcyzBfT_.js":"333747ddbb5d","assets/Gambits-DUz02ijd.js":"4c4dd4f25164","assets/Gloss-DC7yJaql.js":"8187cf763084","assets/Guess-Dtu5F9j4.js":"4d12bad6a7c6","assets/Kertaus-YjDug8_e.js":"225fc0dfcc86","assets/Material-CpM7k6-m.js":"c75512335fc8","assets/Motivation-topfD1Mz.js":"7dad1d089ddf","assets/MoveList-BSR5BvY5.js":"ad6da81ff6ec","assets/Openings-DtCBvSER.js":"657926f64799","assets/Play-BWNglPfp.js":"875ebe8cf932","assets/Practice-DWfRQxKO.js":"c6f556c312e0","assets/PrintSheet-DEGCEjFa.js":"a1f4acb97cf4","assets/PuzzleSolver-8q1AQA4d.js":"dcfe3090d905","assets/Quiz-SW1k-cRM.js":"2b280021f837","assets/RepBuilder-vlY8bjls.js":"c1cf9965b157","assets/Repertoire-wdA5DP2F.js":"190186d8fdad","assets/Review-D7KhqWDr.js":"8f2ce48bf79b","assets/Rules-BAyZ8dvx.js":"8c97c83d81f1","assets/Settings-B31DEyOP.js":"cd5233988491","assets/Stats-Bep2IRRw.js":"9643b9a13beb","assets/Strategy-n68c23Q4.js":"e906b96627bd","assets/Tactics-Bx8EzwVZ.js":"7114f7766bc2","assets/Tree-BM7sBAZJ.js":"3f1bb9867bc4","assets/Vision-D_W7Qv_Y.js":"185ab83ef174","assets/ai-By497Vvt.js":"40a8a70e3e8e","assets/calc-DVg6R-7I.js":"e65817da9aa3","assets/courses-C4iaCHQ0.js":"932aac05ab9c","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-B3y0_19b.css":"75a98dbdf3ee","assets/index-Dj0jYKVT.js":"f7e4220f4ea2","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DJ-A24ql.js":"eb73c9e790b8","assets/motivation-CFa_gGZY.js":"2b40b736fdb6","assets/node.browser-CAd1_W5I.js":"0f5400dc0414","assets/node.browser-HcvKLpVX.js":"38453d85019b","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DxbTCgOD.js":"665d4874d8cb","assets/reviewKeys-DxEc2kpE.js":"c5c9804820c4","assets/sdk-yKCG-kvv.js":"a12056b85fa0","assets/share-BGyCCWPf.js":"345841b314eb","assets/sound-Co2eYli_.js":"4c82b776c7e1","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DOcwYDdT.js":"ab7187a4ae8d","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"865ac7905c9a","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "c51e2ffc52";
const CACHE = 'ratsu-' + VERSION;
const scope = new URL(self.registration.scope);
const abs = (p) => new URL(p, scope).href;
let healing = false;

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
      // every file is checked against its build hash: a server that once sent empty files left phones with a blank app
      let broken = false;
      await Promise.all(
        Object.entries(FILES).map(async ([p, h]) => {
          if (old && oldFiles[p] === h) {
            const hit = await old.match(abs(p));
            if (hit && (await same(hit, h))) return cache.put(abs(p), hit);
            if (hit) broken = true;
          }
          for (let i = 0; i < 3; i++) {
            const res = await fetch(abs(p), { cache: 'reload' }).catch(() => null);
            if (res && res.ok && (await same(res, h))) return cache.put(abs(p), res);
          }
        }),
      );
      // the old copy was damaged, so the running app may be a blank page that cannot show the update button
      if (broken) {
        healing = true;
        self.skipWaiting();
      }
      await cache.put(abs('__files'), new Response(JSON.stringify(FILES)));
      // an update waits until the user presses "Päivitä", so it never lands in the middle of a game
    })(),
  );
});

async function same(res, h) {
  const buf = await res.clone().arrayBuffer();
  const d = await crypto.subtle.digest('SHA-1', buf);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12) === h;
}

self.addEventListener('message', (e) => {
  if (e.data === 'skip') self.skipWaiting();
});

self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('ratsu') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
      // open windows were showing the damaged copy: load them again from the repaired files
      if (healing) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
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
      if (hit && hit.headers.get('content-length') !== '0') return hit;
      const res = await fetch(e.request);
      if (res.ok && res.headers.get('content-length') !== '0') cache.put(key, res.clone());
      return res;
    })(),
  );
});
