import { useEffect, useMemo, useRef, useState } from 'react';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Back, Card, Go, Progress, Spinner } from '../components/ui';
import { loadPuzzles, puzzleStats, type Puzzle } from '../lib/puzzles';
import { SET_SIZE, answer, daysOf, fmtMs, makeSet, nextCycle, startSet, targetDays, woodpeckerStore } from '../lib/woodpecker';
import { logActivity } from '../lib/activity';

/** Woodpecker: the same 100 puzzles, again and again, faster each cycle. */
export function Woodpecker() {
  const [list, setList] = useState<Puzzle[] | null>(null);
  useEffect(() => {
    loadPuzzles().then(setList);
  }, []);
  const w = woodpeckerStore.use();
  const st = puzzleStats.use();
  const byId = useMemo(() => new Map(list?.map((p) => [p.id, p])), [list]);
  const shown = useRef(Date.now());
  const [done, setDone] = useState<{ ok: boolean; ms: number } | null>(null);

  const cyc = w?.cycles[w.cycles.length - 1];
  const p = w && cyc && !cyc.end ? byId.get(w.ids[cyc.idx]) : undefined;
  useEffect(() => {
    shown.current = Date.now();
    setDone(null);
  }, [p?.id]);

  if (!list) return <Spinner board text="Ladataan tehtäviä…" />;

  const start = () => {
    const ids = makeSet(list, st.rating);
    if (ids.length) woodpeckerStore.set(startSet(ids, st.rating));
  };
  const newSet = () => {
    if (confirm('Aloitetaanko uusi sarja? Nykyisen sarjan kierrokset poistuvat.')) start();
  };

  if (!w || !cyc)
    return (
      <div className="page narrow">
        <Back to="taktiikka">Taktiikka</Back>
        <Card title="Woodpecker">
          <p>Sama {SET_SIZE} tehtävän sarja ratkaistaan monta kertaa, joka kierroksella nopeammin. Kuviot jäävät selkärankaan.</p>
          <p className="muted small">
            Tehtävät ovat vähän tasosi alapuolelta (n. {st.rating - 100}). Tavoite: 1. kierros 2 viikossa, 2. viikossa, sitten yhä nopeammin. Tulokset eivät muuta taktiikkalukuasi.
          </p>
          <Go onClick={start}>Aloita sarja</Go>
        </Card>
      </div>
    );

  const n = w.cycles.length;
  const best = Math.max(...w.cycles.map((c) => c.ms), 1);
  const history = (
    <Card title="Kierrokset">
      {w.cycles.map((c, i) => (
        <div key={c.start} className="wp-row">
          <div className="row small" style={{ justifyContent: 'space-between' }}>
            <span>
              {i + 1}. kierros{c.end ? '' : ' (kesken)'}
            </span>
            <span className="muted">
              {fmtMs(c.ms)} · {daysOf(c)} pv · {c.idx ? Math.round((c.ok / c.idx) * 100) : 0} %
            </span>
          </div>
          <Progress value={c.ms} max={best} />
        </div>
      ))}
      <p className="muted small">Ratkaisuaika (enintään 3 min tehtävää kohden), kalenteripäivät ja oikein-%.</p>
      <button className="btn ghost small" onClick={newSet}>
        Uusi sarja
      </button>
    </Card>
  );

  if (cyc.end)
    return (
      <div className="page narrow">
        <Back to="taktiikka">Taktiikka</Back>
        <Card title={`${n}. kierros valmis`}>
          <p>
            {cyc.ok}/{w.ids.length} oikein · {fmtMs(cyc.ms)} · {daysOf(cyc)} pv
          </p>
          {n > 1 && <p className="muted small">Edellinen kierros: {fmtMs(w.cycles[n - 2].ms)}.</p>}
          <p className="muted small">Seuraavan kierroksen tavoite: {targetDays(n + 1)} pv.</p>
          <Go onClick={() => woodpeckerStore.set(nextCycle(w))}>Aloita {n + 1}. kierros</Go>
        </Card>
        {history}
      </div>
    );

  if (!p) return <Spinner board text="Ladataan…" />;
  const left = targetDays(n) - daysOf(cyc);

  return (
    <div className="analysis-layout">
      <div className="board-col">
        <PuzzleSolver
          key={`${n}:${cyc.idx}`}
          puzzle={p}
          onResult={(ok) => setDone((d) => d ?? { ok, ms: Date.now() - shown.current })}
          footer={(state) =>
            state !== 'playing' && (
              <button
                className="btn primary big"
                onClick={() => {
                  woodpeckerStore.set((x) => (x ? answer(x, done?.ok ?? state === 'solved', done?.ms ?? Date.now() - shown.current) : x));
                  logActivity('drill', 'woodpecker');
                }}
              >
                Seuraava tehtävä
              </button>
            )
          }
        />
      </div>
      <div className="side-col">
        <Back to="taktiikka">Taktiikka</Back>
        <Card title={`Woodpecker · ${n}. kierros`}>
          <Progress value={cyc.idx} max={w.ids.length} label={`${cyc.idx}/${w.ids.length}`} />
          <p className="small">
            {cyc.ok} oikein · aikaa kulunut {fmtMs(cyc.ms)}
          </p>
          <p className="muted small">{left >= 0 ? `Tavoite ${targetDays(n)} pv · ${left} pv jäljellä` : `Tavoite ${targetDays(n)} pv ylittyi. Jatka silti loppuun.`}</p>
        </Card>
        {history}
      </div>
    </div>
  );
}
