// Minimal TS/TSX string lexer for scripts/i18n.mjs.
/** Minimal lexer: yields string tokens {kind, value, start, end, tagged, parts}. Handles comments, regex literals and nested templates. */
export function lex(src) {
  const out = [];
  let i = 0, prev = '';
  const isRegexStart = () => /^$|[(,=:[!&|?{};+\-*%~^]$|\b(return|typeof|case|in|of|delete|void|throw|new)$/.test(prev);
  const readStr = (q) => { let s = '', j = i + 1; for (; j < src.length && src[j] !== q; j++) { if (src[j] === '\\') { s += src[j] + src[j + 1]; j++; } else s += src[j]; } return { raw: s, end: j + 1 }; };
  const readTpl = (at) => {
    const parts = [], exprs = []; let s = '', j = at + 1;
    while (j < src.length && src[j] !== '`') {
      if (src[j] === '\\') { s += src[j] + src[j + 1]; j += 2; continue; }
      if (src[j] === '$' && src[j + 1] === '{') {
        parts.push(s); s = '';
        let depth = 1, k = j + 2;
        while (k < src.length && depth) {
          const c = src[k];
          if (c === '`') { k = readTpl(k).end; continue; }
          if (c === "'" || c === '"') { const save = i; i = k; k = readStr(c).end; i = save; continue; }
          if (c === '{') depth++; else if (c === '}') depth--;
          k++;
        }
        exprs.push(src.slice(j + 2, k - 1));
        j = k; continue;
      }
      s += src[j]; j++;
    }
    parts.push(s);
    return { parts, exprs, end: j + 1 };
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === '/' && src[i + 1] !== '>' && isRegexStart()) { let j = i + 1, cls = false; for (; j < src.length; j++) { if (src[j] === '\\') { j++; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; else if (src[j] === '\n') break; } i = j + 1; prev = 'x'; continue; }
    if (c === "'" || c === '"') { const r = readStr(c); out.push({ kind: 'str', raw: r.raw, start: i, end: r.end, tagged: src.slice(Math.max(0, i - 2), i) === 'T(' }); i = r.end; prev = 'x'; continue; }
    if (c === '`') { const r = readTpl(i); out.push({ kind: 'tpl', parts: r.parts, exprs: r.exprs, start: i, end: r.end, tagged: src[i - 1] === 'T' && !/[\w$]/.test(src[i - 2] ?? '') }); for (const e of r.exprs) out.push(...lex(e).map((t) => ({ ...t, start: i, end: i }))); i = r.end; prev = 'x'; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; prev = src.slice(i, j); i = j; continue; }
    prev = c; i++;
  }
  return out;
}
export const unesc = (s) => s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (_, e) => e[0] === 'u' ? String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ''), 16)) : e[0] === 'x' ? String.fromCharCode(parseInt(e.slice(1), 16)) : ({ n: '\n', t: '\t' })[e] ?? e);
export const keyOf = (tok) => tok.kind === 'str' ? unesc(tok.raw) : tok.parts.map(unesc).reduce((a, p, i) => `${a}{${i - 1}}${p}`);

