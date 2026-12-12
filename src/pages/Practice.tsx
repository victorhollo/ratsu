import { ChallengeItem } from '../components/Motivation';
import { AREAS, campaignStore } from '../data/campaign';
import { STRUCTURES } from '../data/structures';
import { useEffect, useRef, useState } from 'react';
import { Art, HubItem, PageHead, type ArtName } from '../components/ui';
import { puzzleStats } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { useProfile } from '../lib/useProfile';
import { useReviewQueue } from '../lib/review';
import { minutesFor } from '../lib/srs';
import { goalStore } from '../lib/goal';
import { courseProgress, isLearned } from '../lib/courses';
import { COURSES } from '../data/openingCourses';
import { GAMBITS } from '../data/gambits';
import { ENDGAMES } from '../data/endgames';
import { RULES } from '../data/principles';
import { LESSONS } from '../data/tacticLessons';
import { BASICS } from '../data/basics';
import { useGameIndex } from '../lib/storage';
import { endgameProgress } from './Endgames';
import { coordBest } from './Coords';
import { sprintBest, threatStats } from './Tactics';
import { visionBest } from './Vision';
import { quizBest } from './Quiz';
import { woodpeckerStore } from '../lib/woodpecker';
import { T } from '../lib/i18n';

interface Item {
  title: string;
  sub: string;
  to: string;
}
interface Area {
  title: string;
  art: ArtName;
  dark?: boolean;
  /** progress line */
  note: string;
  /** index of the recommended item */
  rec: number;
  items: Item[];
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** "Harjoittele" hub: every training mode in six areas, with a search. */
export function Practice() {
  const stats = puzzleStats.use();
  const data = useProfile();
  const queue = useReviewQueue(data);
  const goal = goalStore.use();
  const eg = endgameProgress.use();
  const cp = courseProgress.use();
  const coords = coordBest.use();
  const sprint = sprintBest.use();
  const threat = threatStats.use();
  const vision = visionBest.use();
  const quiz = quizBest.use();
  const wp = woodpeckerStore.use();
  const camp = campaignStore.use();
  const campDone = AREAS.filter((a) => camp[a.id]?.boss).length;
  const [q, setQ] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        box.current?.focus();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const done = ENDGAMES.filter((e) => eg[e.id]?.done).length;
  const nextEg = ENDGAMES.find((e) => !eg[e.id]?.done);
  const lines = COURSES.reduce((n, c) => n + c.lines.filter((l) => isLearned(c, l, cp)).length, 0);
  const threatPct = threat.n ? Math.round((threat.ok / threat.n) * 100) : null;

  const tacRec = threatPct !== null && threatPct < 70 ? 5 : wp && !wp.cycles[wp.cycles.length - 1].end ? 4 : 0;
  const areas: Area[] = [
    {
      title: T('Kertaus ja valmennus'),
      art: 'king',
      note: queue?.length ? T`${queue.length} korttia odottaa` : T('Ei kerrattavaa juuri nyt'),
      rec: queue?.length ? 0 : 1,
      items: [
        { title: queue?.length ? T('Kertaa nyt') : T('Kertaus'), sub: queue?.length ? T`${queue.length} korttia · n. ${minutesFor(queue)} min` : T('Omat virheet, avausrivit, tehtävät ja loppupelit'), to: 'kertaus' },
        { title: T('Supervalmentaja'), sub: T('Heikkoudet, vahvuudet ja oma harjoitusohjelma'), to: 'valmentaja' },
        { title: T('Tavoitevalmentaja'), sub: goal ? `Tavoite ${goal.target} · ${goal.weeks} viikkoa` : T('Aseta Elo-tavoite ja saa oma suunnitelma'), to: 'valmentaja/tavoite' },
        { title: T('Arvaa siirto'), sub: T('Pelaa omat pelisi uudelleen ja voita kone'), to: 'arvaa' },
        { title: T('Saavutukset'), sub: T('Merkit kaikesta, mitä olet tehnyt'), to: 'saavutukset' },
      ],
    },
    {
      title: T('Taktiikka'),
      art: 'knight',
      note: T`Taktiikkaluku ${stats.rating}`,
      rec: tacRec,
      items: [
        { title: T('Tehtävät'), sub: T`Taktiikkaluku ${stats.rating}`, to: 'taktiikka/tehtavat' },
        { title: T('Päivän tehtävä'), sub: T('Yksi uusi tehtävä joka päivä'), to: 'taktiikka/paiva' },
        { title: T('Tehtäväryntäys'), sub: stats.rushBest ? T`Ennätys ${stats.rushBest}` : T('5 minuuttia, 3 virhettä'), to: 'taktiikka/rush' },
        { title: T('Teematehtävät'), sub: T('Matit, iskut ja loppupelit teemoittain'), to: 'taktiikka/teemat' },
        { title: 'Woodpecker', sub: wp ? `${wp.cycles.length}. kierros · ${wp.cycles[wp.cycles.length - 1].idx}/${wp.ids.length}` : T('Sama 100 tehtävän sarja yhä nopeammin'), to: 'taktiikka/woodpecker' },
        { title: T('Näe uhka'), sub: threatPct !== null ? T`${threatPct} % oikein` : T('Mitä siirtosi salli? Estä möhläykset'), to: 'taktiikka/uhka' },
        { title: T('Taktiikan oppitunnit'), sub: T('Haarukat, kiinnitykset, matit ja muut teemat'), to: 'taktiikka' },
      ],
    },
    {
      title: T('Avaukset'),
      art: 'pawn',
      note: lines ? T`${lines} riviä opittu` : T('Ei vielä opittuja rivejä'),
      rec: lines ? 2 : 0,
      items: [
        { title: T('Avauskurssit'), sub: T('Opettele ja harjoittele linjoja'), to: 'avaukset' },
        { title: T('Gambiitit'), sub: T`Pelaa, kumoa ja sparraa ${GAMBITS.length} gambiittia`, to: 'gambiitit' },
        { title: T('Oma repertuaari'), sub: T('Avauksesi ja niiden tulokset omista peleistä'), to: 'repertuaari' },
        { title: T('Avausvisa'), sub: quiz ? T`Ennätys ${quiz}/10` : T('Tunnista avaus asemasta'), to: 'avausvisa' },
      ],
    },
    {
      title: T('Loppupelit'),
      art: 'queen',
      note: T`${done}/${ENDGAMES.length} loppupeliä hallussa`,
      rec: 0,
      items: [
        { title: nextEg ? nextEg.name : T('Loppupelit'), sub: nextEg ? T('Seuraava loppupeli') : T`Kaikki ${ENDGAMES.length} hallussa`, to: nextEg ? `pelaa?loppupeli=${nextEg.id}` : 'loppupelit' },
        { title: T('Kaikki loppupelit'), sub: T('Viisi lukua ja omat voitetut asemasi'), to: 'loppupelit' },
      ],
    },
    {
      title: T('Strategia ja säännöt'),
      art: 'pawns',
      note: T('Suunnitelmat ja omat sääntösi'),
      rec: 0,
      items: [
        { title: T('Strategia'), sub: T('Sotilasrakenteet, suunnitelmat ja vaihdot'), to: 'strategia' },
        { title: T('Säännöt'), sub: T('Mitä sääntöä rikot useimmin'), to: 'saannot' },
      ],
    },
    {
      title: T('Muut'),
      art: 'steps',
      note: T('Pelit, laskenta ja näkökyky'),
      rec: -1,
      items: [
        { title: T('Pelaa konetta vastaan'), sub: T('Pelityylit, klooni, kello ja harjoitusapu'), to: 'pelaa' },
        { title: T('Tie mestariksi'), sub: campDone < AREAS.length ? T`${campDone}/${AREAS.length} aluetta · oppitunti, tehtävät ja pomopeli` : T('Kaikki 10 pomoa voitettu'), to: 'kampanja' },
        { title: T('Laskenta'), sub: T('Sokkotehtävät, laske loppuun, ehdokassiirrot'), to: 'taktiikka/laskenta' },
        { title: T('Mattisprintti'), sub: sprint ? T`Ennätys ${sprint} mattia minuutissa` : T('Matti yhdellä, 60 sekuntia'), to: 'taktiikka/matti' },
        { title: T('Näkökyky'), sub: vision.vari || vision.ratsu || vision.materiaali ? T`Väri ${vision.vari} · ratsu ${vision.ratsu} · materiaali ${vision.materiaali}` : T('Ruutujen värit, ratsun hypyt ja materiaali'), to: 'nakokyky' },
        { title: T('Koordinaatit'), sub: coords.w || coords.b ? T`Ennätys ${Math.max(coords.w, coords.b)}` : T('Opi ruutujen nimet 30 sekunnissa'), to: 'koordinaatit' },
        { title: T('Analyysilauta'), sub: T('Tutki mitä tahansa asemaa moottorilla'), to: 'lauta' },
        { title: T('Tehtäväarkki'), sub: T('12 tehtävää tulostettavaksi'), to: 'tehtavaarkki' },
      ],
    },
  ];
  // one dark card: the recommended next step (review if cards wait, else the weakest of tactics/endgames)
  const darkIdx = queue?.length ? 0 : done < 3 && stats.rating >= 1200 ? 3 : 1;
  areas[darkIdx].dark = true;

  const index = useGameIndex();
  const hits = q.trim() ? search(q, [...areas.flatMap((a) => a.items), ...index.map((g) => ({ title: g.userColor === 'b' ? g.white : g.userColor === 'w' ? g.black : `${g.white} – ${g.black}`, sub: T`Peli · ${g.result}${g.opening ? ` · ${g.opening}` : ''}`, to: `peli/${g.id}` })), ...STRUCTURES.map((x) => ({ title: x.name, sub: `Sotilasrakenne · ${x.idea}`, to: `strategia/${x.id}` }))]) : null;

  return (
    <div className="page home">
      <PageHead title={T('Harjoittele.')} grey={T('Valitse, mitä kehität.')} />
      <div className="psearch">
        <input
          ref={box}
          autoFocus={location.hash.includes('haku=1')}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && hits?.[0] && navigate(hits[0].to)}
          placeholder={T('Hae sääntöä, avausta, harjoitusta tai vastustajaa (Ctrl+K)')}
          aria-label={T('Hae')}
        />
      </div>
      {hits ? (
        <div className="hub-card">
          {hits.length ? hits.slice(0, 12).map((h) => <HubItem key={h.to + h.title} title={h.title} sub={h.sub} onClick={() => navigate(h.to)} />) : <p className="muted">{T('Ei osumia.')}</p>}
        </div>
      ) : (
        <>
        <ChallengeItem />
        <div className="areas">
          {areas.map((a) => (
            <section key={a.title} className={`area ${a.dark ? 'dark' : ''}`}>
              <h2>{a.title}</h2>
              <Art name={a.art} />
              <p className="area-note small">{a.note}</p>
              <div className="hub">
                {a.items.map((it, i) => (
                  <HubItem key={it.to + it.title} title={it.title} sub={a.dark && i === a.rec ? T`Suositus · ${it.sub}` : it.sub} onClick={() => navigate(it.to)} />
                ))}
              </div>
            </section>
          ))}
        </div>
        </>
      )}
    </div>
  );
}

/** Practice modes, opening courses, gambits and endgames whose name matches. */
function search(q: string, items: Item[]): Item[] {
  const w = norm(q).split(/\s+/).filter(Boolean);
  const all: Item[] = [
    ...items,
    ...COURSES.map((c) => ({ title: c.name, sub: T('Avauskurssi'), to: `avaukset/${c.id}` })),
    ...GAMBITS.map((g) => ({ title: g.name, sub: `Gambiitti · ${g.idea}`, to: 'gambiitit' })),
    ...ENDGAMES.map((e) => ({ title: e.name, sub: `Loppupeli · ${e.chapter}`, to: `pelaa?loppupeli=${e.id}` })),
    ...RULES.map((r) => ({ title: r.rule, sub: T('Sääntö'), to: `saannot/${r.id}` })),
    ...LESSONS.map((l) => ({ title: l.title, sub: T`Taktiikan oppitunti · ${l.level}`, to: `taktiikka/oppitunti/${l.id}` })),
    ...BASICS.map((l) => ({ title: l.title, sub: T('Perusteet'), to: `perusteet/${l.id}` })),
  ];
  return all
    .map((it) => {
      const t = norm(it.title);
      const s = norm(it.sub);
      if (!w.every((x) => t.includes(x) || s.includes(x))) return null;
      return { it, score: w.every((x) => t.includes(x)) ? (t.startsWith(w[0]) ? 0 : 1) : 2 };
    })
    .filter((x): x is { it: Item; score: number } => !!x)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.it);
}
