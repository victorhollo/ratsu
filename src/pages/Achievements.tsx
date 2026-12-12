import { PageHead } from '../components/ui';
import { navigate } from '../lib/router';
import { ChallengeItem, RecordsCard } from '../components/Motivation';
import { AREAS, campaignStore } from '../data/campaign';
import { STRUCTURES } from '../data/structures';
import { reviewDays } from '../lib/activity';
import { bestStreak, records } from '../lib/motivation';
import { strategyProgress } from '../lib/strategy';
import { woodpeckerStore } from '../lib/woodpecker';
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
import { T } from '../lib/i18n';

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
  const rec = records.use();
  const rDays = reviewDays.use();
  const camp = campaignStore.use();
  const bosses = AREAS.filter((a) => camp[a.id]?.boss).length;
  const wp = woodpeckerStore.use();
  const wpDone = wp?.cycles.filter((c) => c.end).length ?? 0;
  const sp = strategyProgress.use();
  const plans = STRUCTURES.reduce((n, x) => n + x.qs.filter((_, i) => sp[`${x.id}:${i}`]).length, 0);
  const allPlans = STRUCTURES.reduce((n, x) => n + x.qs.length, 0);

  const list: A[] = [
    { title: T('Ensimmäinen arvio'), sub: T('Analysoi peli'), v: games.length, goal: 1 },
    { title: T('Tutkija'), sub: T('Analysoi 25 peliä'), v: games.length, goal: 25 },
    { title: T('Arkistonhoitaja'), sub: T('Analysoi 100 peliä'), v: games.length, goal: 100 },
    { title: T('Ensiaskeleet'), sub: T('Tee 10 tehtävää'), v: ps.games, goal: 10 },
    { title: T('Ratkaisija'), sub: T('Tee 250 tehtävää'), v: ps.games, goal: 250 },
    { title: T('Tehtäväkone'), sub: T('Tee 1000 tehtävää'), v: ps.games, goal: 1000 },
    { title: T('Terävä silmä'), sub: T('Tehtävävahvuus 1600'), v: ps.best, goal: 1600 },
    { title: T('Taktikko'), sub: T('Tehtävävahvuus 2000'), v: ps.best, goal: 2000 },
    { title: T('Ryntääjä'), sub: T('20 pistettä ryntäyksessä'), v: ps.rushBest, goal: 20 },
    { title: T('Mattimestari'), sub: T('15 mattia sprintissä'), v: sprint, goal: 15 },
    { title: T('Vaaranvaisto'), sub: T('25 uhkaa nähty'), v: threat.ok, goal: 25 },
    { title: T('Oppilas'), sub: T('Kaikki taktiikan oppitunnit aloitettu'), v: lessons, goal: LESSONS.length },
    { title: T('Teoreetikko'), sub: T('Opi 10 avauslinjaa'), v: lines, goal: 10 },
    { title: T('Avauskirjasto'), sub: T('Opi kaikki avauslinjat'), v: lines, goal: allLines },
    { title: T('Nimet hallussa'), sub: T('10/10 avausvisassa'), v: quiz, goal: 10 },
    { title: T('Loppupelaaja'), sub: T('Voita ensimmäinen loppupeli'), v: egDone, goal: 1 },
    { title: T('Tekniikka'), sub: T('Kaikki loppupelit hallussa'), v: egDone, goal: ENDGAMES.length },
    { title: T('Karttalukija'), sub: T('25 koordinaattia 30 sekunnissa'), v: Math.max(coords.w, coords.b), goal: 25 },
    { title: T('Sokkonäkö'), sub: T('25 ruudun väriä 30 sekunnissa'), v: vision.vari, goal: 25 },
    { title: T('Ratsumies'), sub: T('12 ratsun reittiä 30 sekunnissa'), v: vision.ratsu, goal: 12 },
    { title: T('Kirjanpitäjä'), sub: T('10 materiaalilaskua 30 sekunnissa'), v: vision.materiaali, goal: 10 },
    { title: T('Ajatustenlukija'), sub: T('Arvaa 50 siirtoa omista peleistä'), v: guess.moves, goal: 50 },
    { title: T('Keräilijä'), sub: T('Tallenna 5 tehtävää'), v: favs.length, goal: 5 },
    { title: T('Tapa syntyy'), sub: T('3 päivän harjoitusputki'), v: streak, goal: 3 },
    { title: T('Viikko putkeen'), sub: T('7 päivän harjoitusputki'), v: streak, goal: 7 },
    { title: T('Kertaaja'), sub: T('7 päivän kertausputki'), v: bestStreak(rDays), goal: 7 },
    { title: T('Muisti kuin norsu'), sub: T('30 päivän kertausputki'), v: bestStreak(rDays), goal: 30 },
    { title: T('Voittoputki'), sub: T('Voita 5 peliä peräkkäin botteja vastaan'), v: rec.winBest, goal: 5 },
    { title: T('Jättiläisen kaataja'), sub: T('Voita 1900-tason botti'), v: rec.topBot >= 1900 ? 1 : 0, goal: 1 },
    { title: T('Pikamatti'), sub: T('Matita botti alle 15 siirrossa'), v: rec.fastestMate && rec.fastestMate < 15 ? 1 : 0, goal: 1 },
    { title: T('Gambiitin herra'), sub: T('Voita gambiitilla 10 kertaa'), v: rec.gambitWins, goal: 10 },
    { title: T('Lucena muistista'), sub: T('Voita Lucenan asema'), v: eg.lucena?.done ? 1 : 0, goal: 1 },
    { title: T('Philidorin muuri'), sub: T('Pidä Philidorin tasapeli'), v: eg.philidor?.done ? 1 : 0, goal: 1 },
    { title: T('Ensimmäinen pomo'), sub: T('Voita kampanjan pomo'), v: bosses, goal: 1 },
    { title: T('Tie mestariksi'), sub: T('Voita kaikki 10 pomoa'), v: bosses, goal: AREAS.length },
    { title: T('Tikka'), sub: T('Woodpecker-kierros loppuun'), v: wpDone, goal: 1 },
    { title: T('Strategi'), sub: T('Kaikki rakennekysymykset oikein'), v: plans, goal: allPlans },
  ];
  const got = list.filter((a) => a.v >= a.goal).length;
  return (
    <div className="page">
      <PageHead title={T('Saavutukset.')} grey={T`${got}/${list.length} avattu.`} sub={T('Saavutukset lasketaan siitä, mitä olet jo tehnyt.')} art="steps" />
      {got === 0 && (
        <div className="empty-state">
          <p className="muted">{T('Ensimmäinen avautuu, kun ratkaiset päivän tehtävän.')}</p>
          <button className="btn" onClick={() => navigate('taktiikka/paiva')}>{T('Päivän tehtävä')}</button>
        </div>
      )}
      <div className="ach-top">
        <ChallengeItem />
        <RecordsCard />
      </div>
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
