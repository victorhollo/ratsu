// Finnish is the source language: every UI text is written in Finnish and wrapped in T().
// English comes from src/i18n/en.json (Finnish text → English), loaded only when English is chosen,
// so the Finnish app downloads nothing extra. A missing translation falls back to the Finnish text.
// The language is fixed for the page's life; changing it reloads the page.

export type Lang = 'fi' | 'en';
const KEY = 'ratsu.lang';
const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
export const LANG: Lang = stored === 'en' ? 'en' : 'fi';
/** the language choice shows in Settings once the English texts are done (or when English is already on) */
export const EN_READY = false;
export const LOCALE = LANG === 'en' ? 'en-GB' : 'fi-FI';

let DICT: Record<string, string> = {};

/** Loads the dictionary before the app's modules run, so module-level T() and tr() work too. */
export async function loadLang() {
  if (typeof document !== 'undefined') document.documentElement.lang = LANG;
  if (LANG === 'en') DICT = (await import('../i18n/en.json')).default as Record<string, string>;
}

export function setLang(l: Lang) {
  localStorage.setItem(KEY, l);
  location.reload();
}

/** T('Teksti') or T`${n} tehtävää`: the key of a template is its text with {0}, {1}… in place of the values. */
export function T(s: string | TemplateStringsArray, ...v: (string | number | null | undefined)[]): string {
  const key = typeof s === 'string' ? s : s.reduce((a, part, i) => `${a}{${i - 1}}${part}`);
  const out = DICT[key] ?? key;
  return v.length ? out.replace(/\{(\d+)\}/g, (_, i) => String(v[+i] ?? '')) : out;
}

/** Translates every string inside a data structure (lessons, courses). Strings without a translation stay as they are. */
export function tr<T>(data: T): T {
  if (LANG === 'fi') return data;
  const walk = (x: unknown): unknown =>
    typeof x === 'string' ? DICT[x] ?? x : Array.isArray(x) ? x.map(walk) : x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, walk(v)])) : x;
  return walk(data) as T;
}
