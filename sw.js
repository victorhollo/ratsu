// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-CsjK-fC6.js":"e73f2c70ee47","assets/Achievements-CNCn1QPE.js":"b3d57f70188a","assets/App-DCIEdaA7.js":"0f9d2e295045","assets/Basics-DFkWZRNZ.js":"a4883b348091","assets/Board-CMEdiHiC.js":"cb75a89156c6","assets/Brilliants-Cm6o_dRz.js":"178933f00ef1","assets/Campaign-lG6dwZRy.js":"07fba05e3f2a","assets/Coach-BL8ftMSL.js":"153ef6c75b34","assets/CoachChat-BLar-Rx-.js":"1525ca8caf4c","assets/Coords-BvJVgA1N.js":"0b69d21669d4","assets/Endgames-Ck3fHLim.js":"4b5a18625eff","assets/EngineLines-BC50KveP.js":"50ea8957b05a","assets/FreeBoard-CMQ9Qzsf.js":"da11b7c2cc69","assets/Gambits-oQm6vk1l.js":"69f8bf9c4432","assets/Gloss-Cvxjw9a-.js":"65e677c9c309","assets/Guess-eqw2IKxx.js":"7d43a713509b","assets/Kertaus-Co_5F1hO.js":"ddd49534126f","assets/Material-BBdXUou_.js":"9b8473508731","assets/Motivation-C2N46uYc.js":"70677e67949f","assets/MoveList-Cq7-bVyn.js":"2018af93ba22","assets/Openings-DStM0U5_.js":"cb1458270e4e","assets/Play-fMAFYOZj.js":"288e006ff111","assets/Practice-DJpC95AN.js":"8c7e4242034c","assets/PrintSheet-nypnZMGX.js":"3c73d2b2c0c7","assets/PuzzleSolver-CpD3aEwb.js":"121f7d12072b","assets/Quiz-D0uVmZ3E.js":"aedaa3427303","assets/RepBuilder-DQRSIL4n.js":"2f1b636a1969","assets/Repertoire-CB5Eiy6m.js":"a516c1cdc5b9","assets/Review-C6T5MkMn.js":"7d3dab51322a","assets/Rules-CvMcFA7u.js":"8d4dc1b0699e","assets/Settings-Dp5dy4Vy.js":"a7e38347496c","assets/Stats-BXA5U4Pe.js":"53b0ccedbb50","assets/Strategy-CPhNnq3-.js":"f7aaa4faf88c","assets/Tactics-ChSGoTCX.js":"7dee03b0e2d3","assets/Tree-ByEJUSwP.js":"f6a47baaa932","assets/Vision-BUDcCXlR.js":"39f24afe6488","assets/ai-B1dL49zt.js":"db79f2401a34","assets/calc-DBKSmgs3.js":"8e55b5e435e4","assets/courses--LuKGy0T.js":"a69f85edaab4","assets/en-VZ-16Wq8.js":"797b4cf67475","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/humanBot-Crq6rUnb.js":"8f1f42482e0a","assets/index-AYr8xIhH.css":"a9ff6f61da77","assets/index-Nd8YBBB6.js":"7eff31f08cab","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BLxL28fD.js":"d8beb8e531f0","assets/motivation-BhOHp0Xt.js":"69827e5b0adb","assets/node.browser-BaguZRny.js":"2a7dcd94f296","assets/node.browser-CwcjrEzw.js":"cd1ce4596f41","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-Dhj0fCBf.js":"394a82780e88","assets/reviewKeys-BTJTbthn.js":"26caa23ae665","assets/sdk-BxImdUWi.js":"ac94e35b8214","assets/share-B15tbL3f.js":"01702e97cb85","assets/sound-CFc8sYrq.js":"4283138a8f81","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-DU6TSBCQ.js":"deb7f952302b","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"d849eab041b9","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "30c105da2a";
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
