import { useEffect, useState } from 'react';
import { navigate } from '../lib/router';
import { T } from '../lib/i18n';

const KEYS: [string, string, string][] = [
  ['t', T('Tänään'), ''],
  ['a', T('Analysoi peli'), 'analyysi'],
  ['l', T('Analyysilauta'), 'lauta'],
  ['h', T('Harjoittele'), 'harjoittele'],
  ['k', T('Taktiikka'), 'taktiikka'],
  ['o', T('Avaukset'), 'avaukset'],
  ['p', T('Pelaa'), 'pelaa'],
  ['r', T('Kertaus'), 'kertaus'],
  ['e', T('Tilastot'), 'tilastot'],
  ['s', T('Asetukset'), 'asetukset'],
];

// keys shown in mouse hover hints of the page's own buttons
const BTN_KEYS: Record<string, string> = Object.fromEntries(([['Edellinen siirto', '←'], ['Edellinen', '←'], ['Seuraava siirto', '→'], ['Seuraava', '→'], ['Alkuun', '↑'], ['Loppuun', '↓'], ['Käännä lauta', 'F'], ['Vihje', 'V']] as const).map(([k, v]) => [T(k), v]));

/** Mouse hover hint: icon buttons show their name, buttons and menu links with a key show it. */
function hoverTip(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
  const el = e.target.closest<HTMLElement>('a, button');
  if (!el || el.title) return;
  const text = el.textContent?.trim() ?? '';
  const name = el.getAttribute('aria-label') ?? text;
  const nav = KEYS.find(([, , to]) => el.closest('.sidebar') && el.getAttribute('href') === `#/${to}`);
  const key = nav ? nav[0].toUpperCase() : BTN_KEYS[name];
  if (key) el.title = `${name} (${key})`;
  else if (!text && name) el.title = name;
}

/** One-key navigation (not while typing) and a help panel behind "?". */
export function Shortcuts() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target;
      if (e.metaKey || e.ctrlKey || e.altKey || (el instanceof Element && el.closest('input, textarea, select, [contenteditable="true"]'))) return;
      if (e.key === '?') {
        setOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      // F flips the board, Space goes to the next puzzle: press the page's own button
      const press = (pick: (b: HTMLButtonElement) => boolean) => {
        const b = [...document.querySelectorAll<HTMLButtonElement>('main button')].find((x) => x.offsetParent && !x.disabled && pick(x));
        if (b) { e.preventDefault(); b.click(); }
        return !!b;
      };
      if (e.key === 'v' && press((b) => b.textContent?.trim() === T('Vihje'))) return;
      if (e.key === 'f' && press((b) => b.getAttribute('aria-label') === T('Käännä lauta'))) return;
      if (e.key === ' ' && !(el instanceof HTMLButtonElement) && press((b) => /^Seuraava/.test(b.textContent?.trim() ?? ''))) return;
      const k = KEYS.find(([key]) => key === e.key);
      if (k) {
        setOpen(false);
        navigate(k[2]);
      }
    };
    window.addEventListener('keydown', h);
    window.addEventListener('pointerover', hoverTip);
    return () => {
      window.removeEventListener('keydown', h);
      window.removeEventListener('pointerover', hoverTip);
    };
  }, []);
  if (!open) return null;
  return (
    <div className="kb-back" onClick={() => setOpen(false)}>
      <div className="kb-panel card" role="dialog" aria-label={T('Pikanäppäimet')} onClick={(e) => e.stopPropagation()}>
        <div className="row kb-head">
          <h2>{T('Pikanäppäimet')}</h2>
          <button className="btn small ghost" onClick={() => setOpen(false)}>{T('Sulje')}</button>
        </div>
        <div className="kb-cols">
          <dl>
            {KEYS.map(([k, label]) => (
              <div key={k}><dt><kbd>{k.toUpperCase()}</kbd></dt><dd>{label}</dd></div>
            ))}
          </dl>
          <dl>
            <div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>{T('Edellinen / seuraava siirto')}</dd></div>
            <div><dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>{T('Alkuun / loppuun')}</dd></div>
            <div><dt><kbd>F</kbd></dt><dd>{T('Käännä lauta')}</dd></div>
            <div><dt><kbd>V</kbd></dt><dd>{T('Vihje tehtävässä')}</dd></div>
            <div><dt><kbd>Välilyönti</kbd></dt><dd>{T('Seuraava tehtävä')}</dd></div>
            <div><dt><kbd>Ctrl</kbd> <kbd>K</kbd></dt><dd>{T('Haku')}</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>{T('Sulje')}</dd></div>
            <div><dt><kbd>?</kbd></dt><dd>{T('Tämä ohje')}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
