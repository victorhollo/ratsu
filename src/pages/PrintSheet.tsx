import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { MiniBoard } from '../components/Board';
import { Back, PageHead, Spinner } from '../components/ui';
import { loadPuzzles, pickPuzzle, puzzleStats, type Puzzle } from '../lib/puzzles';
import { T } from '../lib/i18n';

const N = 12;
interface Item { fen: string; side: 'w' | 'b'; answer: string; rating: number }
function toItem(p: Puzzle): Item {
  const c = new Chess(p.fen);
  const mv = (u: string) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
  mv(p.moves[0]);
  const fen = c.fen();
  const side = c.turn();
  const moveNo = +fen.split(' ')[5];
  const sans = p.moves.slice(1).map((u) => mv(u).san);
  const answer = sans.map((s, i) => {
    const n = moveNo + Math.floor((i + (side === 'b' ? 1 : 0)) / 2);
    if (i === 0) return side === 'w' ? `${n}. ${s}` : `${n}… ${s}`;
    return (i + (side === 'b' ? 1 : 0)) % 2 === 0 ? `${n}. ${s}` : s;
  }).join(' ');
  return { fen, side, answer, rating: p.rating };
}

/** A printable sheet of 12 puzzles at your level, answers at the bottom. */
export function PrintSheet() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    loadPuzzles().then((list) => {
      const seen = new Set<string>();
      const out: Item[] = [];
      const r = puzzleStats.get().rating;
      for (let k = 0; k < N * 3 && out.length < N; k++) {
        const p = pickPuzzle(list, r, undefined, seen);
        if (!p) break;
        seen.add(p.id);
        out.push(toItem(p));
      }
      setItems(out);
    });
  }, [n]);
  if (!items) return <Spinner text={T('Kootaan tehtäviä…')} />;
  return (
    <div className="page print-page">
      <div className="no-print">
        <Back to="taktiikka">{T('Taktiikka')}</Back>
        <PageHead title={T('Tehtäväarkki.')} grey={T('Ratkaise paperilla.')} sub={T`${N} tehtävää tasollasi (${puzzleStats.get().rating}). Vastaukset ovat lopussa.`} />
        <div className="row wrap">
          <button className="btn primary" onClick={() => window.print()}>{T('Tulosta')}</button>
          <button className="btn" onClick={() => setN(n + 1)}>{T('Uudet tehtävät')}</button>
        </div>
      </div>
      <h1 className="print-only">{T('Ratsu – tehtäväarkki')}</h1>
      <div className="sheet-grid">
        {items.map((it, i) => (
          <figure key={i} className="sheet-item">
            <MiniBoard fen={it.fen} orientation={it.side === 'w' ? 'white' : 'black'} />
            <figcaption><strong>{i + 1}.</strong> {it.side === 'w' ? T('Valkea') : T('Musta')} {T('siirtää')}</figcaption>
          </figure>
        ))}
      </div>
      <section className="sheet-answers">
        <h2 className="sec-h">{T('Vastaukset')}</h2>
        <ol>
          {items.map((it, i) => (
            <li key={i}>{it.answer} <span className="muted small">({it.rating})</span></li>
          ))}
        </ol>
      </section>
    </div>
  );
}
