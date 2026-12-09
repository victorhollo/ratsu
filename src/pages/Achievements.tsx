import { PageHead } from '../components/ui';
import { COURSES } from '../data/openingCourses';
import { ENDGAMES } from '../data/endgames';
import { LESSONS } from '../data/tacticLessons';
import { courseDone, courseProgress } from '../lib/courses';
import { dailyHistory, dailyStreak } from '../lib/daily';
import { goalStore } from '../lib/goal';
import { puzzleStats } from '../lib/puzzles';
import { useGameIndex } from '../lib/storage';
import { coordBest } from './Coords';
import { endgameProgress } from './Endgames';
import { guessStats } from './Guess';
import { quizBest } from './Quiz';
import { favPuzzles, lessonProgress, sprintBest, threatStats } from './Tactics';
import { visionBest } from './Vision';

interface A { title: string; sub: string; v: number; goal: number }

/** Badges computed from what is already saved: nothing new to track, nothing to lose. */
export function Achievements() {
  const games = useGameIndex();
  const ps = puzzleStats.use();
  const eg = endgameProgress.use();
  const coords = coordBest.use();
  const vision = visionBest.use();
  const quiz = quizBest.use();
  const sprint = sprintBest.use();
  const threat = threatStats.use();
  const guess = guessStats.use();
  const favs = favPuzzles.use();
  const lp = lessonProgress.use();
  const cp = courseProgress.use();
  const hist = dailyHistory.use();
  const goal = goalStore.use();
  const lines = COURSES.reduce((n, c) => n + courseDone(c, cp), 0);
  const allLines = COURSES.reduce((n, c) => n + c.lines.length, 0);
  const egDone = ENDGAMES.filter((e) => eg[e.id]?.done).length;
  const lessons = LESSONS.filter((l) => (lp[l.id]?.solved ?? 0) > 0).length;
  const streak = dailyStreak(hist, goal);

  const list: A[] = [
    { title: 'Ensimmäinen arvio', sub: 'Analysoi peli', v: games.length, goal: 1 },
    { title: 'Tutkija', sub: 'Analysoi 25 peliä', v: games.length, goal: 25 },
    { title: 'Arkistonhoitaja', sub: 'Analysoi 100 peliä', v: games.length, goal: 100 },
    { title: 'Ensiaskeleet', sub: 'Tee 10 tehtävää', v: ps.games, goal: 10 },
    { title: 'Ratkaisija', sub: 'Tee 250 tehtävää', v: ps.games, goal: 250 },
    { title: 'Tehtäväkone', sub: 'Tee 1000 tehtävää', v: ps.games, goal: 1000 },
    { title: 'Terävä silmä', sub: 'Tehtävävahvuus 1600', v: ps.best, goal: 1600 },
    { title: 'Taktikko', sub: 'Tehtävävahvuus 2000', v: ps.best, goal: 2000 },
    { title: 'Ryntääjä', sub: '20 pistettä ryntäyksessä', v: ps.rushBest, goal: 20 },
    { title: 'Mattimestari', sub: '15 mattia sprintissä', v: sprint, goal: 15 },
    { title: 'Vaaranvaisto', sub: '25 uhkaa nähty', v: threat.ok, goal: 25 },
    { title: 'Oppilas', sub: 'Kaikki taktiikan oppitunnit aloitettu', v: lessons, goal: LESSONS.length },
    { title: 'Teoreetikko', sub: 'Opi 10 avauslinjaa', v: lines, goal: 10 },
    { title: 'Avauskirjasto', sub: 'Opi kaikki avauslinjat', v: lines, goal: allLines },
    { title: 'Nimet hallussa', sub: '10/10 avausvisassa', v: quiz, goal: 10 },
    { title: 'Loppupelaaja', sub: 'Voita ensimmäinen loppupeli', v: egDone, goal: 1 },
    { title: 'Tekniikka', sub: 'Kaikki loppupelit hallussa', v: egDone, goal: ENDGAMES.length },
    { title: 'Karttalukija', sub: '25 koordinaattia 30 sekunnissa', v: Math.max(coords.w, coords.b), goal: 25 },
    { title: 'Sokkonäkö', sub: '25 ruudun väriä 30 sekunnissa', v: vision.vari, goal: 25 },
    { title: 'Ratsumies', sub: '12 ratsun reittiä 30 sekunnissa', v: vision.ratsu, goal: 12 },
    { title: 'Kirjanpitäjä', sub: '10 materiaalilaskua 30 sekunnissa', v: vision.materiaali, goal: 10 },
    { title: 'Ajatustenlukija', sub: 'Arvaa 50 siirtoa omista peleistä', v: guess.moves, goal: 50 },
    { title: 'Keräilijä', sub: 'Tallenna 5 tehtävää', v: favs.length, goal: 5 },
    { title: 'Tapa syntyy', sub: '3 päivän harjoitusputki', v: streak, goal: 3 },
    { title: 'Viikko putkeen', sub: '7 päivän harjoitusputki', v: streak, goal: 7 },
  ];
  const got = list.filter((a) => a.v >= a.goal).length;
  return (
    <div className="page">
      <PageHead title="Saavutukset." grey={`${got}/${list.length} avattu.`} sub="Saavutukset lasketaan siitä, mitä olet jo tehnyt." art="steps" />
      <div className="ach-grid">
        {[...list].sort((a, b) => Number(b.v >= b.goal) - Number(a.v >= a.goal)).map((a) => {
          const on = a.v >= a.goal;
          return (
            <div key={a.title} className={`ach ${on ? 'on' : ''}`}>
              <span className="ach-icon">{on ? '★' : '☆'}</span>
              <div className="ach-body">
                <strong>{a.title}</strong>
                <span className="muted small">{a.sub}</span>
                {!on && (
                  <span className="ach-bar"><i style={{ width: `${Math.min(100, (a.v / a.goal) * 100)}%` }} /></span>
                )}
              </div>
              {!on && <span className="muted small ach-num">{Math.min(a.v, a.goal)}/{a.goal}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
