import { formatScore, winPctWhite } from '../lib/analysis';
import type { Score } from '../lib/engine';

export function EvalBar({ score, orientation = 'white' }: { score?: Score; orientation?: 'white' | 'black' }) {
  const wp = score ? winPctWhite(score) : 50;
  const label = score ? formatScore(score).replace('+', '') : '';
  const whiteBetter = wp >= 50;
  return (
    <div className={`evalbar ${orientation === 'black' ? 'flip' : ''}`} title={score ? formatScore(score) : ''}>
      <div className="evalbar-white" style={{ height: `${wp}%` }} />
      <span className={`evalbar-label ${whiteBetter ? 'w' : 'b'}`}>{label}</span>
    </div>
  );
}
