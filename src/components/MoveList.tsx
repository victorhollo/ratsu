import { useEffect, useRef } from 'react';
import type { Cls } from '../lib/analysis';
import { ClsIcon } from './ClsIcon';

export interface ListMove {
  san: string;
  cls?: Cls;
}


/** Two-column move list. `ply` is the number of moves played in the shown position (0 = start). */
export function MoveList({
  moves, ply, onSelect, startColor = 'w', startNumber = 1,
}: { moves: ListMove[]; ply: number; onSelect: (ply: number) => void; startColor?: 'w' | 'b'; startNumber?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector('.mv.cur');
    if (el && ref.current) {
      const box = ref.current;
      const top = (el as HTMLElement).offsetTop - box.offsetTop;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 30) box.scrollTop = top - box.clientHeight / 2;
    }
  }, [ply]);

  const rows: { num: number; w?: number; b?: number }[] = [];
  const offset = startColor === 'b' ? 1 : 0;
  for (let i = 0; i < moves.length; i++) {
    const k = i + offset;
    const num = startNumber + Math.floor(k / 2);
    if (k % 2 === 0 || !rows.length) rows.push({ num });
    const row = rows[rows.length - 1];
    if (k % 2 === 0) row.w = i + 1;
    else row.b = i + 1;
  }
  const cell = (p?: number) => {
    if (!p) return <span className="mv empty">…</span>;
    const m = moves[p - 1];
    const c = m.cls ?? null;
    return (
      <button className={`mv ${p === ply ? 'cur' : ''}`} onClick={() => onSelect(p)}>
        {c && <ClsIcon cls={c} size={15} />}
        {m.san}
      </button>
    );
  };
  return (
    <div className="movelist" ref={ref}>
      {rows.map((r) => (
        <div className="mvrow" key={r.num}>
          <span className="mvnum">{r.num}.</span>
          {cell(r.w)}
          {r.b !== undefined || r.w !== undefined ? cell(r.b) : null}
        </div>
      ))}
    </div>
  );
}
