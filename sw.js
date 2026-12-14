// Offline: on install every file of this build is cached (unchanged files are copied from the old cache,
// so an update downloads only what changed). Pages: network first. Everything else: cache first.
const FILES = {"apple-touch-icon.png":"ce85ebc9d8a4","assets/About-BlcJrSdj.js":"2fbab8a5771a","assets/Achievements-Bk4kgfBY.js":"2e592c9ecdd7","assets/App-DpHpCYR8.js":"76e4b72c4e6c","assets/Basics-DtakcCrX.js":"dcbfe8a229f7","assets/Board-BiZHIHUC.js":"89c3545d4322","assets/Campaign-_sAJ225B.js":"ba0316cdc825","assets/Coach-CwyNFcNR.js":"2e90dd9f9e13","assets/CoachChat-COy2FnYC.js":"e6e838c8be5b","assets/Coords-BabzcJPY.js":"2ee17333a52f","assets/Endgames-Cg4157CW.js":"175f32ebee2b","assets/EngineLines-DM9s3_iy.js":"85f5f00e7d64","assets/FreeBoard-BfT9Wh2s.js":"c0b8cd2fadb7","assets/Gambits-Ci8Ctfnj.js":"a3fff98b347b","assets/Gloss-Dg19mmmN.js":"acf7f5b3929f","assets/Guess-BLQ1o1R7.js":"a567cbee0179","assets/Kertaus-B6j0OoeX.js":"c710dbd863a5","assets/Material-DUHMJgYq.js":"c37e223336a7","assets/Motivation-DsDDaZm9.js":"c72de95334aa","assets/MoveList-_tbR5NlQ.js":"b2409c9296c6","assets/Openings-CTaiirgO.js":"4e699d577a42","assets/Play-DdFYdEFY.js":"ee50638fb464","assets/Practice-DW_gKzrf.js":"fd20d475802a","assets/PrintSheet-C3q66jB7.js":"4feb9619f35a","assets/PuzzleSolver-BeyCpodp.js":"8a82feef3f10","assets/Quiz-c2NhAIdB.js":"0ef1e7b4b4c4","assets/RepBuilder-BD_R_skt.js":"973717d4d68c","assets/Repertoire-DyVW_kW-.js":"05fc45c5d9c3","assets/Review-17JnH--J.js":"9cba99ff4db4","assets/Rules-UCempUWp.js":"62ab2d8da35b","assets/Settings-FeVLlD_d.js":"9fbec5dcbda3","assets/Stats-DDEQw2_X.js":"6441a058419d","assets/Strategy-Bg9K03KX.js":"2a66e6cde798","assets/Tactics-B2sVDtpJ.js":"30242fd6e6ff","assets/Tree-B1zcxyhD.js":"13ba496b4987","assets/Vision-TW9Jupur.js":"4666734e749a","assets/ai-DtnWohEz.js":"b1be19dc0cbd","assets/calc-Dnv_gqoK.js":"f578d3887269","assets/courses-JaX_AE-K.js":"f10168491c7e","assets/en-mhE4nSb-.js":"822bf157a556","assets/end-nzZMyzFJ.mp3":"3034f6d35313","assets/endgames-CiD_mio6.js":"74edbfc7a53d","assets/fall-CBmKr1QM.webp":"3075ecf28df8","assets/gambitBook-C2CZbItG.js":"fe57e8a18122","assets/geist-BgDaEnEv.woff2":"f49f83effead","assets/index-B3y0_19b.css":"75a98dbdf3ee","assets/index-DTVq5Hlc.js":"981772e8251d","assets/king-CpmN9tjf.webp":"5ca7ecae17bd","assets/knight-CrT3f8xW.webp":"1878c05cec77","assets/live-BZivh0cK.js":"b53c2095525d","assets/motivation-DmZQh4v7.js":"7eba1c9e9669","assets/node.browser-BXv-NAtz.js":"15d2e666775f","assets/node.browser-C8lAzFgo.js":"2fb23a04eb35","assets/openingCourses-mzfHJLMY.js":"5cd0924daca7","assets/pawn-D1CaKeyY.webp":"a8b9966bc648","assets/pawns-DKa5-WR8.webp":"eceabc167acf","assets/play-CVudcoDJ.webp":"74ca556f3054","assets/promote-BxdfkgPZ.mp3":"286a0b8dc5a9","assets/queen-DNhzZ_AM.webp":"2da8c8ff6ef9","assets/repertoire-B5_k1rrj.js":"c16dc0240467","assets/reviewKeys-C-P0tEo3.js":"c564c5996288","assets/sdk-BbdRwjoS.js":"711d1bbb89c9","assets/share-BMMLukZM.js":"a8f5a072d4d1","assets/sound-BD-CWqOd.js":"82bc5b04f6fe","assets/stage-CcHPCUhk.webp":"a24416be826d","assets/steps-DDg-2RvE.webp":"aaca158f986d","assets/strategy-osIKSJ17.js":"ad29ae93b7eb","assets/structures-BR6Zl9PC.js":"2bbbd5cc7938","data/openings.json":"2a5aabc3c196","data/puzzles.json":"08b372c7f2d4","engine/stockfish-19-lite-single.js":"c7ca5e62fbae","engine/stockfish-19-lite-single.wasm":"069b9798ab38","favicon.png":"7ba5ff96bae4","icon-192.png":"4d067016ebc3","icon-512.png":"ca69c85ac86b","icon-maskable.png":"e6b1d19ec617","index.html":"1e8f5dfeb4d1","manifest.webmanifest":"5726d96a0297","pieces/california/bB.svg":"4d518f5d4311","pieces/california/bK.svg":"4203159e20f3","pieces/california/bN.svg":"8e2d86d301e6","pieces/california/bP.svg":"e94b4b9bc3cf","pieces/california/bQ.svg":"3e0fb6921ed2","pieces/california/bR.svg":"28e06ff94565","pieces/california/wB.svg":"2b3b93df6aa2","pieces/california/wK.svg":"8f252e20b53c","pieces/california/wN.svg":"25f06d715b1f","pieces/california/wP.svg":"5bba630ea0f1","pieces/california/wQ.svg":"aa17b4af0404","pieces/california/wR.svg":"54178bf84907","pieces/cburnett/bB.svg":"500c20801956","pieces/cburnett/bK.svg":"fad4831ab4e7","pieces/cburnett/bN.svg":"79ecc86304ff","pieces/cburnett/bP.svg":"a532f28af643","pieces/cburnett/bQ.svg":"cdd6e0d5b379","pieces/cburnett/bR.svg":"d2c1a4b3b3ad","pieces/cburnett/wB.svg":"1744f5ef3bcc","pieces/cburnett/wK.svg":"f1044c0f9f29","pieces/cburnett/wN.svg":"b20c46059a0f","pieces/cburnett/wP.svg":"604d92549618","pieces/cburnett/wQ.svg":"d3a54fcecae2","pieces/cburnett/wR.svg":"86b399306ecc","pieces/maestro/bB.svg":"3eb82dd47e7a","pieces/maestro/bK.svg":"ba13b5bdd7ba","pieces/maestro/bN.svg":"8cd7ecb40b57","pieces/maestro/bP.svg":"ba4cd8ad50de","pieces/maestro/bQ.svg":"34761c726e40","pieces/maestro/bR.svg":"ac4821215e7b","pieces/maestro/wB.svg":"58785d5d2616","pieces/maestro/wK.svg":"8d47fcb48e79","pieces/maestro/wN.svg":"fec8d3046d3d","pieces/maestro/wP.svg":"19c7a4cc3c22","pieces/maestro/wQ.svg":"1e74c70b7709","pieces/maestro/wR.svg":"22c1cfda96ce","pieces/staunty/bB.svg":"b7c053824118","pieces/staunty/bK.svg":"1290475edb02","pieces/staunty/bN.svg":"a190b7ee42d4","pieces/staunty/bP.svg":"34a974793a54","pieces/staunty/bQ.svg":"a39653feb271","pieces/staunty/bR.svg":"60458ce08814","pieces/staunty/wB.svg":"4c5f6a5e706b","pieces/staunty/wK.svg":"a9d1a347c694","pieces/staunty/wN.svg":"8860add61a2d","pieces/staunty/wP.svg":"e147021a8b7b","pieces/staunty/wQ.svg":"0f29ac55c25b","pieces/staunty/wR.svg":"55e53fc00f67"};
const VERSION = "800380ac8d";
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
