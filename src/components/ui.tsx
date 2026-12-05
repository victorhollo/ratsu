import { useEffect, type ReactNode } from 'react';
import { Icon } from './Icon';
export { ClsIcon } from './ClsIcon';

export function Card({ title, children, actions, className = '' }: { title?: ReactNode; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-h">
          {title && <h2>{title}</h2>}
          {actions && <div className="card-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Progress({ value, max = 1, label }: { value: number; max?: number; label?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`progress ${label ? 'labeled' : ''}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
      {label && <span className="progress-label">{label}</span>}
    </div>
  );
}

export function Spinner({ text }: { text?: string }) {
  return (
    <div className="spinner-row">
      <span className="spinner" />
      {text}
    </div>
  );
}

/** Keyboard ← → navigation helper. */
export function useArrowKeys(onPrev: () => void, onNext: () => void, onFirst?: () => void, onLast?: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
      else if (e.key === 'ArrowUp' || e.key === 'Home') onFirst?.();
      else if (e.key === 'ArrowDown' || e.key === 'End') onLast?.();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
}

export function NavButtons({ onFirst, onPrev, onNext, onLast, children }: { onFirst: () => void; onPrev: () => void; onNext: () => void; onLast: () => void; children?: ReactNode }) {
  return (
    <div className="navbtns">
      <button onClick={onFirst} aria-label="Alkuun"><Icon name="first" /></button>
      <button onClick={onPrev} aria-label="Edellinen"><Icon name="back" /></button>
      <button onClick={onNext} aria-label="Seuraava"><Icon name="chev" /></button>
      <button onClick={onLast} aria-label="Loppuun"><Icon name="last" /></button>
      {children}
    </div>
  );
}

/** Very small markdown renderer for AI replies: paragraphs, lists, **bold**. */
export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="md">
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*([-*]|\d+\.)\s/.test(l))) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const items = lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*]|\d+\.)\s/, ''))}</li>);
          return ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
        }
        const h = /^(#{1,4})\s+(.*)$/.exec(b);
        if (h && lines.length === 1) return <h4 key={i}>{inline(h[2])}</h4>;
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(m[1] ? <strong key={m.index}>{m[1]}</strong> : <code key={m.index}>{m[2]}</code>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Large tappable list row (icon tile + title/subtitle + chevron), iOS settings style. */
export function HubItem({
  icon, color, title, sub, onClick, feature, right,
}: { icon: string; color: string; title: ReactNode; sub?: ReactNode; onClick: () => void; feature?: boolean; right?: ReactNode }) {
  return (
    <button className={`hub-item ${feature ? 'feature' : ''}`} onClick={onClick}>
      <span className="hub-ic" style={{ background: color }}>
        <Icon name={icon} />
      </span>
      <span className="t">
        {title}
        {sub && <small>{sub}</small>}
      </span>
      {right}
      <span className="chev">
        <Icon name="chev" />
      </span>
    </button>
  );
}

/** Tiny line chart for a numeric series (oldest → newest). */
export function Sparkline({ values, color = 'var(--accent)' }: { values: number[]; color?: string }) {
  if (values.length < 2) return null;
  const W = 300;
  const H = 60;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, H - 4 - ((v - lo) / span) * (H - 8)]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const id = `sp${values.length}${Math.round(lo)}${Math.round(hi)}`;
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.35} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${d}L${W},${H}L0,${H}Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
