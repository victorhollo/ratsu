import { useEffect, useState } from 'react';
import { Back, Card, Go, PageHead, Spinner } from '../components/ui';
import { WeekCard } from '../components/WeekCard';
import { BeforeAfterCard } from '../components/Motivation';
import { navigate } from '../lib/router';
import { loadAllGames, n1, type StoredGame } from '../lib/storage';
import { T } from '../lib/i18n';

type R = 'w' | 'd' | 'l';
export function userResult(result: string, me: 'w' | 'b'): R | null {
  if (result === '1/2-1/2') return 'd';
  if (result === '1-0') return me === 'w' ? 'w' : 'l';
  if (result === '0-1') return me === 'b' ? 'w' : 'l';
  return null;
}
const tag = (pgn: string, k: string) => pgn.match(new RegExp(`\\[${k} "([^"]*)"\\]`))?.[1];

/** When the game started, in local time: UTC tags first (Lichess and Chess.com both have them). */
function startTime(g: StoredGame): Date | null {
  const ud = tag(g.pgn, 'UTCDate'), ut = tag(g.pgn, 'UTCTime');
  if (ud && ut) {
    const d = new Date(`${ud.replace(/\./g, '-')}T${ut}Z`);
    if (!isNaN(+d)) return d;
  }
  const d = tag(g.pgn, 'Date'), t = tag(g.pgn, 'StartTime');
  if (d && !d.includes('?')) {
    const x = new Date(`${d.replace(/\./g, '-')}T${t && /^\d\d:\d\d/.test(t) ? t : '12:00:00'}`);
    if (!isNaN(+x)) return t ? x : null;
  }
  return null;
}
function speed(tc?: string): string | null {
  const m = tc?.match(/^(\d+)(?:\+(\d+))?/);
  if (!m) return null;
  const est = +m[1] + 40 * +(m[2] ?? 0);
  return est < 180 ? T('Bullet') : est < 480 ? T('Blitz') : est < 1500 ? T('Rapid') : T('Klassinen');
}
const DAYS = [T('Su'), T('Ma'), T('Ti'), T('Ke'), T('To'), T('Pe'), T('La')];
const HOURS = [
  [T('Yö (0–6)'), 0, 6],
  [T('Aamu (6–12)'), 6, 12],
  [T('Iltapäivä (12–18)'), 12, 18],
  [T('Ilta (18–24)'), 18, 24],
] as const;

interface Bucket { label: string; w: number; d: number; l: number }
function group(rows: { r: R; keys: (string | null)[] }[], idx: number, order: string[]): Bucket[] {
  const m = new Map<string, Bucket>(order.map((k) => [k, { label: k, w: 0, d: 0, l: 0 }]));
  for (const x of rows) {
    const k = x.keys[idx];
    if (k && m.has(k)) m.get(k)![x.r]++;
  }
  return [...m.values()].filter((b) => b.w + b.d + b.l > 0);
}

function Rows({ items }: { items: Bucket[] }) {
  if (!items.length) return <p className="muted small">{T('Ei tietoa.')}</p>;
  const best = items.length > 1 ? items.reduce((a, b) => ((b.w + b.d / 2) / (b.w + b.d + b.l) > (a.w + a.d / 2) / (a.w + a.d + a.l) ? b : a)) : null;
  return (
    <div className="stat-rows">
      {items.map((b) => {
        const n = b.w + b.d + b.l;
        const pct = Math.round(((b.w + b.d / 2) / n) * 100);
        return (
          <div key={b.label} className="stat-row">
            <span className="stat-l">{b.label}{best === b && n >= 3 ? ' ★' : ''}</span>
            <span className="rep-bar stat-bar">
              <i className="w" style={{ flex: b.w }} />
              <i className="d" style={{ flex: b.d }} />
              <i className="l" style={{ flex: b.l }} />
            </span>
            <span className={`rep-pct ${pct >= 55 ? 'good' : pct < 45 ? 'bad' : ''}`}>{pct} %</span>
            <span className="muted small stat-n">{n}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Results by colour, speed, weekday, time of day and game length, plus accuracy by phase. */
export function Stats() {
  const [games, setGames] = useState<StoredGame[] | null>(null);
  useEffect(() => {
    loadAllGames(300).then((gs) => setGames(gs.filter((g) => g.summary.userColor)));
  }, []);
  if (!games) return <Spinner text={T('Lasketaan tilastoja…')} />;
  if (!games.length)
    return (
      <div className="page narrow">
        <Back to="analyysi">{T('Pelit')}</Back>
        <PageHead title={T('Tilastot.')} grey={T('Milloin pelaat parhaiten?')} />
        <Card title={T('Ei omia pelejä')}>
          <p className="small">{T('Analysoi omia pelejäsi ja lisää käyttäjätunnus asetuksiin.')}</p>
          <Go onClick={() => navigate('analyysi')}>{T('Analysoi pelejä')}</Go>
        </Card>
      </div>
    );

  const rows: { r: R; keys: (string | null)[] }[] = [];
  const phase = { opening: [0, 0], middlegame: [0, 0], endgame: [0, 0] };
  for (const g of games) {
    const me = g.summary.userColor!;
    const r = userResult(g.summary.result, me);
    for (const p of g.analysis.plies) if (p.color === me) (phase[p.phase][0] += p.accuracy), phase[p.phase][1]++;
    if (!r) continue;
    const t = startTime(g);
    const moves = Math.ceil(g.analysis.plies.length / 2);
    rows.push({
      r,
      keys: [
        me === 'w' ? T('Valkeilla') : T('Mustilla'),
        speed(g.analysis.meta.timeControl),
        t ? DAYS[t.getDay()] : null,
        t ? HOURS.find(([, a, b]) => t.getHours() >= a && t.getHours() < b)![0] : null,
        moves < 30 ? T('Alle 30 siirtoa') : moves <= 50 ? T('30–50 siirtoa') : T('Yli 50 siirtoa'),
      ],
    });
  }
  const all = group(rows.map((x) => ({ ...x, keys: [T('Kaikki')] })), 0, [T('Kaikki')])[0];
  const pctAll = all ? Math.round(((all.w + all.d / 2) / (all.w + all.d + all.l)) * 100) : 0;
  return (
    <div className="page">
      <Back to="analyysi">{T('Pelit')}</Back>
      <PageHead title={T('Tilastot.')} grey={T('Milloin pelaat parhaiten?')} sub={T`${games.length} omaa analysoitua peliä${all ? ` · +${all.w} =${all.d} −${all.l} · ${pctAll} %` : ''}`} />
      <div className="row wrap rep-top">
        <button className="btn" onClick={() => navigate('nerokkaat')}>{T('Nerokkaat siirtosi')}</button>
      </div>
      <WeekCard games={games} always />
      <BeforeAfterCard games={games} />
      <div className="stat-grid">
        <Card title={T('Väri')}><Rows items={group(rows, 0, [T('Valkeilla'), T('Mustilla')])} /></Card>
        <Card title={T('Aikamuoto')}><Rows items={group(rows, 1, [T('Bullet'), T('Blitz'), T('Rapid'), T('Klassinen')])} /></Card>
        <Card title={T('Kellonaika')}><Rows items={group(rows, 3, HOURS.map((h) => h[0]))} /></Card>
        <Card title={T('Viikonpäivä')}><Rows items={group(rows, 2, [1, 2, 3, 4, 5, 6, 0].map((i) => DAYS[i]))} /></Card>
        <Card title={T('Pelin pituus')}><Rows items={group(rows, 4, [T('Alle 30 siirtoa'), T('30–50 siirtoa'), T('Yli 50 siirtoa')])} /></Card>
        <Card title={T('Tarkkuus pelivaiheittain')}>
          <div className="stat-rows">
            {(['opening', 'middlegame', 'endgame'] as const).map((k) => {
              const [sum, n] = phase[k];
              const v = n ? sum / n : 0;
              return (
                <div key={k} className="stat-row">
                  <span className="stat-l">{{ opening: 'Avaus', middlegame: 'Keskipeli', endgame: 'Loppupeli' }[k]}</span>
                  <span className="rep-bar stat-bar"><i className="w" style={{ flex: v }} /><i style={{ flex: 100 - v }} /></span>
                  <span className="rep-pct">{n ? n1(v) : '–'}</span>
                  <span className="muted small stat-n">{n}</span>
                </div>
              );
            })}
          </div>
          <p className="muted small">{T('Siirtojen keskimääräinen tarkkuus. Numero oikealla on siirtojen määrä.')}</p>
        </Card>
      </div>
      <p className="muted small">{T('Palkki: voitot, tasapelit ja tappiot. Prosentti on pisteprosentti. ★ on paras.')}</p>
    </div>
  );
}
