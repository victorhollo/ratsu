import { useMemo } from 'react';
import { CLS_INFO, type Cls, type GameAnalysis, type PlyAnalysis } from '../lib/analysis';
import type { Color } from '../lib/chessutil';
import { Card } from './ui';
import { T } from '../lib/i18n';

const ERR = new Set<Cls>(['blunder', 'mistake', 'miss']);
const PHASE_FI: Record<string, string> = { opening: T('avaukseen'), middlegame: T('keskipeliin'), endgame: T('loppupeliin') };

/** "180+2" → base 180 s, increment 2 s. */
function parseTc(tc?: string): { base?: number; inc: number } {
  const m = tc?.match(/^(\d+)(?:\+(\d+))?$/);
  return m ? { base: +m[1], inc: +(m[2] ?? 0) } : { inc: 0 };
}

const secs = (s: number) => (s >= 60 ? T`${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`);
const moveNo = (p: PlyAnalysis) => `${Math.ceil(p.ply / 2)}.${p.color === 'b' ? '..' : ''} ${p.san}`;

export interface TimeMove {
  p: PlyAnalysis;
  spent: number;
}

/** Seconds spent on each of one side's moves, from the clock left after each move. */
export function timeMoves(a: GameAnalysis, side: Color): TimeMove[] {
  const { base, inc } = parseTc(a.meta.timeControl);
  const out: TimeMove[] = [];
  let prev = base;
  for (const p of a.plies) {
    if (p.color !== side) continue;
    if (p.clock === undefined) return [];
    if (prev !== undefined) out.push({ p, spent: Math.max(0, prev - p.clock + inc) });
    prev = p.clock;
  }
  return out;
}

/** One sentence about how the clock was used, picked from what stands out most. */
function timeLine(ms: TimeMove[], base?: number): string {
  const total = ms.reduce((t, m) => t + m.spent, 0);
  const avg = total / ms.length;
  const errs = ms.filter((m) => ERR.has(m.p.cls));
  const trouble = errs.filter((m) => m.p.tags.includes('timeTrouble'));
  const fast = errs.filter((m) => m.spent < Math.max(3, avg * 0.4));
  const slow = errs.filter((m) => m.spent > Math.max(20, avg * 3));
  const byPhase: Record<string, number> = {};
  for (const m of ms) byPhase[m.p.phase] = (byPhase[m.p.phase] ?? 0) + m.spent;
  const open = (byPhase.opening ?? 0) / (total || 1);
  if (trouble.length >= 2 && trouble.length * 2 >= errs.length)
    return T`${trouble.length} virhettä ${errs.length}:stä tuli aikapulassa. Säästä aikaa avauksessa, niin loppupelissä ehdit miettiä.`;
  if (fast.length >= 2 && fast.length * 2 >= errs.length)
    return T`${fast.length} virhettä tuli nopeasti, alle ${Math.round(Math.max(3, avg * 0.4))} sekunnissa. Katso ennen siirtoa, mitä vastustaja uhkaa.`;
  if (slow.length >= 1)
    return T`Pitkän mietinnän jälkeen tuli virhe ${slow.length === 1 ? T('kerran') : T`${slow.length} kertaa`}. Jos et löydä selvää siirtoa, valitse turvallinen vaihtoehto.`;
  if (open > 0.3 && base && total > base * 0.3) return T`Käytit avaukseen ${Math.round(open * 100)} % ajastasi. Tutut avaukset kannattaa pelata nopeammin.`;
  const top = Object.entries(byPhase).sort((x, y) => y[1] - x[1])[0];
  return errs.length ? T`Eniten aikaa kului ${PHASE_FI[top[0]] ?? T('peliin')}. Kello ei selitä tämän pelin virheitä.` : T('Ajankäyttö oli tasaista, eikä kello aiheuttanut virheitä.');
}

/** Time spent per move as bars (errors coloured), with the longest think and errors in time trouble. */
export function TimeUse({ a, side, ply, onSelect }: { a: GameAnalysis; side: Color; ply: number; onSelect: (ply: number) => void }) {
  const ms = useMemo(() => timeMoves(a, side), [a, side]);
  if (ms.length < 5) return null;
  const { base } = parseTc(a.meta.timeControl);
  const max = Math.max(...ms.map((m) => m.spent), 1);
  const avg = ms.reduce((t, m) => t + m.spent, 0) / ms.length;
  const longest = ms.reduce((x, y) => (y.spent > x.spent ? y : x));
  const errs = ms.filter((m) => ERR.has(m.p.cls));
  const trouble = errs.filter((m) => m.p.tags.includes('timeTrouble')).length;
  const left = ms[ms.length - 1].p.clock!;
  return (
    <Card>
      <div className="ins-head">
        <h3>{T('Ajankäyttö')}</h3>
        {a.meta.timeControl && <span className="muted small">{a.meta.timeControl.replace(/^(\d+)/, (s) => (+s >= 60 ? `${+s / 60} min` : `${s} s`))}</span>}
      </div>
      <p className="time-line">{timeLine(ms, base)}</p>
      <div className="time-bars" role="list" aria-label={T('Aika siirroittain')}>
        {ms.map((m) => (
          <button
            key={m.p.ply}
            role="listitem"
            className={m.p.ply === ply ? 'on' : ''}
            style={{ height: `${Math.max(3, (m.spent / max) * 100)}%`, background: ERR.has(m.p.cls) ? CLS_INFO[m.p.cls].color : undefined }}
            title={`${moveNo(m.p)}: ${secs(m.spent)}`}
            aria-label={`${moveNo(m.p)}: ${secs(m.spent)}`}
            onClick={() => onSelect(m.p.ply)}
          />
        ))}
      </div>
      <dl className="time-stats">
        <div>
          <dt>{T('Keskimäärin')}</dt>
          <dd>{secs(avg)}</dd>
        </div>
        <div>
          <dt>{T('Pisin mietintä')}</dt>
          <dd>
            <button className="link" onClick={() => onSelect(longest.p.ply)}>{secs(longest.spent)}</button>
            <small> {moveNo(longest.p)}</small>
          </dd>
        </div>
        <div>
          <dt>{errs.length ? T('Virheet aikapulassa') : T('Kelloa jäljellä')}</dt>
          <dd>{errs.length ? `${trouble}/${errs.length}` : secs(left)}</dd>
        </div>
      </dl>
    </Card>
  );
}
