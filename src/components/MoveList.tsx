import { memo, useEffect, useMemo, useRef } from 'react';
import type { Cls } from '../lib/analysis';
import { ClsIcon } from './ClsIcon';

export interface ListMove {
  san: string;
  cls?: Cls;
}

const Cell = memo(function Cell({ p, san, cls, cur, onSelect }: { p: number; san: string; cls?: Cls; cur: boolean; onSelect: (ply: number) => void }) {
  return (
    <button className={`mv ${cur ? 'cur' : ''}`} onClick={() => onSelect(p)}>
      {cls && <ClsIcon cls={cls} size={15} />}
      {san}
    </button>
  );
});

/** Two-column move list. `ply` is the number of moves played in the shown position (0 = start). */
export const MoveList = memo(function MoveList({
  moves, ply, onSelect, startColor = 'w', startNumber = 1,
}: { moves: ListMove[]; ply: number; onSelect: (ply: number) => void; startColor?: 'w' | 'b'; startNumber?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  // keep the current move visible; measured after paint so it never delays the click itself
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const box = ref.current;
      const el = box?.querySelector<HTMLElement>('.mv.cur');
      if (!box || !el || box.scrollHeight <= box.clientHeight) return;
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.top < b.top || r.bottom > b.bottom - 4) box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
    });
    return () => cancelAnimationFrame(id);
  }, [ply]);

  const rows = useMemo(() => {
    const out: { num: number; w?: number; b?: number }[] = [];
    const offset = startColor === 'b' ? 1 : 0;
    for (let i = 0; i < moves.length; i++) {
      const k = i + offset;
      const num = startNumber + Math.floor(k / 2);
      if (k % 2 === 0 || !out.length) out.push({ num });
      const row = out[out.length - 1];
      if (k % 2 === 0) row.w = i + 1;
      else row.b = i + 1;
    }
    return out;
  }, [moves, startColor, startNumber]);

  const cell = (p?: number) => {
    if (!p) return <span className="mv empty">…</span>;
    const m = moves[p - 1];
    return <Cell p={p} san={m.san} cls={m.cls} cur={p === ply} onSelect={onSelect} />;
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
});
