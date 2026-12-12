import { useMemo } from 'react';
import { material, parseFen } from '../lib/chessutil';
import { useSettings } from '../lib/storage';
import { pieceUrl } from './Board';
import { T } from '../lib/i18n';

const ORDER = ['q', 'r', 'b', 'n', 'p'] as const;

/** Material lead of white in pawns, and the pieces each side has more of than the other. */
function balance(fen: string) {
  const b = parseFen(fen);
  const extra = { w: [] as string[], b: [] as string[] };
  for (const t of ORDER) {
    const d = b.reduce((s, p) => (p?.type === t ? s + (p.color === 'w' ? 1 : -1) : s), 0);
    for (let i = 0; i < Math.abs(d); i++) extra[d > 0 ? 'w' : 'b'].push(t);
  }
  return { lead: material(b, 'w') - material(b, 'b'), extra };
}

/** One player's side of the balance: what they are up, e.g. the opponent's knight and "+3". */
export function Material({ fen, color, showEven }: { fen: string; color: 'w' | 'b'; showEven?: boolean }) {
  const { pieceSet } = useSettings();
  const { lead, extra } = useMemo(() => balance(fen), [fen]);
  const mine = color === 'w' ? lead : -lead;
  const opp = color === 'w' ? 'b' : 'w';
  return (
    <span className="mat" title={T('Materiaali sotilaina')}>
      {extra[color].map((t, i) => (
        <img key={i} className={i && extra[color][i - 1] === t ? 'same' : ''} src={pieceUrl(pieceSet, opp + t.toUpperCase())} alt="" />
      ))}
      {mine > 0 ? <b aria-label={T`Materiaalijohto ${mine}`}>+{mine}</b> : mine === 0 && showEven ? <span className="muted"><span className="mat-w">{T('materiaali')} </span>{T('tasan')}</span> : null}
    </span>
  );
}

export function materialText(fen: string): string {
  const { lead } = balance(fen);
  return lead ? T`Materiaali: ${lead > 0 ? T('valkea') : T('musta')} +${Math.abs(lead)}` : T('Materiaali: tasan');
}
