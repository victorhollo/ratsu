import { useEffect, useState } from 'react';
import { navigate } from '../lib/router';

const KEYS: [string, string, string][] = [
  ['t', 'Tänään', ''],
  ['a', 'Analysoi peli', 'analyysi'],
  ['l', 'Analyysilauta', 'lauta'],
  ['h', 'Harjoittele', 'harjoittele'],
  ['k', 'Taktiikka', 'taktiikka'],
  ['o', 'Avaukset', 'avaukset'],
  ['p', 'Pelaa', 'pelaa'],
  ['s', 'Asetukset', 'asetukset'],
];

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
      if (e.key === 'f' && press((b) => b.getAttribute('aria-label') === 'Käännä lauta')) return;
      if (e.key === ' ' && !(el instanceof HTMLButtonElement) && press((b) => /^Seuraava/.test(b.textContent?.trim() ?? ''))) return;
      const k = KEYS.find(([key]) => key === e.key);
      if (k) {
        setOpen(false);
        navigate(k[2]);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  if (!open) return null;
  return (
    <div className="kb-back" onClick={() => setOpen(false)}>
      <div className="kb-panel card" role="dialog" aria-label="Pikanäppäimet" onClick={(e) => e.stopPropagation()}>
        <div className="row kb-head">
          <h2>Pikanäppäimet</h2>
          <button className="btn small ghost" onClick={() => setOpen(false)}>Sulje</button>
        </div>
        <div className="kb-cols">
          <dl>
            {KEYS.map(([k, label]) => (
              <div key={k}><dt><kbd>{k.toUpperCase()}</kbd></dt><dd>{label}</dd></div>
            ))}
          </dl>
          <dl>
            <div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Edellinen / seuraava siirto</dd></div>
            <div><dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Alkuun / loppuun</dd></div>
            <div><dt><kbd>F</kbd></dt><dd>Käännä lauta</dd></div>
            <div><dt><kbd>Välilyönti</kbd></dt><dd>Seuraava tehtävä</dd></div>
            <div><dt><kbd>Ctrl</kbd> <kbd>K</kbd></dt><dd>Haku</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Sulje</dd></div>
            <div><dt><kbd>?</kbd></dt><dd>Tämä ohje</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
