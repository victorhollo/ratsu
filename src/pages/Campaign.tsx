import { useEffect, useMemo, useState } from 'react';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Back, Card, Go, HubItem, PageHead, Progress, Spinner } from '../components/ui';
import { AREAS, PUZZLES_PER_AREA, areaById, areaDone, areaOpen, basicsStore, bossOpen, campaignStore, markArea, type Area } from '../data/campaign';
import { loadPuzzles, pickPuzzle, recordResult, type Puzzle } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { logActivity } from '../lib/activity';
import { BASICS, basicsDone } from '../data/basics';
import { ruleById } from '../data/principles';
import { T } from '../lib/i18n';

/** "Tie mestariksi": the map, one area, or an area's puzzles. */
export function Campaign({ id, sub }: { id?: string; sub?: string }) {
  const a = id ? areaById(id) : undefined;
  const prog = campaignStore.use();
  const i = a ? AREAS.indexOf(a) : -1;
  if (a && areaOpen(i, prog)) return sub === 'tehtavat' ? <AreaPuzzles a={a} /> : <AreaPage a={a} i={i} />;
  return <CampaignMap />;
}

function CampaignMap() {
  const prog = campaignStore.use();
  const done = AREAS.filter((a) => areaDone(prog[a.id])).length;
  const bp = basicsStore.use();
  return (
    <div className="page narrow">
      <Back to="harjoittele">{T('Harjoittele')}</Back>
      <PageHead title={T('Tie mestariksi.')} grey={T('Perusteet ja kymmenen pomoa.')} />
      <Card>
        <Progress value={done} max={AREAS.length} label={T`${done}/${AREAS.length} aluetta`} />
      </Card>
      <ol className="camp-map">
        <li>
          <button className={`camp-area ${basicsDone(bp) === BASICS.length ? 'won' : ''}`} onClick={() => navigate('perusteet')}>
            <span className="camp-n">0</span>
            <span className="t">
              <strong>{T('Perusteet')}</strong>
              <small>{T('Shakin säännöt')}</small>
            </span>
            <span className="camp-state small">{basicsDone(bp) === BASICS.length ? T('Tehty') : T`${basicsDone(bp)}/${BASICS.length} oppituntia`}</span>
          </button>
        </li>
        {AREAS.map((a, i) => {
          const p = prog[a.id];
          const open = areaOpen(i, prog);
          const state = areaDone(p) ? T('Voitettu') : !open ? T('Lukittu') : bossOpen(p) ? T('Pomo odottaa') : `${(p?.lesson ? 1 : 0) + Math.min(p?.puzzles ?? 0, PUZZLES_PER_AREA)}/${PUZZLES_PER_AREA + 1} vaihetta`;
          return (
            <li key={a.id}>
              <button className={`camp-area ${areaDone(p) ? 'won' : ''}`} disabled={!open} onClick={() => navigate(`kampanja/${a.id}`)}>
                <span className="camp-n">{i + 1}</span>
                <span className="t">
                  <strong>{a.name}</strong>
                  <small>
                    {T`${a.skill} · pomo ~${a.boss.elo}`}
                  </small>
                </span>
                <span className="camp-state small">{state}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function AreaPage({ a, i }: { a: Area; i: number }) {
  const p = campaignStore.use()[a.id] ?? {};
  const solved = Math.min(p.puzzles ?? 0, PUZZLES_PER_AREA);
  const next = AREAS[i + 1];
  const challenge = () => {
    markArea(a.id, (x) => ({ ...x, tries: (x.tries ?? 0) + 1 }));
    navigate(`pelaa?kampanja=${a.id}`);
  };
  return (
    <div className="page narrow">
      <Back to="kampanja">{T('Tie mestariksi')}</Back>
      <PageHead title={`${i + 1}. ${a.name}.`} grey={a.skill} />
      <Card title={T`1. Oppitunti${p.lesson ? ' ✓' : ''}`}>
        <p>{a.lesson.title}</p>
        <button
          className="btn"
          onClick={() => {
            markArea(a.id, (x) => ({ ...x, lesson: true }));
            navigate(`${a.lesson.to}${a.lesson.to.includes('?') ? '&' : '?'}paluu=kampanja/${a.id}`);
          }}
        >
          {T('Avaa oppitunti')}
        </button>
      </Card>
      <Card title={T`2. Tehtävät${solved >= PUZZLES_PER_AREA ? ' ✓' : ''}`}>
        <Progress value={solved} max={PUZZLES_PER_AREA} label={T`${solved}/${PUZZLES_PER_AREA} oikein`} />
        <p className="muted small">{T`Ratkaise ${PUZZLES_PER_AREA} tehtävää oikein. Väärin mennyt vaihtuu uuteen.`}</p>
        {solved < PUZZLES_PER_AREA && (
          <button className="btn" onClick={() => navigate(`kampanja/${a.id}/tehtavat`)}>
            {T('Ratkaise tehtävät')}
          </button>
        )}
      </Card>
      <Card title={T('Säännöt, jotka kuuluvat tähän')}>
        {a.rules.map((id) => ruleById(id)).filter((r) => !!r).map((r) => (
          <HubItem key={r.id} title={r.rule} onClick={() => navigate(`saannot/${r.id}`)} />
        ))}
      </Card>
      <Card title={T`3. Pomo: ${a.boss.name}${p.boss ? ' ✓' : ''}`}>
        <p>
          ~{a.boss.elo} · {a.boss.desc}
        </p>
        <p className="muted small">
          {a.boss.goal}
          {p.tries ? T` Yrityksiä: ${p.tries}.` : ''}
        </p>
        {p.boss ? (
          next ? (
            <Go onClick={() => navigate(`kampanja/${next.id}`)}>{T`Seuraava alue: ${next.name}`}</Go>
          ) : (
            <p>{T('Kävit koko tien. Olet voittanut kaikki pomot.')}</p>
          )
        ) : bossOpen(p) ? (
          <Go onClick={challenge}>{T`Haasta ${a.boss.name}`}</Go>
        ) : (
          <p className="muted small">{T('Avautuu, kun oppitunti ja tehtävät on tehty.')}</p>
        )}
      </Card>
    </div>
  );
}

function AreaPuzzles({ a }: { a: Area }) {
  const [list, setList] = useState<Puzzle[] | null>(null);
  useEffect(() => {
    loadPuzzles().then(setList);
  }, []);
  const p = campaignStore.use()[a.id] ?? {};
  const solved = Math.min(p.puzzles ?? 0, PUZZLES_PER_AREA);
  const [n, setN] = useState(0);
  const [seen] = useState(() => new Set<string>());
  const puzzle = useMemo(() => {
    if (!list) return null;
    const theme = a.themes[n % a.themes.length];
    const q = pickPuzzle(list, a.boss.elo, theme, seen);
    if (q) seen.add(q.id);
    return q;
  }, [list, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const [last, setLast] = useState<boolean | null>(null);

  if (!list || !puzzle) return <Spinner board text={T('Ladataan tehtäviä…')} />;
  const finished = solved >= PUZZLES_PER_AREA;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <PuzzleSolver
          key={puzzle.id}
          puzzle={puzzle}
          onResult={(ok) => {
            setLast(ok);
            recordResult(puzzle, ok);
            logActivity('drill', 'kampanja');
            if (ok) markArea(a.id, (x) => ({ ...x, puzzles: Math.min(PUZZLES_PER_AREA, (x.puzzles ?? 0) + 1) }));
          }}
          footer={(state) =>
            state !== 'playing' &&
            (finished ? (
              <Go onClick={() => navigate(`kampanja/${a.id}`)}>{T('Takaisin alueelle')}</Go>
            ) : (
              <button className="btn primary big" onClick={() => (setLast(null), setN(n + 1))}>
                {T('Seuraava tehtävä')}
              </button>
            ))
          }
        />
      </div>
      <div className="side-col">
        <Back to={`kampanja/${a.id}`}>{a.name}</Back>
        <Card title={T`${a.name} · tehtävät`}>
          <Progress value={solved} max={PUZZLES_PER_AREA} label={T`${solved}/${PUZZLES_PER_AREA} oikein`} />
          <p className="muted small">
            {finished ? T('Tehtävät tehty. Pomo odottaa.') : last === false ? T('Ei tällä kertaa. Seuraava tehtävä tulee tilalle.') : a.skill}
          </p>
        </Card>
      </div>
    </div>
  );
}
