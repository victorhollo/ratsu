import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type WheelEvent } from 'react';
import fall from '../assets/art/fall.webp';
import king from '../assets/art/king.webp';
import knight from '../assets/art/knight.webp';
import pawn from '../assets/art/pawn.webp';
import pawns from '../assets/art/pawns.webp';
import play from '../assets/art/play.webp';
import queen from '../assets/art/queen.webp';
import steps from '../assets/art/steps.webp';
import { SAN } from '../lib/moveLinks';
import { Icon } from './Icon';
import { T } from '../lib/i18n';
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
    <div className={`progress ${label ? 'labeled' : ''}`} role="progressbar" aria-label={label ?? T('Edistyminen')} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
      {label && <span className="progress-label">{label}</span>}
    </div>
  );
}

/** Loading placeholder: a still grey board or card shape (no spinning), with the text for screen readers. */
export function Spinner({ text, board }: { text?: string; board?: boolean }) {
  return (
    <div className={`skel ${board ? 'board-skel' : ''}`} role="status" aria-live="polite">
      {board && <div className="skel-board" />}
      <div className="skel-lines">
        <i />
        <i />
        <span className="muted small">{text ?? T('Ladataan…')}</span>
      </div>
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

/**
 * Board pages where the page itself never scrolls (desktop): the side column does, also with the wheel over the board.
 * A change of `view` starts the new content from its top.
 */
export function useStill(view?: string) {
  const side = useRef<HTMLDivElement>(null);
  const shown = useRef(view);
  useLayoutEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    side.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [view]);
  const onWheel = (e: WheelEvent) => {
    if (!e.ctrlKey) side.current?.scrollBy(0, e.deltaY * (e.deltaMode ? 40 : 1));
  };
  return { side, onWheel };
}

/** Content that keeps the tallest height it has had, so that what is below it stays put. */
export function Steady({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let width = 0;
    let max = 0;
    const fit = () => {
      const { offsetWidth: w, offsetHeight: h } = inner.current!;
      if (!h) return; // hidden tab
      if (w !== width) max = 0;
      width = w;
      max = Math.max(max, h);
      box.current!.style.minHeight = `${max}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(inner.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

export function NavButtons({ onFirst, onPrev, onNext, onLast, children }: { onFirst: () => void; onPrev: () => void; onNext: () => void; onLast: () => void; children?: ReactNode }) {
  return (
    <div className="navbtns">
      <button onClick={onFirst} aria-label={T('Alkuun')}><Icon name="first" /></button>
      <button onClick={onPrev} aria-label={T('Edellinen')}><Icon name="back" /></button>
      <button onClick={onNext} aria-label={T('Seuraava')}><Icon name="chev" /></button>
      <button onClick={onLast} aria-label={T('Loppuun')}><Icon name="last" /></button>
      {children}
    </div>
  );
}

/** Very small markdown renderer for AI replies: paragraphs, lists, **bold**. */
export function Markdown({ text, linker }: { text: string; linker?: () => (t: string) => ReactNode }) {
  const link = linker?.() ?? ((t: string) => t);
  const inline = (s: string) => rich(s, link);
  // a list right under its lead-in is still a list
  const blocks = text.replace(/^(?!\s*[-*]\s)(.+)\n(?=\s*[-*]\s)/gm, '$1\n\n').split(/\n{2,}/);
  return (
    <div className="md">
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => ITEM.test(l))) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const items = lines.map((l, j) => <li key={j}>{inline(l.replace(ITEM, ''))}</li>);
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

// "7. a3 oli virhe" is a move, not item 7
const ITEM = new RegExp(`^\\s*([-*]|\\d+\\.(?!\\s${SAN}))\\s`);

function rich(s: string, link: (t: string) => ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(<span key={`t${last}`}>{link(s.slice(last, m.index))}</span>);
    out.push(m[1] ? <strong key={m.index}>{link(m[1])}</strong> : <code key={m.index}>{link(m[2])}</code>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(<span key={`t${last}`}>{link(s.slice(last))}</span>);
  return out;
}

/** List row: title, subtitle, optional right part, arrow. `solo` makes it a card of its own. */
export function HubItem({ title, sub, onClick, right, solo }: { title: ReactNode; sub?: ReactNode; onClick: () => void; right?: ReactNode; solo?: boolean }) {
  return (
    <button className={`hub-item ${solo ? 'solo' : ''}`} onClick={onClick}>
      <span className="t">
        {title}
        {sub && <small>{sub}</small>}
      </span>
      {right}
      <span className="chev">
        <Icon name="arrow" />
      </span>
    </button>
  );
}

/** The one main action of a page: black pill joined to an orange arrow. */
export function Go({ children, onClick, wide, disabled }: { children: ReactNode; onClick: () => void; wide?: boolean; disabled?: boolean }) {
  return (
    <button className={`go ${wide ? 'wide' : ''}`} onClick={onClick} disabled={disabled}>
      <span>{children}</span>
      <i className="go-arr">
        <Icon name="arrow" />
      </i>
    </button>
  );
}

// b: height of the piece's base in its picture, c: its centre across, r: empty share on the right, k: size factor
const ART = {
  king: { src: king, b: 0.882, c: 0.457, r: 0.377, k: 1 },
  queen: { src: queen, b: 0.873, c: 0.459, r: 0.375, k: 1 },
  knight: { src: knight, b: 0.863, c: 0.438, r: 0.364, k: 1 },
  pawn: { src: pawn, b: 0.809, c: 0.465, r: 0.371, k: 1 },
  pawns: { src: pawns, b: 0.771, c: 0.481, r: 0.173, k: 0.85 },
  play: { src: play, b: 0.795, c: 0.47, r: 0.229, k: 0.95 },
  fall: { src: fall, b: 0.834, c: 0.566, r: 0.079, k: 0.85 },
  steps: { src: steps, b: 0.777, c: 0.462, r: 0.152, k: 0.85 },
};
export type ArtName = keyof typeof ART;

/** A 3D piece. Its place and size come from the parent's CSS. */
export function Art({ name }: { name: ArtName }) {
  const a = ART[name];
  return <img className="art" src={a.src} alt="" width={560} height={560} draggable={false} style={{ '--b': a.b, '--c': a.c, '--r': a.r, '--k': a.k } as CSSProperties} />;
}

/** Page title; the piece stands on the top edge of the card that follows. */
export function PageHead({ title, grey, sub, art }: { title: ReactNode; grey?: ReactNode; sub?: ReactNode; art?: ArtName }) {
  return (
    <header className={`phead ${art ? 'has-art' : ''}`}>
      <h1 className="large-title">
        {title}
        {grey && <span>{grey}</span>}
      </h1>
      {sub && <p className="sub">{sub}</p>}
      {art && <Art name={art} />}
    </header>
  );
}

/** Link back to the parent page. */
export function Back({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a href={`#/${to}`} className="back">
      <Icon name="back" /> {children}
    </a>
  );
}

/** Tiny line chart for a numeric series (oldest → newest); the orange dot is now. */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const W = 300;
  const H = 60;
  const lo = Math.min(...values);
  const span = Math.max(...values) - lo || 1;
  const y = (v: number) => H - 6 - ((v - lo) / span) * (H - 12);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * W).toFixed(1)},${y(v).toFixed(1)}`).join('');
  return (
    <div className="spark" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <i style={{ top: `${(y(values[values.length - 1]) / H) * 100}%` }} />
    </div>
  );
}

/** Content that opens with a short height animation (grid rows 0fr → 1fr) when it appears. */
export function Reveal({ children }: { children: ReactNode }) {
  const [anim, setAnim] = useState(true);
  return (
    <div className={`reveal ${anim ? 'anim' : ''}`} onAnimationEnd={(e) => e.target === e.currentTarget && setAnim(false)}>
      <div>{children}</div>
    </div>
  );
}

/** A calm goal moment (boss beaten, lessons done): one big number and a success sound, no confetti. */
export function Milestone({ big, text }: { big: string; text: string }) {
  // loaded on demand: the sound module would otherwise pull the board code into the first download
  useEffect(() => void import('../lib/sound').then((m) => m.playMoveSound('success')), []);
  return (
    <div className="milestone" role="status">
      <b>{big}</b>
      <span>{text}</span>
    </div>
  );
}
