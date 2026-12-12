import { useEffect, useState } from 'react';
import { MiniBoard } from '../components/Board';
import { PageHead } from '../components/ui';
import { CHAPTERS, ENDGAMES } from '../data/endgames';
import { navigate } from '../lib/router';
import { createLocalStore, loadAllGames, shortDate, type StoredGame } from '../lib/storage';
import { T } from '../lib/i18n';

export const endgameProgress = createLocalStore<Record<string, { done: boolean; tries: number; last?: boolean }>>('ratsu.endgames', {});

interface Missed {
  id: string;
  fen: string;
  side: 'w' | 'b';
  vs: string;
  date?: string;
}

/** Won endgames from your own games that you did not win. */
export function missedWins(games: StoredGame[]): Missed[] {
  const out: Missed[] = [];
  for (const g of games) {
    const me = g.summary.userColor;
    if (!me) continue;
    const won = g.summary.result === (me === 'w' ? '1-0' : '0-1');
    if (won) continue;
    const p = g.analysis.plies.find((x) => x.color === me && x.phase === 'endgame' && x.wpBefore >= 85);
    if (!p) continue;
    out.push({ id: g.summary.id, fen: p.fenBefore, side: me, vs: me === 'w' ? g.summary.black : g.summary.white, date: g.summary.date });
  }
  return out;
}

/** Endgame drills: pick a position and play it out against the engine. */
export function Endgames() {
  const prog = endgameProgress.use();
  const done = ENDGAMES.filter((e) => prog[e.id]?.done).length;
  const [missed, setMissed] = useState<Missed[]>([]);
  useEffect(() => {
    loadAllGames(100).then((gs) => setMissed(missedWins(gs).slice(0, 6)));
  }, []);
  return (
    <div className="page">
      <PageHead
        title={T('Loppupelit.')}
        grey={T('Voita voitetut asemat.')}
        sub={T`Pelaat Stockfishia vastaan. ${done}/${ENDGAMES.length} hallussa.`}
        art="queen"
      />
      {missed.length > 0 && (
        <section>
          <h2 className="sec-h">{T('Muunna voitto')}</h2>
          <p className="muted small">{T('Olit näissä voitolla, mutta peli ei päättynyt voittoosi.')}</p>
          <div className="course-grid">
            {missed.map((m) => (
              <button key={m.id} className="course" onClick={() => navigate(`pelaa?loppupeli=oma&fen=${encodeURIComponent(m.fen)}&vari=${m.side}`)}>
                <MiniBoard fen={m.fen} orientation={m.side === 'b' ? 'black' : 'white'} />
                <div className="course-body">
                  <strong>{T`vs ${m.vs}`}</strong>
                  <span className="muted small">{shortDate(m.date) || T('Oma peli')} {T('· Voita')}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
      {CHAPTERS.map((ch) => {
        const list = ENDGAMES.filter((e) => e.chapter === ch);
        const n = list.filter((e) => prog[e.id]?.done).length;
        return (
          <section key={ch}>
            <h2 className="sec-h">
              {ch} <span className="muted small">{n}/{list.length}</span>
            </h2>
            <div className="course-grid">
              {list.map((e) => {
                const p = prog[e.id];
                return (
                  <button key={e.id} className="course" onClick={() => navigate(`pelaa?loppupeli=${e.id}`)}>
                    <MiniBoard fen={e.fen} orientation={e.side === 'b' ? 'black' : 'white'} />
                    <div className="course-body">
                      <strong>{e.name}</strong>
                      <span className="muted small">
                        {e.level} · {e.goal === 'win' ? T('Voita') : T('Pidä tasapeli')}
                        {p?.done ? T(' · ✓ Onnistui') : p?.tries ? T` · ${p.tries} yritystä` : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
