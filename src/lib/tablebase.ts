// Lichess tablebase (≤ 7 pieces): exact result and best move when the network is there; otherwise nothing.
export interface Tb {
  /** for the side to move */
  cat: 'win' | 'draw' | 'loss';
  /** plies to mate, when known */
  dtm: number | null;
  best: string | null;
}

const cache = new Map<string, Promise<Tb | null>>();
export const tbPieces = (fen: string) => fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length;

export function probeTb(fen: string): Promise<Tb | null> {
  if (tbPieces(fen) > 7 || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve(null);
  const k = fen.split(' ').slice(0, 4).join(' ');
  let p = cache.get(k);
  if (!p) {
    p = (async () => {
      try {
        const r = await fetch(`https://tablebase.lichess.ovh/standard?fen=${encodeURIComponent(fen)}`, { signal: AbortSignal.timeout(6000) });
        if (!r.ok) throw new Error(String(r.status));
        const j = await r.json();
        const c: string = j.category;
        // cursed wins and blessed losses are draws under the 50-move rule
        const cat = c === 'win' || c === 'maybe-win' ? 'win' : c === 'loss' || c === 'maybe-loss' ? 'loss' : c === 'unknown' ? null : 'draw';
        if (!cat) return null;
        return { cat, dtm: typeof j.dtm === 'number' ? j.dtm : null, best: j.moves?.[0]?.uci ?? null } as Tb;
      } catch {
        cache.delete(k);
        return null;
      }
    })();
    cache.set(k, p);
  }
  return p;
}

/** The result for `me` when `turn` is to move. */
export const tbFor = (t: Tb, turn: 'w' | 'b', me: 'w' | 'b'): Tb['cat'] => (turn === me ? t.cat : t.cat === 'win' ? 'loss' : t.cat === 'loss' ? 'win' : 'draw');

export function tbText(t: Tb, turn: 'w' | 'b', me: 'w' | 'b'): string {
  const c = tbFor(t, turn, me);
  const n = t.dtm ? ` ${Math.ceil(Math.abs(t.dtm) / 2)} siirrossa` : '';
  return c === 'win' ? `Voitettu: matti${n}.` : c === 'loss' ? `Hävitty: matti${n}.` : 'Tasapeli parhaalla pelillä.';
}
