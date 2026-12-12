import { Fragment, useState } from 'react';
import { GLOSSARY, type Term } from '../data/glossary';
import { MiniBoard } from './Board';

const RE = new RegExp(`(?<![\\p{L}])(${GLOSSARY.map((t) => t.stem).join('|')})\\p{L}*`, 'giu');

/** Lesson text where chess words (haarukka, kiinnitys …) open a short explanation and a small board. */
export function Gloss({ children: text }: { children: string }) {
  const [open, setOpen] = useState<Term | null>(null);
  const parts: (string | { w: string; t: Term })[] = [];
  let i = 0;
  for (const m of text.matchAll(RE)) {
    const t = GLOSSARY.find((g) => m[1].toLowerCase() === g.stem)!;
    parts.push(text.slice(i, m.index), { w: m[0], t });
    i = m.index! + m[0].length;
  }
  parts.push(text.slice(i));
  return (
    <>
      {parts.map((p, k) =>
        typeof p === 'string' ? (
          <Fragment key={k}>{p}</Fragment>
        ) : (
          <button key={k} type="button" className="term" aria-expanded={open === p.t} onClick={() => setOpen(open === p.t ? null : p.t)}>
            {p.w}
          </button>
        ),
      )}
      {open && (
        <span className="term-pop" role="note">
          <MiniBoard fen={open.fen} />
          <span>
            <b>{open.word}.</b> {open.text}
          </span>
        </span>
      )}
    </>
  );
}
