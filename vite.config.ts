import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Write the list of built files (with content hashes) into dist/sw.js, so it can cache them all for offline use. */
function precache(): Plugin {
  let out = 'dist';
  return {
    name: 'ratsu-precache',
    apply: 'build',
    configResolved(c) {
      out = c.build.outDir;
    },
    closeBundle() {
      const files: Record<string, string> = {};
      const walk = (d: string) => {
        for (const n of readdirSync(d)) {
          const p = join(d, n);
          if (statSync(p).isDirectory()) walk(p);
          else {
            const r = relative(out, p).split('\\').join('/');
            if (r === 'sw.js' || r.startsWith('.') || r.startsWith('esittely')) continue; // the landing page is not part of the app
            files[r] = createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 12);
          }
        }
      };
      walk(out);
      const sw = join(out, 'sw.js');
      // a change in the worker itself is a new version too
      const version = createHash('sha1').update(JSON.stringify(files) + readFileSync(sw, 'utf8')).digest('hex').slice(0, 10);
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('/*FILES*/ {}', JSON.stringify(files)).replace("/*VERSION*/ 'dev'", JSON.stringify(version)));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), precache()],
  server: { host: true },
});
