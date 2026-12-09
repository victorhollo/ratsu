import { useMemo, useState } from 'react';
import { Card, PageHead } from '../components/ui';
import { courseById } from '../data/openingCourses';
import { courseForOpening } from '../lib/coach';
import { navigate } from '../lib/router';
import { n1, shortDate, useGameIndex, type GameSummary } from '../lib/storage';

interface Row {
  name: string;
  games: GameSummary[];
  w: number;
  d: number;
  l: number;
  acc: number;
}

const family = (o?: string) => (o ? o.split(':')[0].trim() : 'Tuntematon avaus');

function outcome(g: GameSummary): 'w' | 'd' | 'l' | null {
  if (g.result === '1/2-1/2') return 'd';
  if (g.result === '1-0') return g.userColor === 'w' ? 'w' : 'l';
  if (g.result === '0-1') return g.userColor === 'b' ? 'w' : 'l';
  return null;
}

function rows(list: GameSummary[]): Row[] {
  const m = new Map<string, Row>();
  for (const g of list) {
    const k = family(g.opening);
    const r = m.get(k) ?? { name: k, games: [], w: 0, d: 0, l: 0, acc: 0 };
    r.games.push(g);
    const o = outcome(g);
    if (o) r[o]++;
    r.acc += g.userColor === 'w' ? g.accW : g.accB;
    m.set(k, r);
  }
  return [...m.values()].map((r) => ({ ...r, acc: r.acc / r.games.length })).sort((a, b) => b.games.length - a.games.length);
}

/** The user's own repertoire, built from their analysed games. */
export function Repertoire() {
  const idx = useGameIndex();
  const [side, setSide] = useState<'w' | 'b'>('w');
  const [open, setOpen] = useState<string | null>(null);
  const mine = useMemo(() => idx.filter((g) => g.userColor), [idx]);
  const list = useMemo(() => rows(mine.filter((g) => g.userColor === side)), [mine, side]);
  return (
    <div className="page">
      <PageHead title="Repertuaari." grey="Mitä oikeasti pelaat." sub="Avauksesi omista analysoiduista peleistäsi." art="pawns" />
      <div className="row wrap rep-top">
        <div className="seg">
          <button className={side === 'w' ? 'on' : ''} onClick={() => setSide('w')}>Valkeilla</button>
          <button className={side === 'b' ? 'on' : ''} onClick={() => setSide('b')}>Mustilla</button>
        </div>
        <button className="btn" onClick={() => navigate('avauspuu')}>Avauspuu</button>
        <button className="btn ghost" onClick={() => navigate('tilastot')}>Tilastot</button>
      </div>
      {!list.length ? (
        <Card title="Ei vielä pelejä">
          <p className="small">Analysoi pelejäsi, niin näet täällä avauksesi ja niiden tulokset.</p>
          <button className="btn primary" onClick={() => navigate('analyysi')}>Analysoi pelejä</button>
        </Card>
      ) : (
        <Card>
          <div className="rep-list">
            {list.map((r) => {
              const n = r.w + r.d + r.l;
              const pct = n ? Math.round(((r.w + r.d / 2) / n) * 100) : 0;
              const cid = courseForOpening(r.name);
              const on = open === r.name;
              return (
                <div key={r.name} className={`rep ${on ? 'on' : ''}`}>
                  <button className="rep-row" onClick={() => setOpen(on ? null : r.name)} aria-expanded={on}>
                    <span className="rep-name">
                      <strong>{r.name}</strong>
                      <span className="muted small">
                        {r.games.length} {r.games.length === 1 ? 'peli' : 'peliä'} · +{r.w} ={r.d} −{r.l} · tarkkuus {n1(r.acc)}
                      </span>
                    </span>
                    <span className={`rep-pct ${pct >= 55 ? 'good' : pct < 45 ? 'bad' : ''}`}>{pct} %</span>
                  </button>
                  <div className="rep-bar" aria-hidden>
                    <i className="w" style={{ flex: r.w }} />
                    <i className="d" style={{ flex: r.d }} />
                    <i className="l" style={{ flex: r.l }} />
                  </div>
                  {on && (
                    <div className="rep-games">
                      {cid && (
                        <button className="chip on" onClick={() => navigate(`avaukset/${cid}`)}>Kurssi: {courseById(cid)?.name}</button>
                      )}
                      {r.games.map((g) => (
                        <a key={g.id} className="rep-game" href={`#/peli/${g.id}`}>
                          <span>{g.white} – {g.black}</span>
                          <span className="muted small">
                            {g.result} · {g.opening?.split(':')[1]?.trim() || 'pääjatko'}{g.date ? ` · ${shortDate(g.date)}` : ''}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
