// A ripple over the board's squares, starting from one square. Remount (key) to play it again.
import type { CSSProperties } from 'react';

export function BoardWave({ from, flip, tone = 'good' }: { from: string; flip: boolean; tone?: 'good' | 'accent' }) {
  const x0 = flip ? 104 - from.charCodeAt(0) : from.charCodeAt(0) - 97;
  const y0 = flip ? Number(from[1]) - 1 : 8 - Number(from[1]);
  return (
    <div className={`bwave ${tone}`} aria-hidden>
      {Array.from({ length: 64 }, (_, i) => (
        <i key={i} style={{ '--d': `${Math.round(Math.hypot((i % 8) - x0, (i >> 3) - y0) * 55)}ms` } as CSSProperties} />
      ))}
    </div>
  );
}
