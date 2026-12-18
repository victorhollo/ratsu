import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type JSX, type ReactNode } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess, type Square } from 'chess.js';
import { CLS_INFO, type Cls } from '../lib/analysis';
import { playSan } from '../lib/sound';
import { useSettings } from '../lib/storage';
import { BoardArrows, type ArrowSpec } from './BoardArrows';
import { ClsIcon } from './ClsIcon';
import { T } from '../lib/i18n';

export interface BoardMove {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  uci: string;
  fenAfter: string;
}

export interface BoardArrow {
  from: string;
  to: string;
  color?: string;
  opacity?: number;
}

interface Props {
  fen: string;
  orientation?: 'white' | 'black';
  /** Which colour the user may move. */
  interactive?: 'w' | 'b' | 'both' | false;
  onMove?: (m: BoardMove) => void;
  lastMove?: [string, string] | null;
  arrows?: BoardArrow[];
  badge?: { square: string; cls: Cls } | null;
  highlights?: Record<string, CSSProperties>;
  animate?: boolean;
  /** Blindfold: pieces are hidden but still playable. */
  blind?: boolean;
}

export const PIECE_SETS = [
  { id: 'maestro', label: 'Maestro' },
  { id: 'staunty', label: 'Staunty' },
  { id: 'california', label: 'California' },
  { id: 'cburnett', label: T('Klassinen') },
];
export const BOARD_THEMES: Record<string, { label: string; light: string; dark: string }> = {
  kivi: { label: T('Kivi'), light: '#ede7df', dark: '#a99c90' },
  sini: { label: T('Sininen'), light: '#dfe4ea', dark: '#8597ab' },
  vihrea: { label: T('Vihreä'), light: '#eeeed2', dark: '#769656' },
  puu: { label: T('Puu'), light: '#f0d9b5', dark: '#b58863' },
  grafiitti: { label: T('Grafiitti'), light: '#c9ccd1', dark: '#6b7079' },
};

export const pieceUrl = (set: string, p: string) => `${import.meta.env.BASE_URL}pieces/${set}/${p}.svg`;
const PIECE_KEYS = ['wP', 'wN', 'wB', 'wR', 'wQ', 'wK', 'bP', 'bN', 'bB', 'bR', 'bQ', 'bK'];

// Pieces are inlined as SVG markup once loaded: an <img> that changes src (every move
// lands a "new" piece on its square) can flash blank for a frame, especially on iOS.
const svgSets = new Map<string, Record<string, string>>();
const loading = new Map<string, Promise<void>>();
const svgSubs = new Set<() => void>();
function loadSet(set: string) {
  if (svgSets.has(set)) return Promise.resolve();
  let pr = loading.get(set);
  if (!pr) {
    pr = Promise.all(
      PIECE_KEYS.map(async (k) => {
        const txt = await (await fetch(pieceUrl(set, k))).text();
        const pre = '__PID__';
        // ids get a per-square prefix at render time: duplicate ids across pieces make
        // Safari repaint gradient fills blank for a frame when one copy is removed
        return [
          k,
          txt
            .replace(/<\?xml[^>]*>/, '')
            .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
            .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
            .replace(/href="#([^"]+)"/g, `href="#${pre}$1"`),
        ] as const;
      }),
    )
      .then((entries) => {
        svgSets.set(set, Object.fromEntries(entries));
        svgSubs.forEach((f) => f());
      })
      .catch(() => {
        loading.delete(set);
      });
    loading.set(set, pr);
  }
  return pr;
}
function useSvgSet(set: string) {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    svgSubs.add(f);
    loadSet(set);
    return () => {
      svgSubs.delete(f);
    };
  }, [set]);
  return svgSets.get(set);
}

/** Inline SVG piece with ids unique to this element (duplicate ids make Safari blank gradient fills).
 * The id is per component instance, so the markup is stable and only parsed once – not on every move. */
function SvgPiece({ svg, k }: { svg: string; k: string }) {
  const uid = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '') + '-';
  const html = useMemo(() => ({ __html: svg.replaceAll('__PID__', uid) }), [svg, uid]);
  return <span className="pc" data-piece={k} dangerouslySetInnerHTML={html} />;
}

const pieceCache = new Map<string, Record<string, (p?: { square?: string }) => JSX.Element>>();
function piecesFor(set: string, svgs?: Record<string, string>) {
  const ck = set + (svgs ? ':svg' : ':img');
  let r = pieceCache.get(ck);
  if (!r) {
    r = Object.fromEntries(
      PIECE_KEYS.map((k) => [
        k,
        svgs
          ? () => <SvgPiece svg={svgs[k]} k={k} />
          : () => <img src={pieceUrl(set, k)} alt="" draggable={false} className="pc" data-piece={k} />,
      ]),
    );
    pieceCache.set(ck, r);
  }
  return r;
}

const LAST = 'rgba(240, 176, 48, 0.5)';
/** "Reduce motion" in the system settings: pieces jump instead of sliding. */
const CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEL = 'rgba(240, 160, 40, 0.7)';
const DOT = 'radial-gradient(circle, rgba(10,20,30,0.28) 22%, transparent 23.5%)';
const RING = 'radial-gradient(circle, transparent 66%, rgba(10,20,30,0.28) 67.5%)';
const CHECK = 'radial-gradient(circle, rgba(255,50,40,0.95) 0%, rgba(240,30,20,0.55) 38%, transparent 72%)';

const NO_ARROWS: never[] = [];
const ARROW_GREEN = 'rgb(62, 138, 48)';
const ARROWS = {
  colors: { default: '#e9501f', shift: '#3e8a30', ctrl: '#d63a2e', alt: '#3462a3', meta: '#c98a14' },
  color: '#e9501f',
  secondaryColor: '#3e8a30',
  tertiaryColor: '#d63a2e',
  arrowLengthReducerDenominator: 7,
  sameTargetArrowLengthReducerDenominator: 4,
  arrowWidthDenominator: 6,
  activeArrowWidthMultiplier: 0.9,
  // finished arrows are drawn by <BoardArrows>; the library only shows the one being dragged out
  opacity: 0,
  activeOpacity: 0.55,
  arrowStartOffset: 0,
};

const notation = (color: string): CSSProperties => ({
  color,
  fontSize: 'clamp(8px, 1.9vw, 11.5px)',
  fontWeight: 700,
  fontFamily: 'var(--font-text)',
});

const same = (x: unknown, y: unknown) => x === y || JSON.stringify(x) === JSON.stringify(y);
const BoardMemo = memo(BoardImpl, (a, b) =>
  (Object.keys({ ...a, ...b }) as (keyof Props)[]).every((k) =>
    k === 'lastMove' || k === 'arrows' || k === 'badge' || k === 'highlights' ? same(a[k], b[k]) : a[k] === b[k],
  ),
);

/** Skips re-rendering the (expensive) board when the parent re-renders with equal props, e.g. on every live-engine update. */
const PIECE_FI: Record<string, string> = { k: T('kuningas'), q: T('kuningatar'), r: T('torni'), b: T('lähetti'), n: T('ratsu'), p: T('sotilas') };
/** "Valkea ratsu f3": what a screen reader says after a move (the piece now standing on the target square). */
function sayMove(fen: string, sq: string) {
  const rows = fen.split(' ')[0].split('/');
  const row = rows[8 - Number(sq[1])] ?? '';
  let col = 0;
  for (const ch of row) {
    if (/\d/.test(ch)) col += Number(ch);
    else if (col++ === sq.charCodeAt(0) - 97) return `${ch === ch.toUpperCase() ? T('Valkea') : T('Musta')} ${PIECE_FI[ch.toLowerCase()]} ${sq}`;
  }
  return sq;
}

/** react-chessboard's pieces are unnamed buttons: give each a name ("Valkea ratsu f3") for screen readers. */
function nameSquares(el: HTMLDivElement | null) {
  if (!el) return;
  const run = () =>
    el.querySelectorAll<HTMLElement>('[aria-roledescription=draggable]').forEach((b) => {
      const sq = b.closest('[id*="-square-"]')?.id.split('-square-')[1];
      const img = b.querySelector('[data-piece]')?.getAttribute('data-piece') ?? '';
      if (sq) b.setAttribute('aria-label', img ? `${img[0] === 'w' ? T('Valkea') : T('Musta')} ${PIECE_FI[img[1].toLowerCase()] ?? ''} ${sq}` : sq);
    });
  run();
  const mo = new MutationObserver(run);
  mo.observe(el, { childList: true, subtree: true });
  return () => mo.disconnect();
}

export function Board(p: Props) {
  const cbRef = useRef(p.onMove);
  useLayoutEffect(() => {
    cbRef.current = p.onMove;
  });
  const onMove = useCallback((m: BoardMove) => cbRef.current?.(m), []);
  return <BoardMemo {...p} onMove={p.onMove ? onMove : undefined} />;
}

function BoardImpl({
  fen, orientation = 'white', interactive = false, onMove, lastMove, arrows, badge, highlights, animate = true, blind,
}: Props) {
  const { pieceSet, boardTheme, coords } = useSettings();
  const theme = BOARD_THEMES[boardTheme] ?? BOARD_THEMES.kivi;
  const svgs = useSvgSet(pieceSet);
  const [sel, setSel] = useState<string | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string; color: 'w' | 'b' } | null>(null);
  const [selFen, setSelFen] = useState(fen);
  const [jump, setJump] = useState(false);
  // squares that got a new piece in a multi-move jump: those pieces fade in instead of popping
  const [fadeIn, setFadeIn] = useState<{ n: number; sq: Set<string> }>({ n: 0, sq: new Set() });
  const [cap, setCap] = useState<{ sq: string; c: 'w' | 'b'; k: 'out' | 'in' } | null>(null);
  if (selFen !== fen) {
    // position changed: drop stale selection; fade out a captured piece while the capturer slides in
    // only the captured piece's colour fades, so the arriving piece (same square, same DOM node) never does
    // and only when lastMove was actually played from selFen (not when stepping back over a capture)
    const [from, to] = lastMove ?? [];
    const played = !!from && pieceAt(selFen, from) !== '' && pieceAt(fen, from) === '';
    const was = to ? pieceAt(selFen, to) : '';
    const now = to ? pieceAt(fen, to) : '';
    const wasW = was !== '' && was === was.toUpperCase();
    let c: typeof cap = animate && played && to && was && now && wasW !== (now === now.toUpperCase()) ? { sq: to, c: wasW ? 'w' : 'b', k: 'out' } : null;
    // en passant: the captured pawn is beside the target square
    if (animate && played && from && to && !was && /p/i.test(now) && from[0] !== to[0]) {
      const ep = to[0] + from[1];
      const v = pieceAt(selFen, ep);
      if (/p/i.test(v) && !pieceAt(fen, ep)) c = { sq: ep, c: v === 'P' ? 'w' : 'b', k: 'out' };
    }
    if (animate && !played && diffSquares(selFen, fen) <= 4) {
      // stepping back over a capture: fade the captured piece back in once the capturer has slid away
      const sq = changedColour(selFen, fen);
      if (sq) c = { sq, c: pieceAt(fen, sq) === pieceAt(fen, sq).toUpperCase() ? 'w' : 'b', k: 'in' };
    }
    // jumping several moves at once (first/last, graph, move list, key moments): no sliding pieces,
    // only a single move forwards or back animates
    const isJump = diffSquares(selFen, fen) > 4 || !oneMoveApart(selFen, fen);
    setCap(isJump ? null : c);
    setJump(isJump);
    if (isJump && animate) setFadeIn({ n: fadeIn.n + 1, sq: arrivals(selFen, fen) });
    else if (fadeIn.sq.size) setFadeIn({ n: fadeIn.n, sq: new Set() });
    setSelFen(fen);
    setSel(null);
    setPromo(null);
  }
  useEffect(() => {
    if (!cap) return;
    const t = setTimeout(() => setCap(null), 500);
    return () => clearTimeout(t);
  }, [cap, fen]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);
  const turn = chess.turn();
  const canMove = interactive === 'both' || interactive === turn;

  const targets = useMemo(() => {
    if (!sel || !canMove) return [];
    return chess.moves({ square: sel as Square, verbose: true });
  }, [chess, sel, canMove]);

  function tryMove(from: string, to: string, promotion?: string): boolean {
    if (!canMove || from === to) return false;
    const legal = chess.moves({ square: from as Square, verbose: true }).filter((m) => m.to === to);
    if (!legal.length) return false;
    if (legal.some((m) => m.promotion) && !promotion) {
      setPromo({ from, to, color: turn });
      return false;
    }
    const c = new Chess(fen);
    const m = c.move({ from, to, promotion });
    setSel(null);
    setPromo(null);
    playSan(m.san, c.fen());
    onMove?.({ from, to, promotion, san: m.san, uci: from + to + (promotion ?? ''), fenAfter: c.fen() });
    return true;
  }

  const squareStyles = useMemo(() => {
    const s: Record<string, CSSProperties> = {};
    const add = (sq: string, st: CSSProperties) => {
      s[sq] = { ...s[sq], ...st };
    };
    if (lastMove) {
      add(lastMove[0], { backgroundColor: LAST });
      add(lastMove[1], { backgroundColor: LAST });
    }
    if (badge) add(badge.square, { backgroundColor: CLS_INFO[badge.cls].color + '66' });
    if (chess.inCheck()) {
      const b = chess.board().flat().find((p) => p && p.type === 'k' && p.color === turn);
      if (b) add(b.square, { backgroundImage: CHECK });
    }
    for (const [sq, st] of Object.entries(highlights ?? {})) add(sq, st);
    if (sel) add(sel, { backgroundColor: SEL });
    for (const m of targets) add(m.to, { backgroundImage: m.captured ? RING : DOT, cursor: 'pointer' });
    return s;
  }, [lastMove, badge, chess, turn, highlights, sel, targets]);

  const [drawn, setDrawn] = useState<ArrowSpec[]>([]);
  const allArrows = useMemo(
    () => [...(arrows ?? []).map((a) => ({ from: a.from, to: a.to, color: a.color ?? ARROW_GREEN, opacity: a.opacity })), ...drawn],
    [arrows, drawn],
  );
  const onArrowsChange = useCallback(({ arrows: list }: { arrows: { startSquare: string; endSquare: string; color: string }[] }) => {
    setDrawn((old) => {
      const next = list.map((a) => ({ from: a.startSquare, to: a.endSquare, color: a.color }));
      return old.length === 0 && next.length === 0 ? old : next;
    });
  }, []);

  // Badge sits over the square's top-right corner, nudged inside on the board edge.
  const badgePos = useMemo((): CSSProperties => {
    if (!badge) return {};
    const file = badge.square.charCodeAt(0) - 97;
    const rank = Number(badge.square[1]);
    const rightEdge = orientation === 'white' ? file === 7 : file === 0;
    const topEdge = orientation === 'white' ? rank === 8 : rank === 1;
    return { top: topEdge ? '2%' : '-16%', right: rightEdge ? '2%' : '-16%' };
  }, [badge, orientation]);

  return (
    <div className={`board ${blind ? 'blind' : ''}`} ref={nameSquares}>
      <span className="sr-only" aria-live="polite">{lastMove ? sayMove(fen, lastMove[1]) : ''}</span>
      <Chessboard
        options={{
          id: 'ratsu',
          position: fen,
          boardOrientation: orientation,
          showNotation: coords,
          pieces: piecesFor(pieceSet, svgs),
          arrows: NO_ARROWS,
          arrowOptions: ARROWS,
          onArrowsChange,
          squareStyles,
          animationDurationInMs: animate && !jump && !CALM ? 210 : 0,
          allowDragging: !!interactive,
          allowDrawingArrows: true,
          clearArrowsOnPositionChange: true,
          darkSquareStyle: { backgroundColor: theme.dark },
          lightSquareStyle: { backgroundColor: theme.light },
          darkSquareNotationStyle: notation(theme.light),
          lightSquareNotationStyle: notation(theme.dark),
          alphaNotationStyle: { position: 'absolute', bottom: 1, right: 3, lineHeight: 1 },
          numericNotationStyle: { position: 'absolute', top: 2, left: 3, lineHeight: 1 },
          boardStyle: { borderRadius: 12, overflow: 'hidden' },
          canDragPiece: ({ piece }) => canMove && piece.pieceType[0] === turn,
          onPieceDrop: ({ sourceSquare, targetSquare }) => (targetSquare ? tryMove(sourceSquare, targetSquare) : false),
          onPieceDrag: ({ square }) => {
            if (square && canMove) setSel(square);
          },
          onSquareClick: ({ square, piece }) => {
            if (!canMove) return;
            if (sel && targets.some((m) => m.to === square)) {
              tryMove(sel, square);
              return;
            }
            if (piece && piece.pieceType[0] === turn && sel !== square) setSel(square);
            else setSel(null);
          },
          squareRenderer: ({ square, children }) => (
            <div
              className={cap?.sq === square ? `cap${cap.k}-${cap.c}` : fadeIn.sq.has(square) ? `pc-in${fadeIn.n % 2}` : undefined}
              style={{
                width: '100%', height: '100%', position: 'relative', ...squareStyles[square],
                ...(badge?.square === square ? { zIndex: 5 } : null),
              }}
            >
              {children}
              {badge?.square === square && (
                <span key={badge.cls + square} className="cls-badge" style={badgePos}>
                  <ClsIcon cls={badge.cls} />
                </span>
              )}
            </div>
          ),
        }}
      />
      <BoardArrows arrows={allArrows} flip={orientation === 'black'} />
      {promo && (
        <div className="promo" onClick={() => setPromo(null)}>
          <div className="promo-box" onClick={(e) => e.stopPropagation()}>
            {(['q', 'r', 'b', 'n'] as const).map((p) => (
              <button key={p} onClick={() => tryMove(promo.from, promo.to, p)} aria-label={PIECE_FI[p]}>
                <img src={pieceUrl(pieceSet, promo.color + p.toUpperCase())} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** The one square whose piece changed colour between two positions (a capture undone), if any. */
function changedColour(a: string, b: string): string | null {
  let hit: string | null = null;
  for (const f of 'abcdefgh')
    for (let r = 1; r <= 8; r++) {
      const sq = f + r, x = pieceAt(a, sq), y = pieceAt(b, sq);
      if (x && y && (x === x.toUpperCase()) !== (y === y.toUpperCase())) {
        if (hit) return null;
        hit = sq;
      }
    }
  return hit;
}

/** 64-char board string ('.' = empty) from a FEN's placement field. */
function expand(fen: string): string {
  return fen.split(' ')[0].replace(/\//g, '').replace(/\d/g, (d) => '.'.repeat(+d));
}

/** Squares whose piece is new in `b` compared with `a`. */
function arrivals(a: string, b: string): Set<string> {
  const x = expand(a);
  const y = expand(b);
  const out = new Set<string>();
  for (let i = 0; i < 64; i++) if (y[i] !== '.' && x[i] !== y[i]) out.add(String.fromCharCode(97 + (i % 8)) + (8 - Math.floor(i / 8)));
  return out;
}

function diffSquares(a: string, b: string): number {
  const x = expand(a);
  const y = expand(b);
  let n = 0;
  for (let i = 0; i < 64; i++) if (x[i] !== y[i]) n++;
  return n;
}

/** True if `b` is reached from `a` by one legal move (or `a` from `b`, i.e. a step back). */
function oneMoveApart(a: string, b: string): boolean {
  const test = (from: string, to: string) => {
    try {
      const target = to.split(' ')[0];
      return new Chess(from).moves({ verbose: true }).some((m) => m.after.split(' ')[0] === target);
    } catch {
      return false;
    }
  };
  return test(a, b) || test(b, a);
}

/** Piece letter on `sq` in a FEN ('' if empty). */
function pieceAt(fen: string, sq: string): string {
  const rows = fen.split(' ')[0].split('/');
  const row = rows[8 - Number(sq[1])];
  if (!row) return '';
  let f = 0;
  for (const ch of row) {
    if (/\d/.test(ch)) f += Number(ch);
    else if (f++ === sq.charCodeAt(0) - 97) return ch;
    if (f > sq.charCodeAt(0) - 97) return '';
  }
  return '';
}

/** Convert a UCI move to an arrow. */
export const uciArrow = (uci: string | undefined, color?: string): BoardArrow[] =>
  uci && uci.length >= 4 ? [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color }] : [];

const sqName = (x: number, y: number, o: 'white' | 'black') => (o === 'white' ? 'abcdefgh'[x] + (8 - y) : 'abcdefgh'[7 - x] + (y + 1));

/** Static, lightweight board picture (no interaction) for tiles and previews. */
export function MiniBoard({ fen, orientation = 'white', hl, hlColor, badge }: { fen: string; orientation?: 'white' | 'black'; hl?: string[]; hlColor?: string; badge?: { sq: string; node: ReactNode } }) {
  const { pieceSet, boardTheme } = useSettings();
  const t = BOARD_THEMES[boardTheme] ?? BOARD_THEMES.kivi;
  const rows = fen.split(' ')[0].split('/').map((r) => r.replace(/\d/g, (d) => '.'.repeat(+d)).split(''));
  const grid = orientation === 'white' ? rows : rows.map((r) => [...r].reverse()).reverse();
  return (
    <div className="miniboard" aria-hidden="true">
      {grid.flatMap((r, y) =>
        r.map((p, x) => (
          <span key={y * 8 + x} style={{ background: (x + y) % 2 ? t.dark : t.light }}>
            {hl?.includes(sqName(x, y, orientation)) && <i className="mb-hl" style={hlColor ? { background: hlColor } : undefined} />}
            {p !== '.' && <img src={pieceUrl(pieceSet, (p === p.toUpperCase() ? 'w' : 'b') + p.toUpperCase())} alt="" draggable={false} decoding="async" />}
            {badge?.sq === sqName(x, y, orientation) && <b className="mb-badge">{badge.node}</b>}
          </span>
        )),
      )}
    </div>
  );
}
