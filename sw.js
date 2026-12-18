// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BQswpTxR.js":"02b468a598cb","assets/Achievements-BX4vA-uy.js":"f92c382f27f6","assets/App-Dg2ZYLwY.js":"a925c1932b39","assets/Basics-DQ4FZdLM.js":"c61d33fa1078","assets/Board-dOKay0RG.js":"91a971d514a8","assets/Brilliants-CLcxQxTD.js":"dcfdab94b767","assets/Campaign-Bw-z7iAK.js":"ed9056992151","assets/Coach-Kvp9q3_u.js":"2f9295f265c4","assets/CoachChat-D4ZyjubD.js":"335306a9dec1","assets/Coords-h0ZK7bGq.js":"7cc296a18360","assets/Endgames-CcmuGqYs.js":"3121e05e6863","assets/EngineLines-DCePQvoc.js":"7c54335f9021","assets/FreeBoard-6B0zWrm5.js":"5e0321fb920b","assets/Gambits-NXwgVkHt.js":"8984de13b5e7","assets/Gloss-DLUwwQRK.js":"63293140cb68","assets/Guess-Dg_6om4s.js":"984b63f41991","assets/Kertaus-BXP7d6vh.js":"aae4a218ffc1","assets/Material-hbVmaOn6.js":"f680f767bd0a","assets/Motivation-BY_CxtDj.js":"fe95216d98e6","assets/MoveList-i81Mko7f.js":"744f72589a65","assets/Openings-CLWa9LWQ.js":"7711924c8011","assets/Play-BM9wIMIe.js":"b7c12a0779b9","assets/Practice-CE8hZWXm.js":"85632d414a8a","assets/PrintSheet-CVpUByoJ.js":"d1fbbc5127c6","assets/PuzzleSolver-DoBlH-gG.js":"f8ac82aaa9f8","assets/Quiz-BNlLwIX0.js":"2325f73001e4","assets/RepBuilder-C9tRxCZq.js":"7bc38e386024","assets/Repertoire-SJ5eTZmE.js":"fb1f4bea0d21","assets/Review-FfTfBnRd.js":"5a7a4d137992","assets/Rules-BA9rZ9yE.js":"91e48943b0f7","assets/Settings-C4iaew_r.js":"9cc05a5c86ff","assets/Stats-omRFoHp_.js":"6cfb5803929f","assets/Strategy-2OCAIzxW.js":"431ba283a975","assets/Tactics-BrVLE2Hp.js":"031c99c5cc8d","assets/Tree-D0xbyV98.js":"db0542fd8559","assets/Vision-DkHdpKln.js":"3d841bfa9e62","assets/ai-DLOiKDX6.js":"cd69730528fe","assets/calc-DPA0YgK8.js":"725e2d55220b","assets/courses-mk1hMGFG.js":"713e11957692","assets/en-DHX2T_6a.js":"b3e951a96d9c","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-BcvCASz6.css":"db5438229121","assets/index-C74g-JSM.js":"3f60cef9f6d9","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-7IPLQL0I.js":"16de88ca5264","assets/motivation-ByUmHWIK.js":"64fa3e50c780","assets/node.browser-BHRT1ijn.js":"035cb775db6d","assets/node.browser-COXGKfEi.js":"6f89a9cc139c","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-D27e-SWn.js":"b402697d9b49","assets/reviewKeys-BqXfTSHx.js":"5459871de9e0","assets/sdk-DCBd1RCV.js":"f0480fe8d345","assets/share-BTm6Aub4.js":"f3e8eeb2c776","assets/sound-C0MucArP.js":"1b0957022b38","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-ydhOrrej.js":"5a19fb1833e1","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"86fed638a2bb","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "44045e9686";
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
