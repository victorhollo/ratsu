// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-Br-f4ZV2.js":"44b6fb1d1006","assets/Achievements-DerzZopd.js":"7baf111e3ecc","assets/App-BFnw04kp.js":"ec406e7d5932","assets/Basics-WAdUnZC7.js":"9bdf8b1a1ec8","assets/Board-C3PDDnwR.js":"c7ea057bedea","assets/Brilliants-DFZrkCBh.js":"bf04728c9ae4","assets/Campaign-DOpqX7iL.js":"c4c33e30063f","assets/Coach-C-NgurA0.js":"00d7b79083f1","assets/CoachChat-CrZiXNDk.js":"265cca7d3244","assets/Coords-B2YodDf2.js":"896b8a5b678e","assets/Endgames-CajiIXEs.js":"8535518bc7f1","assets/EngineLines-DFrl9INl.js":"f28f0ede03cb","assets/FreeBoard-3uAKSTiy.js":"cefdf5de333c","assets/Gambits-BWH8cqEk.js":"2a1b5beee885","assets/Gloss-BMd9xndL.js":"9a8cb951b600","assets/Guess-Bdyd9AjA.js":"1dc9d8dd444a","assets/Kertaus-CfAYcAwh.js":"3dc82ebd9521","assets/Material-C1HsbU4z.js":"c71a5a721e39","assets/Motivation-BBJRUwjx.js":"2b9f9b420a3f","assets/MoveList-ms__WdrY.js":"209f0c4463da","assets/Openings-CafUBx41.js":"5e68553221d5","assets/Play-CHXiBn7I.js":"086c3316c08a","assets/Practice-D69mamzA.js":"0e25ebc1081c","assets/PrintSheet-BWhjiydm.js":"e0dff576d555","assets/PuzzleSolver-SEdlwZTs.js":"4b098b0c4a73","assets/Quiz-XuIIGrg8.js":"e7647663d6e3","assets/RepBuilder-C6pZhVaf.js":"b980aa7d161c","assets/Repertoire-CJW_Ci5D.js":"717d5694a1c8","assets/Review-y2hw0unF.js":"02908a83095a","assets/Rules-DkaStdfG.js":"0bca7625e671","assets/Settings-sgzVwzkr.js":"b7c3a9e6cbb2","assets/Stats-WAKv_tcz.js":"f039a973aaff","assets/Strategy-Cjl6QGYQ.js":"596e69d8fa97","assets/Tactics-0MMrma-h.js":"dd7af87ab1d2","assets/Tree-DaaOupso.js":"769be9c3d8ad","assets/Vision-BfSRCW0w.js":"abd6d1046408","assets/ai-DF9K-X0Y.js":"da44b4a425c6","assets/calc--vhHBQQ7.js":"632a40348739","assets/courses-BSdxd9T_.js":"84e1e010e1d8","assets/en-DHX2T_6a.js":"b3e951a96d9c","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-DpH7BOng.js":"ed22e791600a","assets/index-S0Ev9aUm.css":"94e84fc3c874","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-DEIP1EaX.js":"97b8f2c9a0b0","assets/motivation-CnA9aQB4.js":"435841445528","assets/node.browser-BWZ56_t8.js":"77bcaee67439","assets/node.browser-CqNovuMD.js":"5694f802148a","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-Dp4bTgu5.js":"8529b58b8623","assets/reviewKeys-D0mD9_K2.js":"5a5cf02ae753","assets/sdk-B15pc7Ce.js":"667d8c741bd0","assets/share-B3oALoQG.js":"1cebdb603713","assets/sound-CJN8fI7S.js":"0bd8b4d03374","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-ByYk3PGf.js":"0c9700d7d2ac","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"49da11204258","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "3c4550bb71";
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
