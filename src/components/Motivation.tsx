import { useMemo, useState } from 'react';
import { activity, reviewDays } from '../lib/activity';
import { TYPE_INFO } from '../lib/mistakeTypes';
import { beforeAfter, bestStreak, everyNth, records, reviewStreak, weekChallenge } from '../lib/motivation';
import { puzzleStats } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { shareOrDownload } from '../lib/share';
import type { StoredGame } from '../lib/storage';
import { sprintBest } from '../pages/Tactics';
import { Card, HubItem, Progress } from './ui';
import { T } from '../lib/i18n';

/** This week's challenge as one row. */
export function ChallengeItem() {
  const acts = activity.use();
  const days = reviewDays.use();
  const { c, from } = weekChallenge();
  const v = Math.min(c.goal, c.count(acts, days, from));
  return (
    <div className="hub-card challenge">
      <HubItem title={T`Viikkohaaste: ${c.title}`} sub={v >= c.goal ? T`Tehty! ${c.desc}` : `${c.desc} ${v}/${c.goal}`} onClick={() => navigate(c.to)} right={<span className="challenge-bar"><Progress value={v} max={c.goal} /></span>} />
    </div>
  );
}

/** Personal records in one card. */
export function RecordsCard() {
  const r = records.use();
  const ps = puzzleStats.use();
  const sprint = sprintBest.use();
  const days = reviewDays.use();
  const rows: [string, string][] = [
    [T('Kertausputki nyt'), `${reviewStreak(days)} pv`],
    [T('Pisin kertausputki'), `${bestStreak(days)} pv`],
    [T('Pisin voittoputki botteja vastaan'), String(r.winBest)],
    [T('Vahvin voitettu botti'), r.topBot ? `~${r.topBot}` : '–'],
    [T('Nopein matti alkuasemasta'), r.fastestMate ? `${r.fastestMate} siirtoa` : '–'],
    [T('Paras tehtäväryntäys'), String(ps.rushBest)],
    [T('Mattisprintti'), `${sprint} mattia`],
    [T('Paras taktiikkaluku'), String(ps.best)],
  ];
  return (
    <Card title={T('Ennätykset')}>
      <dl className="records">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** "Kuukausi sitten … nyt …" with a picture to share. */
export function BeforeAfterCard({ games }: { games: StoredGame[] }) {
  const ba = useMemo(() => beforeAfter(games), [games]);
  const [busy, setBusy] = useState(false);
  if (!ba) return null;
  const info = TYPE_INFO[ba.type];
  const text = T`Kuukausi sitten: ${info.did.toLowerCase()} ${everyNth(ba.was)}. Nyt: ${everyNth(ba.now)}.`;
  const share = async () => {
    setBusy(true);
    try {
      const blob = await beforeAfterImage(info.title, everyNth(ba.was), everyNth(ba.now));
      await shareOrDownload(new File([blob], 'ratsu-ennen-nyt.png', { type: 'image/png' }), 'Ratsu');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title={T('Ennen ja nyt')}>
      <p>{text}</p>
      <p className="muted small">
        {T`${ba.games[0]} peliä kuukausi sitten, ${ba.games[1]} peliä viimeisen 30 päivän aikana.`}
      </p>
      <button className="btn" onClick={share} disabled={busy}>
        {T('Jaa kuvana')}
      </button>
    </Card>
  );
}

async function beforeAfterImage(title: string, was: string, now: string): Promise<Blob> {
  await document.fonts.load('700 40px Geist').catch(() => undefined);
  const S = 1080;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d')!;
  const font = (w: number, px: number) => `${w} ${px}px Geist, system-ui, sans-serif`;
  x.fillStyle = '#171615';
  x.fillRect(0, 0, S, S);
  x.fillStyle = '#e9501f';
  x.beginPath();
  x.arc(S, 0, 260, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#fff';
  x.font = font(700, 54);
  x.fillText('Ratsu', 72, 120);
  x.fillStyle = '#a7a39e';
  x.font = font(500, 30);
  x.fillText(T('Ennen ja nyt'), 72, 166);
  x.fillStyle = '#fff';
  x.font = font(700, 64);
  x.fillText(title, 72, 330);
  const box = (y: number, label: string, v: string, hi: boolean) => {
    x.fillStyle = hi ? '#fff' : '#3a3836';
    x.beginPath();
    x.roundRect(72, y, S - 144, 220, 32);
    x.fill();
    x.fillStyle = hi ? '#6b6661' : '#a7a39e';
    x.font = font(500, 30);
    x.fillText(label, 112, y + 66);
    x.fillStyle = hi ? '#171615' : '#fff';
    x.font = font(700, 76);
    x.fillText(v, 112, y + 166);
  };
  box(400, T('Kuukausi sitten'), was, false);
  box(660, T('Nyt'), now, true);
  x.fillStyle = '#a7a39e';
  x.font = font(500, 26);
  x.fillText(T('Omista analysoiduista peleistä'), 72, S - 64);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), 'image/png'));
}
