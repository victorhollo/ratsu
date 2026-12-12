import { useEffect, useMemo, useState } from 'react';
import { Board, uciArrow, type BoardMove } from '../components/Board';
import { Back, Card, Go, PageHead, Spinner } from '../components/ui';
import { CLS_INFO } from '../lib/analysis';
import { fiOpeningName } from '../lib/openings';
import { navigate } from '../lib/router';
import { createLocalStore, loadGame, shortDate, useGameIndex, type StoredGame } from '../lib/storage';
import { T } from '../lib/i18n';

export const guessStats = createLocalStore<{ pts: number; max: number; moves: number }>('ratsu.guess', { pts: 0, max: 0, moves: 0 });

/** Guess the move: replay your own game and find a better move than you did, scored against the engine. */
export function Guess({ id }: { id?: string }) {
  const games = useGameIndex().filter((g) => g.userColor);
  const [gid, setGid] = useState(id ?? '');
  useEffect(() => {
    if (!gid && games.length) setGid(games[0].id);
  }, [games.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!games.length)
    return (
      <div className="page narrow">
        <Back to="harjoittele">{T('Harjoittele')}</Back>
        <PageHead title={T('Arvaa siirto.')} grey={T('Pelaa omat pelisi uudelleen.')} />
        <Card title={T('Ei omia pelejä')}>
          <p className="small">{T('Analysoi ensin omia pelejäsi. Lisää käyttäjätunnus asetuksiin, jotta Ratsu tietää, kummalla värillä pelasit.')}</p>
          <Go onClick={() => navigate('analyysi')}>{T('Analysoi pelejä')}</Go>
        </Card>
      </div>
    );
  if (!gid) return <Spinner text={T('Ladataan…')} />;
  const other = () => {
    const rest = games.filter((g) => g.id !== gid);
    if (rest.length) setGid(rest[Math.floor(Math.random() * rest.length)].id);
  };
  return <Round key={gid} id={gid} onOther={games.length > 1 ? other : undefined} />;
}

function Round({ id, onOther }: { id: string; onOther?: () => void }) {
  const [g, setG] = useState<StoredGame | null | undefined>(undefined);
  const [i, setI] = useState(0);
  const [pts, setPts] = useState(0);
  const [answer, setAnswer] = useState<{ uci: string; got: number; text: string } | null>(null);
  useEffect(() => {
    loadGame(id).then((x) => setG(x ?? null));
  }, [id]);
  const me = g?.summary.userColor;
  const plies = useMemo(() => (g && me ? g.analysis.plies.filter((p) => p.color === me && p.cls !== 'book' && p.cls !== 'forced' && p.bestUci) : []), [g, me]);

  if (g === undefined) return <Spinner text={T('Ladataan peliä…')} />;
  if (!g || !plies.length) return <div className="page"><Card title={T('Tässä pelissä ei ole arvattavia siirtoja')}>{onOther ? <Go onClick={onOther}>{T('Toinen peli')}</Go> : null}</Card></div>;
  const done = i >= plies.length;
  const p = plies[Math.min(i, plies.length - 1)];
  const prev = g.analysis.plies[p.ply - 2];
  const opp = me === 'w' ? g.summary.black : g.summary.white;

  const onMove = (m: BoardMove) => {
    if (answer) return;
    const lines = g.analysis.positions[p.ply - 1]?.lines ?? [];
    const rank = lines.findIndex((l) => l.pv[0] === m.uci);
    const got = m.uci === p.bestUci || rank === 0 ? 3 : rank > 0 ? 2 : m.uci === p.uci ? 1 : 0;
    const text = got === 3 ? T('Paras siirto!') : got === 2 ? T('Hyvä siirto – koneen kärkivaihtoehtoja.') : got === 1 ? T('Sama kuin pelissä.') : T('Ei koneen valinta.');
    setAnswer({ uci: m.uci, got, text });
    setPts((x) => x + got);
    guessStats.set((s) => ({ pts: s.pts + got, max: s.max + 3, moves: s.moves + 1 }));
  };
  const next = () => {
    setAnswer(null);
    setI(i + 1);
  };
  const arrows = answer
    ? [
        ...(answer.got < 2 && answer.uci !== p.uci ? uciArrow(answer.uci, 'rgba(214,58,46,0.85)') : []),
        ...(p.uci !== p.bestUci ? uciArrow(p.uci, 'rgba(233, 140, 31, 0.85)') : []),
        ...uciArrow(p.bestUci, 'rgb(62, 138, 48)'),
      ]
    : [];
  const pct = Math.round((pts / Math.max(1, 3 * Math.min(i + (answer ? 1 : 0), plies.length))) * 100);
  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board
          fen={p.fenBefore}
          orientation={me === 'w' ? 'white' : 'black'}
          interactive={answer || done ? false : me}
          onMove={onMove}
          lastMove={prev ? [prev.uci.slice(0, 2), prev.uci.slice(2, 4)] : null}
          arrows={arrows}
        />
      </div>
      <div className="side-col">
        <Back to="harjoittele">{T('Harjoittele')}</Back>
        <PageHead title={T('Arvaa siirto.')} grey={T`Vastaan ${opp}${g.summary.date ? `, ${shortDate(g.summary.date)}` : ''}`} />
        {done ? (
          <Card title={T`Valmis · ${pts}/${plies.length * 3} pistettä`}>
            <p className="small">{T`Löysit ${pct} % koneen pisteistä. Paras siirto 3 p, hyvä 2 p, sama kuin pelissä 1 p.`}</p>
            <div className="row wrap">
              <button className="btn primary" onClick={() => navigate(`peli/${id}`)}>{T('Avaa arvio')}</button>
              {onOther && <button className="btn" onClick={onOther}>{T('Toinen peli')}</button>}
            </div>
          </Card>
        ) : (
          <Card title={answer ? answer.text : T`Siirto ${Math.ceil(p.ply / 2)} · mitä pelaisit?`} actions={<span className="muted small">{i + 1}/{plies.length}</span>}>
            {answer ? (
              <>
                <p className="small">
                  {T('Kone:')} <strong>{p.bestSan}</strong>
                  {p.uci !== p.bestUci && <> {T('· pelissä:')} <strong>{p.san}</strong> <span style={{ color: CLS_INFO[p.cls].color }}>({CLS_INFO[p.cls].label.toLowerCase()})</span></>}
                </p>
                <button className="btn primary" onClick={next}>{i + 1 < plies.length ? T('Seuraava siirto') : T('Näytä tulos')}</button>
              </>
            ) : (
              <p className="small">{T('Tee siirto laudalla. Vihreä nuoli näyttää koneen siirron, oranssi omasi pelissä.')}</p>
            )}
            <p className="muted small">{pts} {T('pistettä')}{i > 0 || answer ? ` · ${pct} %` : ''}{p.opening ? ` · ${fiOpeningName(p.opening)}` : ''}</p>
          </Card>
        )}
        {onOther && !done && <button className="btn ghost" onClick={onOther}>{T('Toinen peli')}</button>}
      </div>
    </div>
  );
}
