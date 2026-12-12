import { useState } from 'react';
import { Gloss } from '../components/Gloss';
import { Board, type BoardMove } from '../components/Board';
import { Back, Card, Go, HubItem, Milestone, PageHead, Progress } from '../components/ui';
import { BASICS, answers, basicsDone, nextBasic, type BasicLesson } from '../data/basics';
import { logActivity } from '../lib/activity';
import { navigate } from '../lib/router';
import { playMoveSound } from '../lib/sound';
import { buzz } from '../lib/haptic';
import { basicsStore } from '../data/campaign';
import { T } from '../lib/i18n';

/** "Perusteet": the list, or one lesson. */
export function Basics({ id }: { id?: string }) {
  const l = BASICS.find((x) => x.id === id);
  return l ? <BasicPage key={l.id} l={l} /> : <BasicList />;
}

function BasicList() {
  const p = basicsStore.use();
  const done = basicsDone(p);
  return (
    <div className="page narrow">
      <Back to="kampanja">{T('Tie mestariksi')}</Back>
      <PageHead title={T('Perusteet.')} grey={T('Shakin säännöt laudalla.')} />
      <Card>
        <Progress value={done} max={BASICS.length} label={T`${done}/${BASICS.length} oppituntia`} />
      </Card>
      <Card>
        {BASICS.map((l, i) => (
          <HubItem key={l.id} title={`${i + 1}. ${l.title}`} sub={p[l.id] ? T('Tehty') : T('3 tehtävää')} onClick={() => navigate(`perusteet/${l.id}`)} />
        ))}
      </Card>
    </div>
  );
}

function BasicPage({ l }: { l: BasicLesson }) {
  const [n, setN] = useState(0);
  const [fen, setFen] = useState(l.tasks[0].fen);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [res, setRes] = useState<'ok' | 'miss' | null>(null);
  const t = l.tasks[n];
  const done = n >= l.tasks.length;
  const after = nextBasic({ ...basicsStore.get(), [l.id]: true });
  const i = BASICS.indexOf(l);

  const onMove = (m: BoardMove) => {
    if (answers(t, m.san)) {
      setFen(m.fenAfter);
      setLast([m.from, m.to]);
      setRes('ok');
      playMoveSound('success');
      buzz('ok');
    } else {
      setRes('miss');
      playMoveSound('error');
    }
  };
  const next = () => {
    const k = n + 1;
    setN(k);
    setRes(null);
    setLast(null);
    if (k < l.tasks.length) setFen(l.tasks[k].fen);
    else {
      basicsStore.set((p) => ({ ...p, [l.id]: true }));
      logActivity('drill', 'perusteet');
    }
  };

  return (
    <div className="analysis-layout">
      <div className="board-col">
        <Board fen={fen} interactive={res === 'ok' || done ? false : 'w'} onMove={onMove} lastMove={last} />
      </div>
      <div className="side-col">
        <Back to="perusteet">{T('Perusteet')}</Back>
        <Card title={`${i + 1}. ${l.title}`}>
          <ul>
            {l.points.map((x) => <li key={x}><Gloss>{x}</Gloss></li>)}
          </ul>
        </Card>
        <Card className="dark" title={done ? T('Valmis') : T`Tehtävä ${n + 1}/${l.tasks.length}`}>
          {done ? (
            <>
              {after ? <p>{T('Oppitunti tehty.')}</p> : <Milestone big={`${BASICS.length}/${BASICS.length}`} text={T('Perusteet osaat nyt.')} />}
              {after ? <Go onClick={() => navigate(`perusteet/${after.id}`)}>{T`Seuraava: ${after.title}`}</Go> : <Go onClick={() => navigate('kampanja')}>{T('Tie mestariksi')}</Go>}
            </>
          ) : (
            <>
              <p>{t.q}</p>
              {res === 'ok' && <p className="ok-text">{T('Oikein.')}</p>}
              {res === 'miss' && <p className="muted">{T`Ei aivan. ${t.hint}`}</p>}
              {res === 'ok' && <Go onClick={next}>{n + 1 < l.tasks.length ? T('Seuraava tehtävä') : T('Valmis')}</Go>}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
