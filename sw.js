// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-DxfgELLq.js":"13125783e832","assets/Achievements-PMxEqxLT.js":"0d584649823a","assets/App-fm_MQTDM.js":"19c16bb3639d","assets/Basics-Cf3UToL0.js":"09bf01929eba","assets/Board-qrthKkZu.js":"83d6e7d51ed2","assets/Brilliants-DWZKMnqb.js":"66cf70e049d4","assets/Campaign-CxYAemNa.js":"1c1ecb844b32","assets/Coach-DqmSLb7y.js":"6d1959761cfd","assets/CoachChat-B1qqHb9z.js":"2f305fb66e3a","assets/Coords-AWrpqyAY.js":"0e2f725466bd","assets/Endgames--kCiqbqJ.js":"7cbd30c4f9fb","assets/EngineLines-CTQ8SBfC.js":"9fb8596e8f50","assets/FreeBoard-4OJZIeFr.js":"fe7caac160ef","assets/Gambits-CF-1gZ1I.js":"788ad127315f","assets/Gloss-CPxrNiNE.js":"aa618907f300","assets/Guess-dbfDfvSI.js":"e9454efb611f","assets/Kertaus-oaxbQ1em.js":"c26b579bfb1b","assets/Material-DyCWkfr4.js":"c12834e492ad","assets/Motivation-BjPGgoW5.js":"7b1edd8162af","assets/MoveList-DJ5QpAvo.js":"b45c2092d5d6","assets/Openings-xZ7Avb6j.js":"6efdaca97715","assets/Play-CW_kLU5u.js":"ad6ce5394e9f","assets/Practice-B4ScB1lt.js":"8cd61a7092a4","assets/PrintSheet-0HvhtKoi.js":"a9d4622e8d56","assets/PuzzleSolver-MMcp56v3.js":"b35eb4e5b20c","assets/Quiz-BMWaJabx.js":"27046866dfc9","assets/RepBuilder-mNRNiYbF.js":"a8cbffaa17d1","assets/Repertoire-C2EqN9VJ.js":"1381c884f28c","assets/Review-BBMHKB8Y.js":"9033857b80c9","assets/Rules-DFvh4XA3.js":"f725de85f8a3","assets/Settings-CrsmJtFE.js":"f397a3b052ad","assets/Stats-BFedPrOn.js":"f60cd9591896","assets/Strategy-DpptLObs.js":"f695639818b9","assets/Tactics-PqqHs64-.js":"09334d362f7a","assets/Tree-iZ3IDZfL.js":"bb62746b283b","assets/Vision-DPUP-Rfg.js":"81333679b23c","assets/ai-_DkH1yL0.js":"39a30486566f","assets/calc-lSfq6D_o.js":"378b9da9dd3f","assets/courses-CwZRFKsI.js":"4c729c192e67","assets/en-DHX2T_6a.js":"b3e951a96d9c","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BNuUDaPG.css":"3f1ad9d2f092","assets/index-iJSmQbow.js":"8c5d53ea2f4a","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DF7GTWep.js":"3bc2c1806c09","assets/motivation-d-MmiRYy.js":"6b555894fec7","assets/node.browser-BAxZgGzT.js":"5f34290d76d1","assets/node.browser-ClLEbVJ7.js":"9a0b475a074d","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-DhFcOMGP.js":"8572c2ec3ef5","assets/reviewKeys-BtTaswMi.js":"ca42e053b596","assets/sdk-BH4tdIIW.js":"bba157c90152","assets/share-BFZwKLnD.js":"e92726dd8ff9","assets/sound-DdRqzzpo.js":"6166b430827b","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-MXsypFCh.js":"d4c3c9dbf267","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"0d3a64cf790b","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "01a2d164e4";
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
