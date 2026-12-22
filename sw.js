// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-DHiOL2aX.js":"103b3d4b21c8","assets/Achievements-D84ExwoF.js":"871171101907","assets/App-Bvh6OSKH.js":"dea746027faf","assets/Basics-BEr3JsdK.js":"ae948bdccb23","assets/Board-BfxfpqFt.js":"8e4a9ed800c3","assets/Brilliants-KX7YJAXI.js":"461e1b0c7825","assets/Campaign-Di_Zr4WR.js":"d564b41024ba","assets/Coach-DS1_luCQ.js":"43b407a68824","assets/CoachChat-i-iQlxAJ.js":"84f5fc4391cd","assets/Coords-CKtjtZq4.js":"a1277dd87e90","assets/Endgames-Dz9ID_jf.js":"e84527191a38","assets/EngineLines-BE2Sgc_z.js":"6104a975dc40","assets/FreeBoard-CEjKgjiw.js":"bd5dca1fb47c","assets/Gambits-DcsizRuB.js":"dac0a95c680d","assets/Gloss-Xgu_mQL9.js":"0bd888aa34a8","assets/Guess-CloXFunw.js":"1def935444b8","assets/Kertaus-DBsGVOkC.js":"1d25a7a64d5c","assets/Material-BgjKMHD4.js":"32ed8e793c0c","assets/Motivation-BmF9Owqd.js":"75c5acf56f69","assets/MoveList-SwSeMk7W.js":"bfdc2e579623","assets/Openings-Vby-UEES.js":"254263676233","assets/Play-DBNh0L8z.js":"405c6d851699","assets/Practice-B6DKQgn8.js":"3015c7165186","assets/PrintSheet-GDf4459r.js":"3cf80cea7925","assets/PuzzleSolver-g4SaR8Qy.js":"a62029cb0f60","assets/Quiz-HU7yn1XX.js":"9c770e2ee069","assets/RepBuilder-CYxe21z8.js":"c31717797e97","assets/Repertoire-CFd8XFY0.js":"31bcbb457be6","assets/Review-CrqbYPsU.js":"35e2cb23cd8c","assets/Rules-t1LZqIIP.js":"ed25e10553db","assets/Settings-CZxpPGfV.js":"bd2644fb4a74","assets/Stats-CEZuLxJ-.js":"450d2fa8e1f7","assets/Strategy-DRdnTcKb.js":"169b302ac43d","assets/Tactics-xEiPThGm.js":"e556800a8f29","assets/Tree-D8poOZ9H.js":"5f7b5c9b791e","assets/Vision-CZiCw7wU.js":"20869fdff699","assets/ai-CXYzeblf.js":"b7474a4ddb5f","assets/calc-DDFRACcg.js":"1e4ffe2087b2","assets/courses-BRjinFfJ.js":"4e7c11a758a2","assets/en-DOW9zJNN.js":"11691500ad02","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-BUPfhn5Q.js":"d066b42d18d7","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-AYr8xIhH.css":"a9ff6f61da77","assets/index-DkiPAEHZ.js":"9310cad8f5cc","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-CCbDO1UV.js":"f08984fe6d35","assets/motivation-Cm-kaOnW.js":"9fd4b170a2bf","assets/node.browser-43j56N3E.js":"76d233f955a5","assets/node.browser-CDcrnu5d.js":"9390bc99d6a2","assets/openingCourses-CF_qAitT.js":"8b3840211831","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-CZyzmp-z.js":"85e347d485a9","assets/reviewKeys-D04c7nzN.js":"6c65dd4b1d19","assets/sdk-C9zENYMh.js":"b7827d2268a7","assets/share-B4yCOQb0.js":"28579621077a","assets/sound-vFfRHeUM.js":"d3f0563668a8","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-xHMHjBoc.js":"b26bf90cdab8","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"36b814683b67","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "0e86d2d07d";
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
