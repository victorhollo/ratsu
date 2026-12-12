// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/Achievements-DJFzqDRe.js":"8631bc81cd10","assets/Board-Cl1_Phvc.js":"005709df5183","assets/Campaign-SQzkoNy0.js":"49a86f62a226","assets/Coach-C0RARK0c.js":"71c748fe987c","assets/CoachChat-CDC0BOzc.js":"ac9b6c69cee4","assets/Coords-2FFa48Bi.js":"6c997d134eb7","assets/Endgames-BiXs_7YF.js":"99507a9f8f3a","assets/EngineLines-C3FhwUj5.js":"359d05eaf7de","assets/FreeBoard-Cfxeerkn.js":"41c5a6e11534","assets/Gambits-BxznGqHC.js":"8601cd52e832","assets/Guess-DPW8MpTk.js":"662381246f7c","assets/Kertaus-BNpZp-L2.js":"197d1c6a89b0","assets/Material-DyaxAGXJ.js":"fa6b697d666d","assets/Motivation-opVUxwfa.js":"26ba703670b7","assets/MoveList-Cw1vmr-j.js":"144a361463ca","assets/Openings-BSGe8l3Y.js":"c73643cbe391","assets/Play-LwvGyyzI.js":"cf15df667cad","assets/Practice-Y0o9XrIc.js":"e87dcd3ecbd2","assets/PrintSheet-CF4NjDqm.js":"c6510223e41c","assets/PuzzleSolver-CzNMQ-0D.js":"d422cabe32f6","assets/Quiz-B6ykJEwB.js":"6fea6f9544d1","assets/RepBuilder-BjRhsiiQ.js":"1c16d98adcea","assets/Repertoire-CPYJf_6S.js":"2121a22f2dd4","assets/Review-C3ZBEuzP.js":"0d41b786faf5","assets/Rules-BZNQUhvy.js":"123e3e9eeeeb","assets/Settings-Dxw230IU.js":"52bed5743e18","assets/Stats-DYhh7GHz.js":"4a82c996fa61","assets/Strategy-B88hnNB0.js":"ea1c6a5db23f","assets/Tactics-D8jRQAe6.js":"6ee9d87b28d9","assets/Tree-FMwkBxog.js":"8aa6a4a84558","assets/Vision-IOoShwZt.js":"7e40000b4270","assets/ai-DXvVQprN.js":"b10d4244b73a","assets/calc-C7Nf2-Xg.js":"aad2cd38e21d","assets/campaign-HPCG3lS4.js":"466a389c5601","assets/capture1-IYvfImLp.wav":"67b9228ea81c","assets/capture2-DvkH75BD.wav":"3f4ec6b8d5da","assets/castle-DzHgJe7c.wav":"c680dcc890ac","assets/check-DdI0bXcF.wav":"c2349cc42161","assets/end-Dm6VK9e4.wav":"9f329cf44969","assets/error-DWKdc48K.wav":"478506a56b7d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C-AXi2_8.js":"f2a9315078fb","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-DQJjD24G.js":"741a5278a750","assets/index-DamYq9__.css":"792400443414","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DE-kuMxe.js":"663b66aa6a37","assets/motivation-6sfDzzJ2.js":"78009a45edb0","assets/move1-Dy4aimLs.wav":"7dfa6b33795e","assets/move2-DwW5TO5K.wav":"592151df7fd7","assets/move3-BsDyBfgu.wav":"4220fcaf6342","assets/node.browser-BAZbdQkd.js":"12e1f2624ad0","assets/node.browser-BMxCQM0p.js":"ba6f67df676a","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BhayRIKA.wav":"77979eb6db84","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/share-D0B9wYDN.js":"f5d96c4ebb12","assets/stage-BBO74al4.webp":"a22e83b703ac","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-B5raUSKP.js":"375945d9ecf9","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","assets/success-CQ6-YtGo.wav":"e7844d9308b2","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"2a9fd3855828","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "8b4a028db0";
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
