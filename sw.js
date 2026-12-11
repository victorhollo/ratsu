// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-2Yfc5c6B.js":"7cc0e1e70e17","assets/Board-l3vR7M03.js":"67f3c38af2ba","assets/Campaign-DbtIk4Zv.js":"ca3e6a54165b","assets/Coach-CZYDERtw.js":"cbb214cf1faa","assets/CoachChat-D8w8Zxl4.js":"78457ebbf2c8","assets/Coords-3jExeZzM.js":"d885dd417eca","assets/Endgames-B2_r1WqV.js":"0ea98011ad63","assets/EngineLines-kThsQhGx.js":"b33fef42c502","assets/FreeBoard-L8u935c3.js":"048f5467daec","assets/Gambits-DfTtm7W5.js":"0dea35d3578c","assets/Guess-CnaL5D4j.js":"c1de98d1beeb","assets/Kertaus-Dlp2FAW_.js":"8daab3b49df7","assets/Material-BMEmBELX.js":"616dee5ac9fe","assets/Motivation-mYJ_P7o7.js":"6d25e9b12f9b","assets/MoveList-Dad58zav.js":"eb8c02c1d77a","assets/Openings-Cww_RL63.js":"7fc33fcbbe32","assets/Play-DT68oDMs.js":"a433fd96c790","assets/Practice-DHJmcLPd.js":"e96eeb296fea","assets/PrintSheet-C0jU04Of.js":"c871fbf2b556","assets/PuzzleSolver-rBlupsfA.js":"3758183b17c1","assets/Quiz-DeMGFEF5.js":"e79985b0db10","assets/RepBuilder-C5O8zayM.js":"7ad3fa680196","assets/Repertoire-BsaKG1Wj.js":"305e4b368b10","assets/Review-qqZjpB0a.js":"f461f0d5079e","assets/Rules-D4q_oqrE.js":"fb14eebaf429","assets/Settings-o7J_M2GT.js":"5b2b71b2f38b","assets/Stats-DYdD69kR.js":"86565c8b14cd","assets/Strategy-Bx7I7XFN.js":"9311939d9168","assets/Tactics-BGljbe25.js":"259cb4034d11","assets/Tree-BSuiMM15.js":"ecf7fda1b0af","assets/Vision-B6F4Gpvq.js":"b2ded55633c0","assets/ai-DVba9SRB.js":"0d524a8d949f","assets/calc-BFC3bvnO.js":"d443758bf6b1","assets/campaign-Dr7xwRLM.js":"b08dc4ca07f7","assets/capture1-IYvfImLp.wav":"67b9228ea81c","assets/capture2-DvkH75BD.wav":"3f4ec6b8d5da","assets/castle-DzHgJe7c.wav":"c680dcc890ac","assets/check-DdI0bXcF.wav":"c2349cc42161","assets/end-Dm6VK9e4.wav":"9f329cf44969","assets/error-DWKdc48K.wav":"478506a56b7d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-D_JUMDlM.js":"93a338030b91","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BUW9jS7c.css":"e630cea9f06a","assets/index-W3xLfZYg.js":"5358cce994cb","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DP56b2aC.js":"37d1c44d9696","assets/motivation-BxZabYPC.js":"fe28058d3add","assets/move1-Dy4aimLs.wav":"7dfa6b33795e","assets/move2-DwW5TO5K.wav":"592151df7fd7","assets/move3-BsDyBfgu.wav":"4220fcaf6342","assets/node.browser-BlvW5y70.js":"6491fa678ced","assets/node.browser-CbUZQ-EJ.js":"d32dd5e67f0a","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BhayRIKA.wav":"77979eb6db84","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/share-tl_8RzU9.js":"0c1ecb54b354","assets/stage-BBO74al4.webp":"a22e83b703ac","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DoDpeePR.js":"0a95801b8e36","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","assets/success-CQ6-YtGo.wav":"e7844d9308b2","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"f29b60418ec8","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "04c8847571";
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
