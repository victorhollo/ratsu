import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CLS_INFO, formatScore, winPctWhite, type Cls, type GameAnalysis } from '../lib/analysis';
import { ClsIcon } from './ClsIcon';

const MARK = new Set<Cls>(['blunder', 'mistake', 'miss', 'brilliant', 'great']);

/** Monotone cubic interpolation (Fritsch–Carlson) → smooth path without overshoot. */
export function monotonePath(pts: [number, number][]): string {
  const n = pts.length;
  if (n < 2) return '';
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1));
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) {
    const v = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    t.push(Number.isFinite(v) ? v : 0);
  }
  t.push(m[n - 2]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + h * t[i]).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - h * t[i + 1]).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`;
  }
  return d;
}

/** Advantage chart: white area = White is better, dark = Black. Click or drag to jump to a move. */
export const EvalGraph = memo(function EvalGraph({
  a, ply, onSelect, compact = false,
}: { a: GameAnalysis; ply: number; onSelect: (ply: number) => void; compact?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: compact ? 64 : 130 });
  const [hover, setHover] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = a.positions.length - 1;
  const { w: W, h: H } = size;
  const pad = 4;
  const x = (i: number) => (n ? (i / n) * W : 0);
  const wp = useMemo(
    () =>
      a.positions.map((p) => {
        if (p.terminal === 'mate') return p.fen.split(' ')[1] === 'w' ? 0 : 100;
        const s = p.lines[0]?.s;
        return s ? winPctWhite(s) : 50;
      }),
    [a],
  );
  const y = (i: number) => pad + (1 - wp[i] / 100) * (H - 2 * pad);

  const curve = useMemo(() => monotonePath(wp.map((_, i) => [x(i), y(i)])), [wp, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  const phaseCuts = useMemo(() => a.plies.filter((p, i) => i > 0 && p.phase !== a.plies[i - 1].phase).map((p) => p.ply - 1), [a]);

  if (n < 1) return null;

  const idxAt = (clientX: number) => {
    const r = wrap.current!.getBoundingClientRect();
    return Math.max(0, Math.min(n, Math.round(((clientX - r.left) / r.width) * n)));
  };
  const hp = hover !== null && hover > 0 ? a.plies[hover - 1] : null;
  const cur = Math.max(0, Math.min(n, ply));

  return (
    <div
      ref={wrap}
      className={`evalgraph-wrap evalgraph ${compact ? 'compact' : ''}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onSelect(idxAt(e.clientX));
      }}
      onPointerMove={(e) => {
        const i = idxAt(e.clientX);
        if (e.pointerType === 'mouse') setHover(i);
        if (e.buttons === 1) onSelect(i);
      }}
      onPointerLeave={() => setHover(null)}
      role="slider"
      aria-label="Arviokäyrä"
      aria-valuemin={0}
      aria-valuemax={n}
      aria-valuenow={cur}
    >
      <svg width={W} height={H} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="eg-white" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d9d9de" />
          </linearGradient>
          <clipPath id="eg-clip">
            <rect width={W} height={H} rx={compact ? 12 : 14} />
          </clipPath>
        </defs>
        <g clipPath="url(#eg-clip)">
          <rect width={W} height={H} fill="#2c2c2e" />
          <path d={`${curve}L${W},${H}L0,${H}Z`} fill="url(#eg-white)" />
          {phaseCuts.map((i) => (
            <line key={i} x1={x(i)} x2={x(i)} y1={0} y2={H} stroke="rgba(142,142,147,.35)" strokeWidth={1} />
          ))}
          <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="rgba(142,142,147,.7)" strokeWidth={1} strokeDasharray="3 4" />
          <path d={curve} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth={1} />
          {hover !== null && hover !== cur && <line x1={x(hover)} x2={x(hover)} y1={0} y2={H} stroke="rgba(10,132,255,.45)" strokeWidth={1.5} />}
          <line x1={x(cur)} x2={x(cur)} y1={0} y2={H} stroke="#0a84ff" strokeWidth={2} />
          {a.plies.map((p) =>
            MARK.has(p.cls) ? (
              <circle
                key={p.ply}
                cx={x(p.ply)}
                cy={y(p.ply)}
                r={compact ? 3.2 : p.ply === cur ? 5.5 : 4.5}
                fill={CLS_INFO[p.cls].color}
                stroke="#1c1c1e"
                strokeWidth={1.5}
              />
            ) : null,
          )}
          {!MARK.has(a.plies[cur - 1]?.cls) && <circle cx={x(cur)} cy={y(cur)} r={compact ? 3 : 4} fill="#0a84ff" stroke="#fff" strokeWidth={1.5} />}
        </g>
      </svg>
      {hp && (
        <div className="eg-tip" style={{ left: Math.max(60, Math.min(W - 60, x(hover!))) }}>
          <ClsIcon cls={hp.cls} size={16} title={false} />
          <span>
            {Math.ceil(hp.ply / 2)}
            {hp.color === 'w' ? '.' : '…'} {hp.san}
          </span>
          <span className="muted">{formatScore(a.positions[hp.ply]?.lines[0]?.s)}</span>
        </div>
      )}
    </div>
  );
});
