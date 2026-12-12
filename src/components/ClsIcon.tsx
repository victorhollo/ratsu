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

const GLYPH: Record<Cls, ReactNode> = {
  brilliant: (
    <>
      {bang(-2.6)}
      {bang(2.6)}
    </>
  ),
  great: bang(0),
  best: (
    <>
      <circle r={5.2} strokeWidth={2.2} />
      <circle r={1.9} fill="#fff" stroke="none" />
    </>
  ),
  excellent: <path d="M-4.6.3l3 3 6.2-6.4" strokeWidth={2.5} />,
  good: <circle r={2.6} fill="#fff" stroke="none" />,
  book: <path d="M-4.6-3.6h9.2M-4.6 0h9.2M-4.6 3.6h6" strokeWidth={2.1} />,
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

/** Round classification badge in Ratsu's own glyphs and colours, flat SVG. */
export function ClsIcon({ cls, size = 20, title = true }: { cls: Cls; size?: number; title?: boolean }) {
  const i = CLS_INFO[cls];
  return (
    <span className="cls-icon" style={{ width: size, height: size }} title={title ? i.label : undefined}>
      <svg viewBox="-10 -10 20 20" aria-label={i.label} role="img">
        <circle r={10} fill={i.color} />
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
          {GLYPH[cls]}
        </g>
      </svg>
    </span>
  );
}
