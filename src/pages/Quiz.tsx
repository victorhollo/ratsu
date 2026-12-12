import { useEffect, useState } from 'react';
import { Board } from '../components/Board';
import { Back, Card, Go, PageHead, Spinner } from '../components/ui';
import { fiOpeningName, loadOpenings } from '../lib/openings';
import { createLocalStore } from '../lib/storage';
import { T } from '../lib/i18n';

export const quizBest = createLocalStore<number>('ratsu.quiz', 0);
const ROUNDS = 10;
// family → Finnish answer; the group keeps the wrong options believable (1.e4 vs 1.d4 openings)
const FAMILIES: { names: string[]; fi: string; g: 'e4' | 'd4' }[] = [
  { names: ['Sicilian Defense'], fi: T('Sisilialainen'), g: 'e4' },
  { names: ['Ruy Lopez'], fi: T('Espanjalainen'), g: 'e4' },
  { names: ['French Defense'], fi: T('Ranskalainen'), g: 'e4' },
  { names: ['Italian Game'], fi: T('Italialainen'), g: 'e4' },
  { names: ['Caro-Kann Defense'], fi: 'Caro-Kann', g: 'e4' },
  { names: ["King's Gambit", "King's Gambit Accepted", "King's Gambit Declined"], fi: T('Kuninkaan gambiitti'), g: 'e4' },
  { names: ['Scotch Game'], fi: T('Skotlantilainen'), g: 'e4' },
  { names: ["Petrov's Defense"], fi: T('Petrovin puolustus'), g: 'e4' },
  { names: ['Scandinavian Defense'], fi: T('Skandinaavinen'), g: 'e4' },
  { names: ['Alekhine Defense'], fi: T('Aljehinin puolustus'), g: 'e4' },
  { names: ['Pirc Defense'], fi: 'Pirc', g: 'e4' },
  { names: ['Philidor Defense'], fi: T('Philidorin puolustus'), g: 'e4' },
  { names: ['Vienna Game'], fi: T('Wienin peli'), g: 'e4' },
  { names: ['Four Knights Game'], fi: T('Neljän ratsun peli'), g: 'e4' },
  { names: ["Queen's Gambit Declined", "Queen's Gambit Accepted", "Queen's Gambit"], fi: T('Kuningattaren gambiitti'), g: 'd4' },
  { names: ["King's Indian Defense"], fi: T('Kuninkaan-intialainen'), g: 'd4' },
  { names: ['Nimzo-Indian Defense'], fi: T('Nimzo-intialainen'), g: 'd4' },
  { names: ['Slav Defense'], fi: T('Slaavilainen'), g: 'd4' },
  { names: ['Dutch Defense'], fi: T('Hollantilainen'), g: 'd4' },
  { names: ['Grünfeld Defense'], fi: 'Grünfeld', g: 'd4' },
  { names: ["Queen's Indian Defense"], fi: T('Kuningattaren-intialainen'), g: 'd4' },
  { names: ['Benoni Defense'], fi: 'Benoni', g: 'd4' },
  { names: ['English Opening'], fi: T('Englantilainen'), g: 'd4' },
  { names: ['Catalan Opening'], fi: T('Katalonialainen'), g: 'd4' },
];

interface Q { fen: string; name: string; answer: string; options: string[] }
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuiz(db: Record<string, [string, string]>): Q[] {
  const byFam = new Map<number, [string, string][]>();
  for (const [epd, [, name]] of Object.entries(db)) {
    const fam = name.split(':')[0];
    const k = FAMILIES.findIndex((f) => f.names.includes(fam));
    // short variation names only: the deepest sidelines are obscure even for strong players
    if (k >= 0 && name.split(',').length <= 1) byFam.set(k, [...(byFam.get(k) ?? []), [epd, name]]);
  }
  const fams = shuffle([...byFam.keys()]).slice(0, ROUNDS);
  return fams.map((k) => {
    const [epd, name] = rnd(byFam.get(k)!);
    const f = FAMILIES[k];
    const wrong = shuffle(FAMILIES.filter((x) => x.g === f.g && x !== f).map((x) => x.fi)).slice(0, 3);
    return { fen: `${epd} 0 1`, name, answer: f.fi, options: shuffle([f.fi, ...wrong]) };
  });
}

/** Opening quiz: name the opening from the position. */
export function Quiz() {
  const best = quizBest.use();
  const [db, setDb] = useState<Record<string, [string, string]> | null>(null);
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [record, setRecord] = useState(false);
  useEffect(() => {
    loadOpenings().then(setDb);
  }, []);
  if (!db) return <Spinner text={T('Ladataan avauksia…')} />;
  const start = () => {
    setQs(buildQuiz(db));
    setI(0);
    setScore(0);
    setPicked(null);
    setRecord(false);
  };
  const done = qs && i >= qs.length;
  const q = qs && !done ? qs[i] : null;
  const pick = (o: string) => {
    if (!q || picked) return;
    setPicked(o);
    if (o === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    const n = i + 1;
    setI(n);
    if (qs && n >= qs.length && score > quizBest.get()) {
      quizBest.set(score);
      setRecord(true);
    }
  };
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={q?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'} interactive={false} animate={false} />
      </div>
      <div className="side-col">
        <Back to="avaukset">{T('Avaukset')}</Back>
        <PageHead title={T('Avausvisa.')} grey={T('Tunnista avaus asemasta.')} />
        {q ? (
          <Card title={T`Kysymys ${i + 1}/${qs!.length}`} actions={<span className="muted small">{T`${score} oikein`}</span>}>
            <div className="quiz-opts">
              {q.options.map((o) => (
                <button
                  key={o}
                  className={`btn ${picked ? (o === q.answer ? 'quiz-ok' : o === picked ? 'quiz-no' : '') : ''}`}
                  onClick={() => pick(o)}
                  disabled={!!picked && o !== q.answer && o !== picked}
                >
                  {o}
                </button>
              ))}
            </div>
            {picked && (
              <>
                <p className="small">{picked === q.answer ? T('Oikein! ') : T('Väärin. ')}<strong>{fiOpeningName(q.name)}</strong></p>
                <button className="btn primary" onClick={next}>{i + 1 < qs!.length ? T('Seuraava') : T('Näytä tulos')}</button>
              </>
            )}
          </Card>
        ) : (
          <Card title={done ? T`Tulos ${score}/${qs!.length}${record ? T(' – ennätys!') : ''}` : T('Mikä avaus?')}>
            <p className="small">{T`Laudalla on asema avauksesta. Valitse oikea nimi neljästä. ${ROUNDS} kysymystä.`}</p>
            <p className="muted small">{T`Ennätys: ${best}/${ROUNDS}`}</p>
            <Go onClick={start}>{done ? T('Uusi visa') : T('Aloita')}</Go>
          </Card>
        )}
      </div>
    </div>
  );
}
