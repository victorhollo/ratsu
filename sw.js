// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BX3K_IHs.js":"47a7f6f68d4e","assets/Achievements-DXB4DBU4.js":"e17e48934af9","assets/App-Br_FWYbQ.js":"1c7df756471c","assets/Basics-DkQSZtCr.js":"bc6325780515","assets/Board-1EDl8NZL.js":"58b1b3e07e8c","assets/Brilliants--OPN80Dm.js":"9ea8a8451714","assets/Campaign-BvHUTbVE.js":"fbaa0583070a","assets/Coach-B-m22-3q.js":"6a424da0b17b","assets/CoachChat-DA5BJ5Xl.js":"2d46254d9eec","assets/Coords-DIxppJLu.js":"794cc7a27625","assets/Endgames-mh2Bu2B2.js":"6709da138894","assets/EngineLines-CnwznIOu.js":"5c152d0037f2","assets/FreeBoard-CrpO9WHQ.js":"972765e45c69","assets/Gambits-C70YQVBR.js":"66259e06d71f","assets/Gloss-D6_g58Rt.js":"fc1731f1414d","assets/Guess-DDmLOzxp.js":"4a51f8728ee7","assets/Kertaus-C1bDAYP4.js":"01b295d1aadd","assets/Material-kjW5Y363.js":"403e5d70a00a","assets/Motivation-BJvGYQMO.js":"38c1c1336f65","assets/MoveList-DpahfFOZ.js":"d067e5b3d44b","assets/Openings-CyvUYbKh.js":"d4cc7aec6ca2","assets/Play-GgAxdYid.js":"06d1ff4a1131","assets/Practice-DAiRvuNT.js":"0374e6571e63","assets/PrintSheet-DKC1kcuu.js":"5f470002c3df","assets/PuzzleSolver-D62C3wA0.js":"31d98297f398","assets/Quiz-C5QHomsC.js":"4cb631be4981","assets/RepBuilder-Bsbf8ulB.js":"f425df7db190","assets/Repertoire-OcOfPiKH.js":"c28d2c2e66e5","assets/Review-E9N5nxor.js":"204e398504ec","assets/Rules-B6pg3t0K.js":"d6949c096c28","assets/Settings-BJKR5vPV.js":"496c26f15d3a","assets/Stats-OO0ZwaxX.js":"a3b9697ae48a","assets/Strategy-DToGBMNu.js":"9545be00ce51","assets/Tactics-f3_Apg43.js":"f741efa087b4","assets/Tree-cVngjYYe.js":"5b293bb48e16","assets/Vision-BZyZTzSH.js":"f491912e941d","assets/ai-ChEtFUJX.js":"fafb548c5367","assets/calc-D1_MlHDY.js":"956b17cfeab6","assets/courses-Dr8bggqE.js":"45ffba709bdd","assets/en-BKRUQ4P6.js":"311fe28a1359","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BT1URa4e.css":"fd8e8d2c0cb1","assets/index-K4Qmk83_.js":"c41772cb9a5b","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BFIRh3BF.js":"648cc4914a12","assets/motivation-CNXzaklf.js":"fd658563973c","assets/node.browser-Ca7BiLT1.js":"0fa5eea40dfc","assets/node.browser-cupDOVuC.js":"a473c483728d","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-620F18KZ.js":"71ff028ab774","assets/reviewKeys-BrO0kDwU.js":"27b5e1030c62","assets/sdk-Bod93_q8.js":"3722c370f27d","assets/share-BBPjH85O.js":"83d3d9b9d7ae","assets/sound-CCPSMhq8.js":"d064cbf210fb","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-uWLRTxOl.js":"a736a7e4cfb0","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"a80219de0bd0","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "16c5a68a83";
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
