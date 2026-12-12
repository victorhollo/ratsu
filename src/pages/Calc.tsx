import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { evalOnce } from '../lib/live';
import { winPctWhite } from '../lib/analysis';
import type { Score } from '../lib/engine';
import { Board, type BoardMove } from '../components/Board';
import { PuzzleSolver } from '../components/PuzzleSolver';
import { Back, Card, HubItem, PageHead, Spinner } from '../components/ui';
import { ARROW_RGBA } from '../lib/explain';
import { BUCKETS, calcStats, depthOf, endOutcome, endsClearly, forcingMoves, pickWhere, puzzleFens, type EndBucket } from '../lib/calc';
import { loadPuzzles, targetRating, type Puzzle } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { T } from '../lib/i18n';

function usePuzzles(): Puzzle[] | null {
  const [list, setList] = useState<Puzzle[] | null>(null);
  useEffect(() => {
    loadPuzzles().then(setList);
  }, []);
  return list;
}

const pct = (ok: number, n: number) => (n ? `${Math.round((ok / n) * 100)} %` : '–');
const seen = new Set<string>();

/** Next puzzle for a drill: near your level, not seen in this session. */
function useDrillPuzzle(list: Puzzle[] | null, ok: (p: Puzzle) => boolean, deps: unknown[]) {
  const [p, setP] = useState<Puzzle | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!list) return;
    const x = pickWhere(list, targetRating(), ok, seen);
    if (x) seen.add(x.id);
    setP(x);
  }, [list, n, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return [p, () => setN((v) => v + 1)] as const;
}

export function Calc({ mode }: { mode?: string }) {
  if (mode === 'sokko') return <Blind />;
  if (mode === 'loppuun') return <ToTheEnd />;
  if (mode === 'ehdokkaat') return <Candidates />;
  return <CalcHub />;
}

function CalcHub() {
  const s = calcStats.use();
  const blind = Object.values(s.blind).reduce((a, b) => ({ ok: a.ok + b.ok, n: a.n + b.n }), { ok: 0, n: 0 });
  return (
    <div className="page">
      <Back to="taktiikka">{T('Taktiikka')}</Back>
      <PageHead title={T('Laskenta.')} grey={T('Näe pidemmälle.')} sub={T('Harjoittele laskemista, jota pelissä tarvitset.')} />
      <div className="hub">
        <HubItem title={T('Sokkotehtävät')} sub={T`Näet aseman 5 s, sitten ratkaiset muistista${blind.n ? T` · ${pct(blind.ok, blind.n)} oikein` : ''}`} onClick={() => navigate('taktiikka/laskenta/sokko')} />
        <HubItem title={T('Laske loppuun')} sub={T`Mitä voitat? Vastaa ennen kuin siirrät${s.end.n ? T` · ${pct(s.end.ok, s.end.n)} oikein` : ''}`} onClick={() => navigate('taktiikka/laskenta/loppuun')} />
        <HubItem title={T('Ehdokassiirrot')} sub={T`Löydä kaikki shakit, lyönnit ja korotukset${s.cand.total ? T` · löydetty ${pct(s.cand.found, s.cand.total)}` : ''}`} onClick={() => navigate('taktiikka/laskenta/ehdokkaat')} />
        <HubItem title={T('Puolustustehtävät')} sub={T('Vastustaja uhkaa. Löydä ainoa puolustus')} onClick={() => navigate('taktiikka/tehtavat?teema=defensiveMove')} />
        <HubItem title={T('Sekatehtävät')} sub={T`Joka viidennessä ei ole iskua${s.quiet.n ? T` · ${pct(s.quiet.ok, s.quiet.n)} oikein` : ''}`} onClick={() => navigate('taktiikka/tehtavat')} />
      </div>
    </div>
  );
}

function Blind() {
  const list = usePuzzles();
  const st = calcStats.use();
  const [d, setD] = useState(2);
  const [p, next] = useDrillPuzzle(list, (x) => depthOf(x) === d, [d]);
  const [left, setLeft] = useState(5);
  const [res, setRes] = useState<boolean | null>(null);
  useEffect(() => {
    setLeft(5);
    setRes(null);
  }, [p]);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  if (!list) return <Spinner board text={T('Ladataan tehtäviä…')} />;
  const look = left > 0;
  const s = st.blind[d] ?? { ok: 0, n: 0 };
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {p ? (
          <PuzzleSolver
            key={p.id}
            puzzle={p}
            skipIntro
            locked={look}
            blind={!look}
            onResult={(ok) => {
              setRes(ok);
              calcStats.set((c) => {
                const v = c.blind[d] ?? { ok: 0, n: 0 };
                return { ...c, blind: { ...c.blind, [d]: { ok: v.ok + (ok ? 1 : 0), n: v.n + 1 } } };
              });
            }}
            footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={next}>{T('Seuraava')}</button>}
          />
        ) : (
          <Card title={T('Ei tehtäviä tälle syvyydelle')}>{null}</Card>
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka/laskenta">{T('Laskenta')}</Back>
        <Card title={T('Sokkotehtävä')} actions={<span className="muted small">{T`${pct(s.ok, s.n)} · ${s.n} tehty`}</span>}>
          <div className="seg" style={{ marginBottom: 12 }}>
            {[1, 2, 3, 4].map((x) => (
              <button key={x} className={d === x ? 'on' : ''} onClick={() => setD(x)}>{x} {x === 1 ? T('siirto') : T('siirtoa')}</button>
            ))}
          </div>
          {look ? (
            <>
              <p>{T('Muista asema. Nappulat piiloutuvat')} <b>{T`${left} s`}</b> {T('kuluttua.')}</p>
              <button className="btn" onClick={() => setLeft(0)}>{T('Piilota nyt')}</button>
            </>
          ) : res === null ? (
            <p className="small">{T('Siirrä muistista. Vastustajan vastaukset näkyvät laudan alla.')}</p>
          ) : (
            <p className={res ? 'ok-text' : 'error-text'}>{res ? T('Oikein, ja ilman lautaa!') : T('Ei tällä kertaa. Katso ratkaisu laudalta.')}</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function ToTheEnd() {
  const list = usePuzzles();
  const st = calcStats.use();
  const [p, next] = useDrillPuzzle(list, endsClearly, []);
  const [ans, setAns] = useState<EndBucket | null>(null);
  const out = useMemo(() => (p ? endOutcome(p) : null), [p]);
  useEffect(() => setAns(null), [p]);

  if (!list) return <Spinner board text={T('Ladataan tehtäviä…')} />;
  const pick = (b: EndBucket) => {
    setAns(b);
    calcStats.set((c) => ({ ...c, end: { ok: c.end.ok + (b === out!.bucket ? 1 : 0), n: c.end.n + 1 } }));
  };
  const right = BUCKETS.find((b) => b.id === out?.bucket);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {p && (
          <PuzzleSolver
            key={p.id}
            puzzle={p}
            skipIntro
            locked={!ans}
            footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={next}>{T('Seuraava')}</button>}
          />
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka/laskenta">{T('Laskenta')}</Back>
        <Card title={T('Laske loppuun')} actions={<span className="muted small">{T`${pct(st.end.ok, st.end.n)} · ${st.end.n} tehty`}</span>}>
          {!ans ? (
            <>
              <p className="small">{T('Laske ratkaisu loppuun asti päässäsi. Mitä saat, kun vaihdot on tehty?')}</p>
              <div className="calc-opts">
                {BUCKETS.map((b) => (
                  <button key={b.id} className="btn" onClick={() => pick(b.id)}>{b.label}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className={ans === out!.bucket ? 'ok-text' : 'error-text'}>
                {ans === out!.bucket ? T('Oikein!') : T`Ei aivan: ${right!.label.toLowerCase()}.`}
              </p>
              <p className="small">{T('Pelaa nyt ratkaisu laudalla.')}</p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function Candidates() {
  const list = usePuzzles();
  const st = calcStats.use();
  const okPuzzle = (x: Puzzle) => {
    const f = forcingMoves(puzzleFens(x)[1]);
    // the first move of the solution is one of them
    return f.length >= 2 && f.length <= 10 && f.some((m) => m.uci === x.moves[1]);
  };
  const [p, next] = useDrillPuzzle(list, okPuzzle, []);
  const [marked, setMarked] = useState<string[]>([]);
  const [phase, setPhase] = useState<'mark' | 'check' | 'solve'>('mark');
  useEffect(() => {
    setMarked([]);
    setPhase('mark');
  }, [p]);
  const fen = p ? puzzleFens(p)[1] : '';
  const forcing = useMemo(() => (fen ? forcingMoves(fen) : []), [fen]);

  if (!list) return <Spinner board text={T('Ladataan tehtäviä…')} />;
  if (!p) return <Card title={T('Ei tehtäviä')}>{null}</Card>;
  const solver = fen.split(' ')[1] as 'w' | 'b';
  const isF = (u: string) => forcing.some((f) => f.uci === u);
  const found = marked.filter(isF).length;

  const onMove = (m: BoardMove) => {
    const u = m.uci.length === 5 && m.uci[4] !== 'q' ? m.uci.slice(0, 4) + 'q' : m.uci;
    setMarked((x) => (x.includes(u) ? x.filter((y) => y !== u) : [...x, u]));
  };
  const done = () => {
    setPhase('check');
    calcStats.set((c) => ({ ...c, cand: { found: c.cand.found + found, total: c.cand.total + forcing.length, n: c.cand.n + 1 } }));
  };
  const arrow = (u: string, color: string) => ({ from: u.slice(0, 2), to: u.slice(2, 4), color });
  const arrows =
    phase === 'mark'
      ? marked.map((u) => arrow(u, ARROW_RGBA.blue))
      : [
          ...forcing.map((f) => arrow(f.uci, marked.includes(f.uci) ? ARROW_RGBA.green : ARROW_RGBA.red)),
          ...marked.filter((u) => !isF(u)).map((u) => ({ ...arrow(u, ARROW_RGBA.blue), opacity: 0.4 })),
        ];
  const lastU = p.moves[0];
  return (
    <div className="analysis-layout">
      <div className="board-col">
        {phase === 'solve' ? (
          <PuzzleSolver
            key={p.id}
            puzzle={p}
            skipIntro
            footer={(state) => state !== 'playing' && <button className="btn primary big" onClick={next}>{T('Seuraava')}</button>}
          />
        ) : (
          <Board
            fen={fen}
            orientation={solver === 'w' ? 'white' : 'black'}
            interactive={phase === 'mark' ? solver : false}
            onMove={onMove}
            lastMove={[lastU.slice(0, 2), lastU.slice(2, 4)]}
            arrows={arrows}
            animate={false}
          />
        )}
      </div>
      <div className="side-col">
        <Back to="taktiikka/laskenta">{T('Laskenta')}</Back>
        <Card title={T('Ehdokassiirrot')} actions={<span className="muted small">{T`löydetty ${pct(st.cand.found, st.cand.total)}`}</span>}>
          {phase === 'mark' && (
            <>
              <p className="small">
                {T('Merkitse siirtämällä kaikki')} {solver === 'w' ? T('valkean') : T('mustan')} {T('shakit, lyönnit ja korotukset. Sama siirto uudelleen poistaa merkinnän.')}
              </p>
              <p className="small muted">{T`Merkitty ${marked.length}`}</p>
              <div className="row">
                <button className="btn primary" onClick={done}>{T('Valmis')}</button>
                <button className="btn" disabled={!marked.length} onClick={() => setMarked([])}>{T('Tyhjennä')}</button>
              </div>
            </>
          )}
          {phase === 'check' && (
            <>
              <p className={found === forcing.length ? 'ok-text' : ''}>
                {T('Löysit')} {found}/{forcing.length}.{found === forcing.length ? T(' Kaikki!') : T(' Punaiset jäivät huomaamatta.')}
              </p>
              <p className="small muted">{forcing.map((f) => f.san).join(', ')}</p>
              <button className="btn primary" onClick={() => setPhase('solve')}>{T('Ratkaise tehtävä')}</button>
            </>
          )}
          {phase === 'solve' && <p className="small">{T('Yksi niistä voittaa. Mikä?')}</p>}
        </Card>
      </div>
    </div>
  );
}

export interface Quiet {
  fen: string;
  /** what was played here in the real game (it lost) */
  blunder: string;
  bestWp: number;
  best: string;
}

const moverWp = (s: Score, fen: string) => {
  const w = winPctWhite(s);
  return fen.split(' ')[1] === 'w' ? w : 100 - w;
};

/**
 * A position with no tactic: the moment before someone blundered in a puzzle game,
 * checked by the engine to be level-ish with several fine moves (so no single shot wins).
 */
export async function findQuiet(list: Puzzle[], rating: number, tries = 6): Promise<Quiet | null> {
  for (let i = 0; i < tries; i++) {
    const p = pickWhere(list, rating, (x) => !seen.has('q' + x.id), seen);
    if (!p) return null;
    seen.add('q' + p.id);
    const c = new Chess(p.fen);
    if (c.inCheck()) continue;
    const r = await evalOnce(p.fen, 12, 3);
    if (!r || r.lines.length < 3) continue;
    const wps = r.lines.map((l) => moverWp(l.score, p.fen));
    if (wps[0] < 30 || wps[0] > 72 || wps[2] < wps[0] - 8) continue;
    const blunder = c.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4), promotion: p.moves[0][4] || undefined }).san;
    const best = new Chess(p.fen).move({ from: r.lines[0].pv[0].slice(0, 2), to: r.lines[0].pv[0].slice(2, 4), promotion: r.lines[0].pv[0][4] || undefined }).san;
    return { fen: p.fen, blunder, bestWp: wps[0], best };
  }
  return null;
}

/** Looks like any puzzle, but there is nothing to win: a calm, safe move is the answer. */
export function QuietTask({ q, onNext }: { q: Quiet; onNext: () => void }) {
  const side = q.fen.split(' ')[1] as 'w' | 'b';
  const [played, setPlayed] = useState<{ fen: string; san: string; from: string; to: string } | null>(null);
  const [res, setRes] = useState<{ ok: boolean; loss: number } | null>(null);
  const onMove = async (m: BoardMove) => {
    setPlayed({ fen: m.fenAfter, san: m.san, from: m.from, to: m.to });
    const r = await evalOnce(m.fenAfter, 12, 1);
    const after = r ? 100 - moverWp(r.lines[0].score, m.fenAfter) : q.bestWp;
    const loss = Math.max(0, q.bestWp - after);
    const ok = loss <= 10;
    setRes({ ok, loss });
    calcStats.set((c) => ({ ...c, quiet: { ok: c.quiet.ok + (ok ? 1 : 0), n: c.quiet.n + 1 } }));
  };
  return (
    <div className="puzzle">
      <Board
        fen={played?.fen ?? q.fen}
        orientation={side === 'w' ? 'white' : 'black'}
        interactive={played ? false : side}
        onMove={onMove}
        lastMove={played ? [played.from, played.to] : null}
      />
      <div className="puzzle-bar">
        <span className={`pdot ${side}`} />
        <div className="grow">
          {!played ? (
            <span>{T('Sinun vuorosi: löydä paras siirto')} {side === 'w' ? T('valkeilla') : T('mustilla')}.</span>
          ) : !res ? (
            <span className="muted">{T('Tarkistetaan…')}</span>
          ) : res.ok ? (
            <span className="ok-text">{T('Hyvä! Tässä ei ollut iskua, ja rauhallinen siirto riitti.')}</span>
          ) : (
            <span className="error-text">{T`Tässä ei ollut iskua. ${played.san} heikentää asemaa, parempi oli ${q.best}.`}</span>
          )}
        </div>
      </div>
      {res && (
        <>
          {played?.san !== q.blunder && <p className="small muted">{T`Oikeassa pelissä tässä siirrettiin ${q.blunder}, ja se hävisi.`}</p>}
          <button className="btn primary big" onClick={onNext}>{T('Seuraava tehtävä')}</button>
        </>
      )}
    </div>
  );
}
