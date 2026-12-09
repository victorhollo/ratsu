import { MiniBoard } from '../components/Board';
import { PageHead } from '../components/ui';
import { ENDGAMES } from '../data/endgames';
import { navigate } from '../lib/router';
import { createLocalStore } from '../lib/storage';

export const endgameProgress = createLocalStore<Record<string, { done: boolean; tries: number }>>('ratsu.endgames', {});

/** Endgame drills: pick a position and play it out against the engine. */
export function Endgames() {
  const prog = endgameProgress.use();
  const done = ENDGAMES.filter((e) => prog[e.id]?.done).length;
  return (
    <div className="page">
      <PageHead
        title="Loppupelit."
        grey="Voita voitetut asemat."
        sub={`Pelaat Stockfishia vastaan. ${done}/${ENDGAMES.length} hallussa.`}
        art="queen"
      />
      <div className="course-grid">
        {ENDGAMES.map((e) => {
          const p = prog[e.id];
          return (
            <button key={e.id} className="course" onClick={() => navigate(`pelaa?loppupeli=${e.id}`)}>
              <MiniBoard fen={e.fen} orientation={e.side === 'b' ? 'black' : 'white'} />
              <div className="course-body">
                <strong>{e.name}</strong>
                <span className="muted small">
                  {e.level} · {e.goal === 'win' ? 'Voita' : 'Pidä tasapeli'}
                  {p?.done ? ' · ✓ Onnistui' : p?.tries ? ` · ${p.tries} yritystä` : ''}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
