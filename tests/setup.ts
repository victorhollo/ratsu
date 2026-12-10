import { readFileSync } from 'fs';
// Browser stand-ins: an in-memory localStorage and fetch() that serves files from public/.
const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: (i: number) => [...mem.keys()][i] ?? null,
  get length() { return mem.size; },
};
Object.defineProperty(globalThis.localStorage, 'keys', { value: () => [...mem.keys()] });
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async (u: any) =>
  typeof u === 'string' && u.startsWith('/') ? new Response(readFileSync(new URL('../public' + u, import.meta.url))) : realFetch(u);
