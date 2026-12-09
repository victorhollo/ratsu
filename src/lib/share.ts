import { CLS_INFO, type Cls, type GameAnalysis } from './analysis';
import { n1 } from './storage';

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function download(name: string, data: Blob | string, type = 'text/plain') {
  const blob = typeof data === 'string' ? new Blob([data], { type: `${type};charset=utf-8` }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const fileSafe = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'peli';

/** Share a file with the system share sheet where possible, otherwise download it. */
export async function shareOrDownload(file: File, title: string) {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  download(file.name, file);
}

const SHOW: Cls[] = ['brilliant', 'great', 'best', 'inaccuracy', 'mistake', 'blunder'];

/** A square 1080×1080 picture of the game review. */
export async function reviewCard(a: GameAnalysis, me?: 'w' | 'b'): Promise<Blob> {
  await document.fonts.load('700 40px Geist').catch(() => undefined);
  const S = 1080;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d')!;
  const font = (w: number, px: number) => `${w} ${px}px Geist, system-ui, sans-serif`;
  x.fillStyle = '#171615';
  x.fillRect(0, 0, S, S);
  // accent corner
  x.fillStyle = '#e9501f';
  x.beginPath();
  x.arc(S, 0, 260, 0, Math.PI * 2);
  x.fill();

  x.fillStyle = '#fff';
  x.font = font(700, 54);
  x.fillText('Ratsu', 72, 120);
  x.fillStyle = '#a7a39e';
  x.font = font(500, 30);
  x.fillText('Pelin arvio', 72, 166);

  const fit = (t: string, max: number) => {
    let s = t;
    while (x.measureText(s).width > max && s.length > 3) s = s.slice(0, -2);
    return s === t ? t : s + '…';
  };
  const player = (c: 'w' | 'b', cx: number) => {
    const name = c === 'w' ? a.meta.white : a.meta.black;
    x.textAlign = 'center';
    x.fillStyle = me === c ? '#fff' : '#d9d5d0';
    x.font = font(600, 36);
    x.fillText(fit(name, 380), cx, 290);
    x.fillStyle = '#a7a39e';
    x.font = font(500, 26);
    x.fillText(`${c === 'w' ? 'Valkea' : 'Musta'}${me === c ? ' · sinä' : ''}`, cx, 330);
    // accuracy box
    x.fillStyle = c === 'w' ? '#fff' : '#3a3836';
    x.beginPath();
    x.roundRect(cx - 150, 365, 300, 170, 28);
    x.fill();
    x.fillStyle = c === 'w' ? '#171615' : '#fff';
    x.font = font(700, 96);
    x.fillText(n1(a.accuracy[c]), cx, 485);
    x.fillStyle = '#a7a39e';
    x.font = font(500, 26);
    x.fillText(`Pelasi kuin ${a.rating[c]}`, cx, 580);
  };
  player('w', 290);
  player('b', 790);
  x.fillStyle = '#fff';
  x.font = font(700, 44);
  x.textAlign = 'center';
  x.fillText(a.meta.result.replace('1/2-1/2', '½–½').replace('-', '–'), S / 2, 465);
  x.fillStyle = '#a7a39e';
  x.font = font(500, 24);
  x.fillText('tarkkuus', S / 2, 505);

  // classification counts
  const y0 = 660;
  SHOW.forEach((c, i) => {
    const y = y0 + i * 52;
    const info = CLS_INFO[c];
    x.font = font(500, 28);
    const lw = x.measureText(info.label).width;
    x.fillStyle = info.color;
    x.beginPath();
    x.arc(S / 2 - lw / 2 - 26, y - 10, 12, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#d9d5d0';
    x.textAlign = 'center';
    x.fillText(info.label, S / 2 + 12, y);
    x.fillStyle = '#fff';
    x.font = font(600, 32);
    x.textAlign = 'right';
    x.fillText(String(a.counts.w[c] ?? 0), 330, y);
    x.textAlign = 'left';
    x.fillText(String(a.counts.b[c] ?? 0), 750, y);
  });

  x.textAlign = 'left';
  x.fillStyle = '#a7a39e';
  x.font = font(500, 26);
  const foot = [a.opening?.name, a.meta.date && !a.meta.date.includes('?') ? a.meta.date.replaceAll('.', '-') : ''].filter(Boolean).join(' · ');
  x.fillText(fit(foot, S - 144), 72, S - 64);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), 'image/png'));
}
