import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CLS_INFO, type Cls, type GameAnalysis } from '../lib/analysis';
import type { Color } from '../lib/chessutil';
import { bandOf, bandRating, coachLine, ownComparable, trainingFor, verdict, vsBand, vsOwn, type Metric } from '../lib/insights';
import { navigate } from '../lib/router';
import { n1, loadAllGames, useGameIndex, type StoredGame } from '../lib/storage';
import { monotonePath } from './EvalGraph';
import { Icon } from './Icon';
import { TimeUse } from './TimeUse';
import { Card } from './ui';
import { T } from '../lib/i18n';

/** Per-game insights: comparison bars, a coach line and per-move accuracy for both players. */
export const Insights = memo(function Insights({
  a, id, me, ply, onSelect,
}: { a: GameAnalysis; id: string; me?: Color; ply: number; onSelect: (ply: number) => void }) {
  const [side, setSide] = useState<Color>(me ?? 'w');
  const [mode, setMode] = useState<'band' | 'own'>('band');
  const [games, setGames] = useState<StoredGame[] | null>(null);
  const indexSize = useGameIndex().length;
  useEffect(() => {
    let live = true;
    loadAllGames(60).then((g) => live && setGames(g));
    return () => {
      live = false;
    };
  }, [indexSize]);
  const ownN = games ? ownComparable(games, id) : 0;
  const canOwn = ownN >= 5;
  const useOwn = mode === 'own' && canOwn && !!games;

  const rating = bandRating(a, side);
  const band = bandOf(rating);
  const metrics = useMemo(
    () => (useOwn ? vsOwn(a, side, games!, id) : vsBand(a, side, band.mid)),
    [a, side, useOwn, games, id, band.mid],
  );
  const coach = coachLine(metrics);
  const train = coach.weakest ? trainingFor(coach.weakest) : null;
  const name = (c: Color) => (c === 'w' ? a.meta.white : a.meta.black);

  return (
    <>
      <Card>
        <div className="ins-coach">
          <span className="ins-avatar">
            <Icon name="spark" />
          </span>
          <div className="ins-bubble">
            {coach.text}
            {train && (
              <button className="btn small" onClick={() => navigate(train.route)}>
                {train.label} <Icon name="chev" />
              </button>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <div className="ins-head">
          <h3>{T('Missä olit tässä pelissä')}</h3>
          <span className="muted small">{useOwn ? T`vs omat ${ownN} peliäsi` : T`vs ${band.lo}–${band.hi}`}</span>
        </div>
        <div className="ins-controls">
          {!me && (
            <div className="seg">
              {(['w', 'b'] as Color[]).map((c) => (
                <button key={c} className={side === c ? 'on' : ''} onClick={() => setSide(c)}>
                  {c === 'w' ? T('Valkea') : T('Musta')}
                </button>
              ))}
            </div>
          )}
          <div className="seg">
            <button className={!useOwn ? 'on' : ''} onClick={() => setMode('band')}>{T('Tasoryhmä')}</button>
            <button
              className={useOwn ? 'on' : ''}
              disabled={!canOwn}
              title={canOwn ? undefined : T('Analysoi vähintään 5 omaa peliä')}
              onClick={() => setMode('own')}
            >
              {T('Omat pelit')}
            </button>
          </div>
        </div>
        <div className="ins-rows">
          {metrics.map((m) => (
            <InsightRow key={m.key} m={m} />
          ))}
        </div>
        <p className="muted small ins-note">
          {useOwn
            ? T('Verrattu muihin analysoimiisi peleihin, joissa pelasit samalla nimellä.')
            : T`Verrattu tyypillisiin ${band.lo}–${band.hi}-tasoisiin pelaajiin (arvio).${canOwn ? '' : T(' Kun olet analysoinut 5 omaa peliä, voit verrata myös omiin peleihisi.')}`}
        </p>
      </Card>

      <TimeUse a={a} side={side} ply={ply} onSelect={onSelect} />

      <Card>
        <div className="ins-head">
          <h3>{T('Tarkkuus siirroittain')}</h3>
        </div>
        <div className="ins-legend">
          <span>
            <i className="me" /> {name(side)}
          </span>
          <b className="me">{n1(a.accuracy[side])}</b>
          <b>{n1(a.accuracy[side === 'w' ? 'b' : 'w'])}</b>
          <span>
            {name(side === 'w' ? 'b' : 'w')} <i />
          </span>
        </div>
        <AccuracyChart a={a} side={side} ply={ply} onSelect={onSelect} />
      </Card>
    </>
  );
});

function InsightRow({ m }: { m: Metric }) {
  const v = verdict(m.q);
  // bar: centre = typical; fill from the centre to this game's position
  const pos = m.q * 100;
  const left = Math.min(50, pos);
  const width = Math.abs(pos - 50);
  return (
    <div className="ins-row">
      <span className="ins-label">
        {m.label}
        <small>{m.value}</small>
      </span>
      <span className="ins-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} aria-label={m.label}>
        <span className="mid" />
        <span className={`fill ${v.tone}`} style={{ left: `${left}%`, width: `${width}%` }} />
        <span className={`dot ${v.tone}`} style={{ left: `${pos}%` }} />
      </span>
      <span className={`ins-verdict ${v.tone}`}>{v.text}</span>
    </div>
  );
}

const MARK = new Set<Cls>(['blunder', 'mistake', 'miss']);

function AccuracyChart({ a, side, ply, onSelect }: { a: GameAnalysis; side: Color; ply: number; onSelect: (ply: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  const H = 104;
  const pad = 8;
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = a.plies.length;
  const x = (k: number) => (n > 1 ? ((k - 1) / (n - 1)) * (W - 2 * pad) + pad : W / 2);
  const y = (acc: number) => pad + (1 - acc / 100) * (H - 2 * pad);
  const paths = useMemo(() => {
    const line = (c: Color) => monotonePath(a.plies.filter((p) => p.color === c).map((p) => [x(p.ply), y(p.accuracy)] as [number, number]));
    return { me: line(side), opp: line(side === 'w' ? 'b' : 'w') };
  }, [a, side, W]); // eslint-disable-line react-hooks/exhaustive-deps
  if (n < 2) return null;
  const idxAt = (clientX: number) => {
    const r = wrap.current!.getBoundingClientRect();
    const k = Math.round(((clientX - r.left - pad) / Math.max(1, r.width - 2 * pad)) * (n - 1)) + 1;
    return Math.max(1, Math.min(n, k));
  };
  const cur = ply >= 1 && ply <= n ? ply : null;
  return (
    <div
      ref={wrap}
      className="acc-chart"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onSelect(idxAt(e.clientX));
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) onSelect(idxAt(e.clientX));
      }}
      role="slider"
      aria-label={T('Tarkkuus siirroittain')}
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={cur ?? 0}
    >
      <svg width={W} height={H} style={{ display: 'block' }}>
        {[50, 100].map((v) => (
          <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="rgba(150,140,130,.25)" strokeWidth={1} strokeDasharray={v === 50 ? '3 4' : undefined} />
        ))}
        <path d={paths.opp} fill="none" stroke="#a59d95" strokeWidth={1.6} />
        <path d={paths.me} fill="none" stroke="var(--text)" strokeWidth={2.4} />
        {cur && <line x1={x(cur)} x2={x(cur)} y1={0} y2={H} stroke="#e9501f" strokeWidth={1.5} />}
        {a.plies.map((p) =>
          p.color === side && MARK.has(p.cls) ? (
            <circle key={p.ply} cx={x(p.ply)} cy={y(p.accuracy)} r={p.ply === cur ? 6 : 4.5} fill={CLS_INFO[p.cls].color} stroke="var(--card2)" strokeWidth={1.5} />
          ) : null,
        )}
      </svg>
    </div>
  );
}
