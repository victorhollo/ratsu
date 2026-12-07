import { memo } from 'react';

export interface ArrowSpec {
  from: string;
  to: string;
  color: string;
  /** 0–1; left out = the normal strength */
  opacity?: number;
}

// Geometry in square units (the layer's viewBox is 8×8).
const SHAFT = 0.2;
const HEAD_W = 0.56;
const HEAD_L = 0.44;
const TIP_BACK = 0.1; // tip stops a little short of the target centre
const TIP_BACK_SHARED = 0.3; // …more when several arrows point at the same square

type P = [number, number];

/** Arrow colour without its alpha: the whole arrow is drawn at one opacity so shaft and head never double up. */
function solid(c: string): string {
  const m = c.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  return m ? `rgb(${m[1]},${m[2]},${m[3]})` : c;
}

function centre(sq: string, flip: boolean): P {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return flip ? [7 - f + 0.5, r + 0.5] : [f + 0.5, 7 - r + 0.5];
}

function arrowShape(a: ArrowSpec, flip: boolean, shared: boolean) {
  const s = centre(a.from, flip);
  const t = centre(a.to, flip);
  const dx = t[0] - s[0];
  const dy = t[1] - s[1];
  const knight = (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
  // knight moves bend: long leg first, then the short one into the target
  const corner: P | null = knight ? (Math.abs(dy) > Math.abs(dx) ? [s[0], t[1]] : [t[0], s[1]]) : null;
  const last = corner ?? s;
  const len = Math.hypot(t[0] - last[0], t[1] - last[1]);
  const u: P = [(t[0] - last[0]) / len, (t[1] - last[1]) / len];
  const n: P = [-u[1], u[0]];
  const back = shared ? TIP_BACK_SHARED : TIP_BACK;
  const tip: P = [t[0] - u[0] * back, t[1] - u[1] * back];
  const base: P = [tip[0] - u[0] * HEAD_L, tip[1] - u[1] * HEAD_L];
  // the shaft runs slightly into the head so no seam shows between them
  const shaftEnd: P = [base[0] + u[0] * 0.04, base[1] + u[1] * 0.04];
  const pts = [s, ...(corner ? [corner] : []), shaftEnd].map((p) => p.map((v) => v.toFixed(3)).join(' '));
  const head = [
    [base[0] + (n[0] * HEAD_W) / 2, base[1] + (n[1] * HEAD_W) / 2],
    tip,
    [base[0] - (n[0] * HEAD_W) / 2, base[1] - (n[1] * HEAD_W) / 2],
  ]
    .map((p) => p.map((v) => v.toFixed(3)).join(','))
    .join(' ');
  return { d: 'M' + pts.join(' L'), head };
}

/** Engine / coach / user arrows drawn over the board as clean, single-opacity shapes. */
export const BoardArrows = memo(function BoardArrows({ arrows, flip }: { arrows: ArrowSpec[]; flip: boolean }) {
  if (!arrows.length) return null;
  return (
    <svg className="arrow-layer" viewBox="0 0 8 8" aria-hidden>
      {arrows.map((a) => {
        const shared = arrows.some((b) => b.to === a.to && b.from !== a.from);
        const { d, head } = arrowShape(a, flip, shared);
        const c = solid(a.color);
        return (
          <g key={a.from + a.to + c} className="arw" style={a.opacity === undefined ? undefined : { opacity: a.opacity }}>
            <path d={d} fill="none" stroke={c} strokeWidth={SHAFT} strokeLinejoin="round" />
            <polygon points={head} fill={c} strokeLinejoin="round" stroke={c} strokeWidth={0.02} />
          </g>
        );
      })}
    </svg>
  );
});
