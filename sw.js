// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-ya45vDvY.js":"55361f3f2c70","assets/Achievements-Dt6TbIUY.js":"3592b66c84b7","assets/App-DS1Yw4zT.js":"f6129f56313d","assets/Basics-T7Oojccd.js":"5d786f19822a","assets/Board-B2Uqjs01.js":"61a4ff444dc1","assets/Campaign-D5o01AnS.js":"c2fd61d0ffe5","assets/Coach--f0lxti4.js":"9783a9087324","assets/CoachChat-DJmXHWmb.js":"17a544d81547","assets/Coords-Cl2m-g9p.js":"1ebfec0ec972","assets/Endgames-BOUXPEUx.js":"3fe2a03c663c","assets/EngineLines-D94lBupo.js":"08e17fe9a727","assets/FreeBoard-z7ZG-A_H.js":"ffb013ccdae1","assets/Gambits-xbYrH5b7.js":"13581afeaea6","assets/Gloss-BFdTutFD.js":"4884315db872","assets/Guess-59EIRiOL.js":"f80386d1106f","assets/Kertaus-OAmlDU76.js":"1b8603005b96","assets/Material-BzuzLQpM.js":"02057705f503","assets/Motivation-C0D-V_hw.js":"1f692a65ee87","assets/MoveList-HaDoX_6a.js":"e038a245bccc","assets/Openings-CVWAL8Q2.js":"debc5989dc08","assets/Play-BGFxmnnL.js":"35f022c7b11b","assets/Practice-C4pe9iSZ.js":"cac00cbec63f","assets/PrintSheet-C4POeNlO.js":"3ef1d6261f7a","assets/PuzzleSolver-CRsImGmQ.js":"135ee592d75f","assets/Quiz-D2a_P3nb.js":"72ce6c616eab","assets/RepBuilder-CoHRg0FO.js":"206631249bfc","assets/Repertoire-ByMyeOzP.js":"4864bb0e515d","assets/Review-C4-j65Wl.js":"92eb56b9bdb6","assets/Rules-il2ddH9t.js":"cb5c09cc00a7","assets/Settings-BfsRbIwL.js":"d263dc2ab768","assets/Stats-DZkbFLul.js":"49e20eae7c0c","assets/Strategy-CvUleluX.js":"2a26c9ecb7c1","assets/Tactics-BQKRbL3J.js":"03ddf5388ed9","assets/Tree-DiEZurdp.js":"062060ac7629","assets/Vision-CLwaOHdh.js":"633770819b23","assets/ai-B72cgjBe.js":"84c9fc3ea939","assets/calc-B5z5JR7K.js":"dfde27e84bba","assets/courses-B8f6tDIS.js":"e5cb6b72cf18","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-B3y0_19b.css":"75a98dbdf3ee","assets/index-Cc4Ed8B5.js":"7ae1df25c2c4","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-CM9XloX8.js":"5edcc01b1c83","assets/motivation-mkmOgJ88.js":"1860c4f6efd0","assets/node.browser-B6y7LQej.js":"caa6adbe4fc9","assets/node.browser-BOXrD5DJ.js":"b7ea1f44594c","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-ChkihJ2t.js":"62623d5d30a4","assets/reviewKeys-D0NGXt7Y.js":"82396cab42f3","assets/sdk-X0UlOLSu.js":"2dfa99b8917c","assets/share-B56oc00I.js":"0cdd3d5cb731","assets/sound-C2UXHfIm.js":"e66cfe787085","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-CZRcUO--.js":"ad864b4fb941","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"0923c793b6fc","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "ad3f1dc429";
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
