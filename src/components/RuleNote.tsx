// "Rikottu sääntö": the rule a move broke, and the game's debrief of broken rules.
import { ruleById } from '../data/principles';
import type { GameAnalysis, PlyAnalysis } from '../lib/analysis';
import { navigate } from '../lib/router';
import { earlierGames } from '../lib/ruleStats';
import type { StoredGame } from '../lib/storage';
import { Card } from './ui';
import { T } from '../lib/i18n';

const times = (n: number) => (n === 1 ? T('1 aiemmassa pelissä') : T`${n} aiemmassa pelissä`);

/** Under the move explanation: the broken rule, what happened, and whether it has happened before. `brief`: the rule only. */
export function RuleNote({ p, g, games, brief }: { p: PlyAnalysis; g: StoredGame; games?: StoredGame[]; brief?: boolean }) {
  const r = p.rule && ruleById(p.rule.id);
  if (!p.rule || !r) return null;
  const n = games ? earlierGames(games, r.id, g) : 0;
  return (
    <div className="rule-note">
      <div className="rule-label">{T('Rikottu sääntö')}</div>
      <div className="rule-head">
        <strong>{r.rule}</strong>
        <button className="btn small" onClick={() => navigate(`saannot/${r.id}`)}>{T('Lue sääntö')}</button>
      </div>
      {!brief && <p className="small">{p.rule.text}</p>}
      {n > 0 && <p className="small rule-repeat">{T`Sama sääntö rikkoutui myös ${times(n)}.`}</p>}
    </div>
  );
}

/** After the game: every rule you broke, grouped, with the first case one click away. */
export function RuleDebrief({ a, me, g, games, onMoment }: { a: GameAnalysis; me: 'w' | 'b'; g: StoredGame; games?: StoredGame[]; onMoment: (k: number) => void }) {
  const by = new Map<string, PlyAnalysis[]>();
  for (const p of a.plies) if (p.color === me && p.rule && ruleById(p.rule.id)) by.set(p.rule.id, [...(by.get(p.rule.id) ?? []), p]);
  const list = [...by.entries()].sort((x, y) => y[1].reduce((s, p) => s + p.loss, 0) - x[1].reduce((s, p) => s + p.loss, 0));
  const worst = a.plies.filter((p) => p.color === me && (p.cls === 'blunder' || p.cls === 'mistake' || p.cls === 'miss')).sort((x, y) => y.loss - x.loss)[0];
  const wr = worst?.rule && ruleById(worst.rule.id);
  return (
    <>
    {worst && (
      <Card title={T('Tämän pelin tärkein opetus')}>
        <p>
          {T('Suurin virhe:')} <b>{Math.ceil(worst.ply / 2)}{worst.color === 'w' ? '.' : '...'} {worst.san}</b>{T(', voittomahdollisuudet −')}{Math.round(worst.loss)} %.
        </p>
        {wr && <p className="small">{T('Sääntö:')} <b>{wr.rule}</b></p>}
        <div className="row wrap">
          <button className="btn primary" onClick={() => navigate(`kertaus?peli=${g.summary.id}`)}>{T('Harjoittele tätä (3 tehtävää)')}</button>
          <button className="btn" onClick={() => onMoment(worst.ply)}>{T('Näytä siirto')}</button>
        </div>
      </Card>
    )}
    <Card title={T('Rikotut säännöt')}>
      {!list.length ? (
        <p className="small">{T('Et rikkonut tässä pelissä yhtään sääntöä, jonka Ratsu tunnistaa.')}</p>
      ) : (
        <div className="km-list">
          {list.map(([id, ps]) => {
            const r = ruleById(id)!;
            const n = games ? earlierGames(games, id, g) : 0;
            return (
              <button key={id} className="km" onClick={() => onMoment(ps[0].ply)}>
                <span className="t">
                  {r.rule}
                  {ps.length > 1 && <span className="muted"> {T`· ${ps.length} kertaa`}</span>}
                  <small>
                    {ps.map((p) => p.san).join(', ')}
                    {n > 0 && <span className="rule-repeat"> {T`· myös ${times(n)}`}</span>}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
    </>
  );
}
