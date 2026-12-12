import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { Back, Card, Go, HubItem, PageHead, Spinner } from '../components/ui';
import { BETTER, STRUCTURES, type PlanQ, type Structure } from '../data/structures';
import { ARROW_RGBA } from '../lib/explain';
import { winPct } from '../lib/analysis';
import { evalOnce } from '../lib/live';
import { navigate } from '../lib/router';
import { loadAllGames, type StoredGame } from '../lib/storage';
import { improveGrade, improveSpots, mobility, strategyProgress, tradeSpots, tradeVerdict, type Spot, type TradeSpot } from '../lib/strategy';
import { logActivity } from '../lib/activity';
import { T } from '../lib/i18n';

const PIECE_FI: Record<string, string> = { n: T('ratsu'), b: T('lähetti'), r: T('torni'), q: T('kuningatar'), k: T('kuningas'), p: T('sotilas') };
const side = (fen: string) => (fen.split(' ')[1] === 'w' ? 'w' : 'b') as 'w' | 'b';
const orient = (c: 'w' | 'b') => (c === 'w' ? 'white' : 'black');
const shuffle = <T,>(a: T[]) => a.map((x) => [x, Math.random()] as const).sort((x, y) => x[1] - y[1]).map(([x]) => x);

export function Strategy({ sub }: { sub?: string }) {
  if (sub === 'suunnitelma') return <PlanDrill />;
  if (sub === 'parempi') return <BetterDrill />;
  if (sub === 'nappula') return <ImproveDrill />;
  if (sub === 'vaihto') return <TradeDrill />;
  const st = STRUCTURES.find((s) => s.id === sub);
  if (st) return <StructurePage s={st} />;
  return <Hub />;
}

function Hub() {
  const pr = strategyProgress.use();
  const ok = (k: string) => pr[k] === true;
  const planDone = STRUCTURES.reduce((n, s) => n + s.qs.filter((_, i) => ok(`${s.id}:${i}`)).length, 0);
  const planAll = STRUCTURES.reduce((n, s) => n + s.qs.length, 0);
  return (
    <div className="page">
      <PageHead title={T('Strategia.')} grey={T('Suunnitelma ennen siirtoa.')} art="queen" />
      <section>
        <h2 className="sec-h">{T('Sotilasrakenteet')}</h2>
        <div className="hub">
          {STRUCTURES.map((s) => (
            <HubItem key={s.id} title={s.name} sub={`${s.idea}${s.qs.every((_, i) => ok(`${s.id}:${i}`)) ? T(' · hallussa') : ''}`} onClick={() => navigate(`strategia/${s.id}`)} />
          ))}
        </div>
      </section>
      <section>
        <h2 className="sec-h">{T('Harjoitukset')}</h2>
        <div className="hub">
          <HubItem title={T('Mikä on suunnitelma?')} sub={T`Kaikki rakenteet sekaisin · ${planDone}/${planAll} oikein`} onClick={() => navigate('strategia/suunnitelma')} />
          <HubItem title={T('Kumpi on parempi?')} sub={T`Sotilasloppupelit, joissa rakenne ratkaisee · ${BETTER.filter((_, i) => ok(`b:${i}`)).length}/${BETTER.length}`} onClick={() => navigate('strategia/parempi')} />
          <HubItem title={T('Paranna huonoin nappulasi')} sub={T('Asemia omista peleistäsi, moottori arvioi')} onClick={() => navigate('strategia/nappula')} />
          <HubItem title={T('Vaihto vai ei?')} sub={T('Kannattaako vaihtaa? Asemia omista peleistäsi')} onClick={() => navigate('strategia/vaihto')} />
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- structure

function StructurePage({ s }: { s: Structure }) {
  const [quiz, setQuiz] = useState(false);
  if (quiz) return <PlanQuiz items={s.qs.map((q, i) => ({ q, key: `${s.id}:${i}`, name: s.name }))} back={`strategia/${s.id}`} backLabel={s.name} onEnd={() => setQuiz(false)} />;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={s.fen} orientation={orient(side(s.fen))} interactive={false} />
      </div>
      <div className="side-col">
        <Back to="strategia">{T('Strategia')}</Back>
        <Card title={s.name}>
          <p>{s.idea}</p>
          <h3 className="small">{s.ownerName}</h3>
          <ul className="steps">
            {s.owner.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3 className="small">{T('Vastapuoli')}</h3>
          <ul className="steps">
            {s.other.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Go onClick={() => setQuiz(true)}>{T('Testaa: mikä on suunnitelma?')}</Go>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- plan quiz

interface QItem {
  q: PlanQ;
  key: string;
  name: string;
}

function PlanDrill() {
  const items = useMemo(() => shuffle(STRUCTURES.flatMap((s) => s.qs.map((q, i) => ({ q, key: `${s.id}:${i}`, name: s.name })))), []);
  return <PlanQuiz items={items} back="strategia" backLabel={T('Strategia')} />;
}

function PlanQuiz({ items, back, backLabel, onEnd }: { items: QItem[]; back: string; backLabel: string; onEnd?: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const opts = useMemo(() => shuffle(items[i]?.q.options ?? []), [items, i]);
  if (i >= items.length)
    return (
      <div className="page narrow">
        <Back to={back}>{backLabel}</Back>
        <Card title={T('Valmis')}>
          <p>
            {T`${score}/${items.length} oikein.`}
          </p>
          <div className="row wrap">
            <button className="btn primary" onClick={() => (setI(0), setScore(0), setPicked(null))}>
              {T('Uudelleen')}
            </button>
            {onEnd && (
              <button className="btn" onClick={onEnd}>
                {T('Takaisin rakenteeseen')}
              </button>
            )}
          </div>
        </Card>
      </div>
    );
  const { q, key, name } = items[i];
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = !!opts[k].ok;
    if (ok) setScore((n) => n + 1);
    if (!(key in strategyProgress.get())) strategyProgress.set((o) => ({ ...o, [key]: ok }));
    else if (ok) strategyProgress.set((o) => ({ ...o, [key]: true }));
    logActivity('drill', 'strategia');
  };
  const right = opts.find((o) => o.ok)!;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={q.fen} orientation={orient(side(q.fen))} interactive={false} />
      </div>
      <div className="side-col">
        <Back to={back}>{backLabel}</Back>
        <Card title={`${name} · ${i + 1}/${items.length}`} actions={<span className="muted small">{T`${score} oikein`}</span>}>
          <p>{q.q}</p>
          <div className="plan-opts">
            {opts.map((o, k) => (
              <button key={o.t} className={`btn ${picked !== null ? (o.ok ? 'quiz-ok' : k === picked ? 'quiz-no' : '') : ''}`} onClick={() => pick(k)} disabled={picked !== null && !o.ok && k !== picked}>
                {o.t}
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <p className={opts[picked].ok ? 'ok-text' : 'error-text'}>{opts[picked].ok ? T('Oikein!') : T('Ei aivan.')}</p>
              {!opts[picked].ok && <p className="small">{opts[picked].why}</p>}
              <p className="small">{right.why}</p>
              <button className="btn primary" onClick={() => (setI(i + 1), setPicked(null))}>
                {i + 1 < items.length ? T('Seuraava') : T('Näytä tulos')}
              </button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- which is better

const BETTER_OPTS: { id: 'w' | 'draw' | 'b'; t: string }[] = [
  { id: 'w', t: T('Valkea voittaa') },
  { id: 'draw', t: T('Tasapeli') },
  { id: 'b', t: T('Musta voittaa') },
];

function BetterDrill() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const q = BETTER[i % BETTER.length];
  const key = `b:${i % BETTER.length}`;
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === q.answer;
    if (!(key in strategyProgress.get()) || ok) strategyProgress.set((o) => ({ ...o, [key]: ok }));
    logActivity('drill', 'strategia');
  };
  const stm = side(q.fen);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={q.fen} orientation="white" interactive={false} />
      </div>
      <div className="side-col">
        <Back to="strategia">{T('Strategia')}</Back>
        <Card title={T`Kumpi on parempi? · ${(i % BETTER.length) + 1}/${BETTER.length}`}>
          <p>{stm === 'w' ? T('Valkea') : T('Musta')} {T('siirtää. Miten peli päättyy parhaalla pelillä?')}</p>
          <div className="quiz-opts three">
            {BETTER_OPTS.map((o) => (
              <button key={o.id} className={`btn ${picked ? (o.id === q.answer ? 'quiz-ok' : o.id === picked ? 'quiz-no' : '') : ''}`} onClick={() => pick(o.id)} disabled={!!picked && o.id !== q.answer && o.id !== picked}>
                {o.t}
              </button>
            ))}
          </div>
          {picked && (
            <>
              <p className={picked === q.answer ? 'ok-text' : 'error-text'}>
                {picked === q.answer ? T('Oikein!') : T('Ei aivan.')} <strong>{q.theme}</strong>
              </p>
              <p className="small">{q.why}</p>
              <p className="muted small">{T('Tarkistettu tablebasesta.')}</p>
              <div className="row wrap">
                <button className="btn primary" onClick={() => (setI(i + 1), setPicked(null))}>
                  {T('Seuraava')}
                </button>
                <button className="btn" onClick={() => navigate(`pelaa?fen=${encodeURIComponent(q.fen)}&vari=${q.answer === 'b' ? 'b' : 'w'}`)}>
                  {T('Pelaa asema')}
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- own games

function useOwnGames() {
  const [g, setG] = useState<StoredGame[] | null>(null);
  useEffect(() => {
    loadAllGames(100).then(setG);
  }, []);
  return g;
}

function NoGames({ title }: { title: string }) {
  return (
    <div className="page narrow">
      <Back to="strategia">{T('Strategia')}</Back>
      <Card title={title}>
        <p>{T('Tämä harjoitus käyttää asemia omista analysoiduista peleistäsi. Analysoi ensin muutama peli.')}</p>
        <Go onClick={() => navigate('analyysi')}>{T('Analysoi peli')}</Go>
      </Card>
    </div>
  );
}

function ImproveDrill() {
  const games = useOwnGames();
  const spots = useMemo(() => (games ? shuffle(improveSpots(games)) : null), [games]);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<{ move: BoardMove; grade: 'best' | 'ok' | 'bad'; best: string; bestSan: string; mob: [number, number]; piece: string } | 'wait' | null>(null);
  if (!spots) return <Spinner text={T('Haetaan asemia…')} />;
  if (!spots.length) return <NoGames title={T('Paranna huonoin nappulasi')} />;
  const s: Spot = spots[i % spots.length];

  const onMove = async (m: BoardMove) => {
    if (res) return;
    setRes('wait');
    const before = await evalOnce(s.fen, 14);
    const after = before ? await evalOnce(m.fenAfter, 14) : null;
    if (!before?.bestmove || !after) return setRes(null);
    const loss = Math.max(0, winPct(before.lines[0].score, s.color) - winPct(after.lines[0].score, s.color));
    const c = new Chess(s.fen);
    const bm = before.bestmove;
    const bestSan = c.move({ from: bm.slice(0, 2), to: bm.slice(2, 4), promotion: bm[4] || undefined }).san;
    const piece = new Chess(s.fen).get(m.from as never)?.type ?? 'p';
    setRes({ move: m, grade: m.uci === bm ? 'best' : improveGrade(loss), best: bm, bestSan, mob: [mobility(s.fen, m.from), mobility(m.fenAfter, m.to)], piece });
    logActivity('drill', 'strategia');
  };
  const r = res && res !== 'wait' ? res : null;
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          key={i}
          fen={r ? r.move.fenAfter : s.fen}
          orientation={orient(s.color)}
          interactive={res ? false : s.color}
          onMove={onMove}
          lastMove={r ? [r.move.from, r.move.to] : null}
          arrows={r && r.grade !== 'best' ? uciArrow(r.best, ARROW_RGBA.green) : []}
        />
      </div>
      <div className="side-col">
        <Back to="strategia">{T('Strategia')}</Back>
        <Card title={T('Paranna huonoin nappulasi')}>
          <p>{T('Asema omasta pelistäsi. Mikä nappulasi tekee vähiten? Siirrä se parempaan paikkaan.')}</p>
          {res === 'wait' && <p className="muted">{T('Moottori arvioi…')}</p>}
          {r && (
            <>
              <p className={r.grade === 'bad' ? 'error-text' : 'ok-text'}>
                {r.grade === 'best' ? T('Paras siirto!') : r.grade === 'ok' ? T`${r.move.san} kelpaa.` : T`${r.move.san} heikentää asemaa.`}
              </p>
              {r.piece !== 'p' && r.piece !== 'k' && (
                <p className="small">
                  {T`${PIECE_FI[r.piece][0].toUpperCase() + PIECE_FI[r.piece].slice(1)}: ${r.mob[0]} → ${r.mob[1]} ruutua liikkumatilaa.`}
                </p>
              )}
              {r.grade !== 'best' && <p className="small">{T`Moottorin paras: ${r.bestSan} (vihreä nuoli).`}</p>}
              <div className="row wrap">
                <button className="btn primary" onClick={() => (setI(i + 1), setRes(null))}>
                  {T('Seuraava')}
                </button>
                {r.grade !== 'best' && (
                  <button className="btn" onClick={() => setRes(null)}>
                    {T('Yritä uudelleen')}
                  </button>
                )}
                <button className="btn ghost small" onClick={() => navigate(`peli/${s.gameId}?siirto=${s.ply}`)}>
                  {T('Avaa pelissä')}
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function TradeDrill() {
  const games = useOwnGames();
  const spots = useMemo(() => (games ? shuffle(tradeSpots(games)) : null), [games]);
  const [start, setStart] = useState(0);
  const [q, setQ] = useState<{ k: number; s: TradeSpot; answer: 'yes' | 'no'; wpBest: number; wpTrade: number; bestSan: string; best: string } | null>(null);
  const [picked, setPicked] = useState<'yes' | 'no' | null>(null);
  const [none, setNone] = useState(false);

  // find the next position where the answer is clear
  useEffect(() => {
    if (!spots?.length) return;
    let live = true;
    (async () => {
      for (let k = start, tries = 0; tries < 8 && k < start + spots.length; k++, tries++) {
        const s = spots[k % spots.length];
        const before = await evalOnce(s.fen, 13);
        if (!live) return;
        const c = new Chess(s.fen);
        const mv = c.move({ from: s.uci.slice(0, 2), to: s.uci.slice(2, 4) });
        const after = before?.bestmove ? await evalOnce(c.fen(), 13) : null;
        if (!live) return;
        if (!before?.bestmove || !after) continue;
        const wpBest = winPct(before.lines[0].score, s.color);
        const wpTrade = winPct(after.lines[0].score, s.color);
        const answer = tradeVerdict(wpBest - wpTrade);
        if (!answer) continue;
        const bm = before.bestmove;
        const bestSan = new Chess(s.fen).move({ from: bm.slice(0, 2), to: bm.slice(2, 4), promotion: bm[4] || undefined }).san;
        setQ({ k, s: { ...s, san: mv.san }, answer, wpBest, wpTrade, bestSan, best: bm });
        return;
      }
      if (live) setNone(true);
    })();
    return () => {
      live = false;
    };
  }, [spots, start]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!spots) return <Spinner text={T('Haetaan asemia…')} />;
  if (!spots.length) return <NoGames title={T('Vaihto vai ei?')} />;
  if (none && !q) return <NoGames title={T('Vaihto vai ei?')} />;
  if (!q) return <Spinner text={T('Etsitään selvää asemaa…')} />;
  const ok = picked === q.answer;
  const pick = (a: 'yes' | 'no') => {
    if (picked) return;
    setPicked(a);
    logActivity('drill', 'strategia');
  };
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          key={q.s.fen}
          fen={q.s.fen}
          orientation={orient(q.s.color)}
          interactive={false}
          arrows={[...uciArrow(q.s.uci, ARROW_RGBA.blue), ...(picked && q.answer === 'no' ? uciArrow(q.best, ARROW_RGBA.green) : [])]}
        />
      </div>
      <div className="side-col">
        <Back to="strategia">{T('Strategia')}</Back>
        <Card title={T('Vaihto vai ei?')}>
          <p>
            {T('Asema omasta pelistäsi. Kannattaako vaihtaa:')} <strong>{q.s.san}</strong> {T('(sininen nuoli)?')}
          </p>
          <div className="quiz-opts">
            {(['yes', 'no'] as const).map((a) => (
              <button key={a} className={`btn ${picked ? (a === q.answer ? 'quiz-ok' : a === picked ? 'quiz-no' : '') : ''}`} onClick={() => pick(a)} disabled={!!picked && a !== q.answer && a !== picked}>
                {a === 'yes' ? T('Vaihda') : T('Älä vaihda')}
              </button>
            ))}
          </div>
          {picked && (
            <>
              <p className={ok ? 'ok-text' : 'error-text'}>{ok ? T('Oikein!') : T('Ei aivan.')}</p>
              <p className="small">
                {q.answer === 'yes'
                  ? T`${q.s.san} pitää aseman: voittomahdollisuus ${Math.round(q.wpTrade)} % (paras ${Math.round(q.wpBest)} %).`
                  : T`${q.s.san} pudottaa voittomahdollisuuden ${Math.round(q.wpBest)} % → ${Math.round(q.wpTrade)} %. Parempi oli ${q.bestSan} (vihreä nuoli).`}
              </p>
              <div className="row wrap">
                <button className="btn primary" onClick={() => (setPicked(null), setNone(false), setQ(null), setStart(q.k + 1))}>
                  {T('Seuraava')}
                </button>
                <button className="btn ghost small" onClick={() => navigate(`peli/${q.s.gameId}?siirto=${q.s.ply}`)}>
                  {T('Avaa pelissä')}
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
