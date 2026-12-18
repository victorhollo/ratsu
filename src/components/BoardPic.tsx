import { memo, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { BOARD_THEMES, pieceUrl } from './Board';
import { useSettings } from '../lib/storage';

// Piece pictures are fetched once and shared by every board drawn on the page.
const imgs = new Map<string, Promise<HTMLImageElement>>();
function pieceImg(url: string) {
  let p = imgs.get(url);
  if (!p) {
    p = new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    imgs.set(url, p);
  }
  return p;
}

interface Props { fen: string; orientation: 'white' | 'black'; hl?: string[]; hlColor?: string; badge?: { sq: string; node: ReactNode }; px?: number }

/**
 * A still board drawn as one picture. Galleries with many boards use this instead of MiniBoard:
 * one canvas per board instead of 64 squares and up to 32 images keeps switching and scrolling smooth.
 */
export const BoardPic = memo(function BoardPic({ fen, orientation, hl, hlColor, badge, px = 220 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { pieceSet, boardTheme } = useSettings();
  const t = BOARD_THEMES[boardTheme] ?? BOARD_THEMES.kivi;
  const hlKey = hl?.join();

  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const size = Math.round(px * Math.min(2, window.devicePixelRatio || 1));
    c.width = c.height = size;
    const g = c.getContext('2d')!;
    const s = size / 8;
    const flip = orientation === 'black';
    const at = (sq: string) => {
      const f = sq.charCodeAt(0) - 97, r = +sq[1] - 1;
      return flip ? [7 - f, r] : [f, 7 - r];
    };
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? t.dark : t.light;
      g.fillRect(x * s, y * s, s, s);
    }
    if (hl && hlColor) {
      g.fillStyle = hlColor;
      for (const sq of hl) { const [x, y] = at(sq); g.fillRect(x * s, y * s, s, s); }
    }
    const pieces: [string, number, number][] = [];
    fen.split(' ')[0].split('/').forEach((row, ri) => {
      let fi = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) { fi += +ch; continue; }
        const [x, y] = flip ? [7 - fi, 7 - ri] : [fi, ri];
        pieces.push([pieceUrl(pieceSet, (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase()), x, y]);
        fi++;
      }
    });
    let live = true;
    Promise.all(pieces.map(([u]) => pieceImg(u))).then((els) => {
      if (!live) return;
      els.forEach((el, i) => g.drawImage(el, pieces[i][1] * s, pieces[i][2] * s, s, s));
    }, () => {});
    return () => { live = false; };
    // hl is compared by its contents (hlKey)
  }, [fen, orientation, hlKey, hlColor, pieceSet, t.light, t.dark, px]);

  let badgeStyle: CSSProperties | undefined;
  if (badge) {
    const f = badge.sq.charCodeAt(0) - 97, r = +badge.sq[1] - 1;
    const [x, y] = orientation === 'black' ? [7 - f, r] : [f, 7 - r];
    badgeStyle = { left: `${(x + 1) * 12.5 - 6.25 + 0.75}%`, top: `${y * 12.5 - 0.75}%` };
  }
  return (
    <div className="boardpic" aria-hidden="true">
      <canvas ref={ref} />
      {badge && <b className="bp-badge" style={badgeStyle}>{badge.node}</b>}
    </div>
  );
});
