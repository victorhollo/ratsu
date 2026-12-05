import type { ReactNode } from 'react';
import { CLS_INFO, type Cls } from '../lib/analysis';

// Glyphs are drawn around (0,0) in a 20×20 badge (radius 10), white on the class colour.
const bang = (x: number, s = 1) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <path d="M0-5.2V1.2" strokeWidth={2.5} />
    <circle cx={0} cy={4.7} r={1.45} fill="#fff" stroke="none" />
  </g>
);
const quest = (x: number, s = 1) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <path d="M-2.75-2.5a2.75 2.75 0 1 1 4.3 2.27C.5.45 0 .95 0 1.8v.15" strokeWidth={2.4} />
    <circle cx={0} cy={4.75} r={1.45} fill="#fff" stroke="none" />
  </g>
);

const star = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 2.55 : 6;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a) + 0.45).toFixed(2)}`);
  }
  return pts.join(' ');
})();

const GLYPH: Record<Cls, ReactNode> = {
  brilliant: (
    <>
      {bang(-2.6)}
      {bang(2.6)}
    </>
  ),
  great: bang(0),
  best: <polygon points={star} fill="#fff" stroke="#fff" strokeWidth={0.9} />,
  excellent: (
    <g fill="#fff" stroke="none">
      <rect x={-5.6} y={-0.6} width={2.6} height={6.4} rx={0.8} />
      <path d="M-1.9 5.8h5.1c.95 0 1.7-.6 1.95-1.5l1.05-4.1c.3-1.15-.55-2.25-1.75-2.25H1.9l.45-2.35c.2-1.1-.55-2.1-1.6-2.1-.4 0-.7.2-.9.55L-1.9-.4z" />
    </g>
  ),
  good: <path d="M-4.6.3l3 3 6.2-6.4" strokeWidth={2.5} />,
  book: (
    <g>
      <path d="M0-3.3C-1.7-4.5-3.7-4.8-5.6-4.5v8.2c1.9-.3 3.9 0 5.6 1.2 1.7-1.2 3.7-1.5 5.6-1.2v-8.2C3.7-4.8 1.7-4.5 0-3.3z" fill="#fff" stroke="none" />
      <path d="M0-3.1v7.6" strokeWidth={1.1} stroke={CLS_INFO.book.color} />
    </g>
  ),
  inaccuracy: (
    <>
      {quest(-2.4, 0.86)}
      {bang(3.3, 0.86)}
    </>
  ),
  mistake: quest(0),
  miss: <path d="M-3.9-3.9l7.8 7.8M3.9-3.9l-7.8 7.8" strokeWidth={2.5} />,
  blunder: (
    <>
      {quest(-3.1, 0.82)}
      {quest(3.1, 0.82)}
    </>
  ),
  forced: <path d="M-4.8 0h8.6M.6-3.6L4.2 0 .6 3.6" strokeWidth={2.3} />,
};

/** Round chess.com-style classification badge, drawn as crisp SVG. */
export function ClsIcon({ cls, size = 20, title = true }: { cls: Cls; size?: number; title?: boolean }) {
  const i = CLS_INFO[cls];
  return (
    <span className="cls-icon" style={{ width: size, height: size }} title={title ? i.label : undefined}>
      <svg viewBox="-10 -10 20 20" aria-label={i.label} role="img">
        <circle r={10} fill={i.color} />
        <circle r={10} fill="url(#cls-shine)" />
        <circle r={9.4} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={0.8} />
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
          {GLYPH[cls]}
        </g>
      </svg>
    </span>
  );
}

/** Shared gradient defs used by every ClsIcon. Render once near the app root. */
export function ClsDefs() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="cls-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0.04} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
      </defs>
    </svg>
  );
}
