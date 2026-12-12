import { useEffect, useState } from 'react';
import { MiniBoard } from '../components/Board';
import { Back, PageHead, Progress } from '../components/ui';
import { GAMBITS, type Gambit } from '../data/gambits';
import { courseById } from '../data/openingCourses';
import { courseDone, courseFen, courseProgress } from '../lib/courses';
import { gambitStats, type GambitStat } from '../lib/gambitBook';
import { navigate } from '../lib/router';
import { loadAllGames } from '../lib/storage';
import { T } from '../lib/i18n';

/** Gambits: learn to play each one, learn to refute it, spar against a bot that knows the lines. */
export function Gambits() {
  const prog = courseProgress.use();
  const [stats, setStats] = useState<Map<string, GambitStat>>(new Map());
  useEffect(() => {
    loadAllGames(300).then((gs) => setStats(gambitStats(gs)));
  }, []);

  const card = (g: Gambit) => {
    const play = courseById(g.play)!;
    const ref = courseById(g.refute)!;
    const done = courseDone(play, prog) + courseDone(ref, prog);
    const all = play.lines.length + ref.lines.length;
    const s = stats.get(g.id);
    return (
      <div key={g.id} className="course gambit">
        <MiniBoard fen={courseFen(play)} orientation={g.side === 'b' ? 'black' : 'white'} />
        <div className="course-body">
          <strong>{g.name}</strong>
          <span className="muted small">{g.idea}</span>
          {s && (
            <span className="small">
              {T('Omat pelit:')} {s.played ? T`pelannut ${s.played}` : ''}{s.played && s.faced ? ', ' : ''}{s.faced ? T`vastaan ${s.faced}` : ''} · {s.w}–{s.d}–{s.l}
              {s.wp15 !== undefined && T` · siirto 15: ${s.wp15} %`}
            </span>
          )}
          {done > 0 && <Progress value={done} max={all} />}
          <div className="row gambit-btns">
            <button className="btn small" onClick={() => navigate(`avaukset/${g.play}`)}>{T('Opettele')}</button>
            <button className="btn small" onClick={() => navigate(`avaukset/${g.refute}`)}>{T('Kumoa')}</button>
            <button className="btn small" onClick={() => navigate(`pelaa?gambiitti=${g.id}`)}>{T('Sparraa')}</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="page">
      <Back to="harjoittele">{T('Harjoittele')}</Back>
      <PageHead title={T('Gambiitit.')} grey={T('Uhraa tai kumoa.')} sub={T('Opettele gambiitti, opettele sen kumoaminen ja sparraa bottia vastaan.')} art="pawns" />
      {(['w', 'b'] as const).map((side) => (
        <section key={side}>
          <h2 className="sec-h">{side === 'w' ? T('Valkean gambiitit') : T('Mustan gambiitit')}</h2>
          <div className="course-grid g1">{GAMBITS.filter((g) => g.side === side).map(card)}</div>
        </section>
      ))}
    </div>
  );
}
