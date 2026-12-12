// "Säännöt": general chess rules, how often you break each, and your own examples.
import { Gloss } from '../components/Gloss';
import { useMemo } from 'react';
import { MiniBoard } from '../components/Board';
import { Back, Card, Go, HubItem, PageHead, Spinner } from '../components/ui';
import { RULES, RULE_CATS, ruleById, type Rule } from '../data/principles';
import { navigate } from '../lib/router';
import { WINDOW, perGame, rateLine, ruleHits, ruleRates } from '../lib/ruleStats';
import { useProfile } from '../lib/useProfile';

export function Rules({ id }: { id?: string }) {
  const r = id ? ruleById(id) : undefined;
  return r ? <RulePage r={r} /> : <RuleList />;
}

function RuleList() {
  const data = useProfile();
  const rates = useMemo(() => new Map((data ? ruleRates(data.games) : []).map((x) => [x.id, x])), [data]);
  if (!data) return <Spinner text="Ladataan pelejä…" />;
  return (
    <div className="page narrow">
      <Back to="harjoittele">Harjoittele</Back>
      <PageHead title="Säännöt." grey="Mitä rikot useimmin." sub={`Luvut ovat viimeisistä ${WINDOW} pelistäsi. Ratsu tunnistaa säännön analyysin virheistä.`} />
      {!data.games.some((g) => g.summary.userColor) && (
        <Card>
          <div className="empty-state">
            <p className="muted">Luvut tulevat, kun analysoit omia pelejäsi.</p>
            <button className="btn" onClick={() => navigate('analyysi')}>Analysoi peli</button>
          </div>
        </Card>
      )}
      {RULE_CATS.map((c) => (
        <Card key={c.id} title={c.title}>
          {RULES.filter((x) => x.cat === c.id).map((x) => {
            const rt = rates.get(x.id);
            return (
              <HubItem
                key={x.id}
                title={x.rule}
                sub={rt?.now ? rateLine(rt) : rt?.before ? `Ei viime peleissä (ennen ${perGame(rt.before, rt.beforeGames)} per peli)` : 'Ei omissa peleissä'}
                onClick={() => navigate(`saannot/${x.id}`)}
              />
            );
          })}
        </Card>
      ))}
    </div>
  );
}

function RulePage({ r }: { r: Rule }) {
  const data = useProfile();
  const hits = useMemo(() => (data ? ruleHits(data.games).filter((h) => h.id === r.id) : []), [data, r.id]);
  const rate = useMemo(() => (data ? ruleRates(data.games).find((x) => x.id === r.id) : undefined), [data, r.id]);
  const drills = data ? data.drills.filter((d) => d.move.p.rule?.id === r.id).length : 0;
  if (!data) return <Spinner text="Ladataan pelejä…" />;
  const color = (gameId: string) => data.games.find((g) => g.summary.id === gameId)?.summary.userColor;
  return (
    <div className="page narrow">
      <Back to="saannot">Säännöt</Back>
      <PageHead title={r.rule} />
      <Card className="dark">
        <p><Gloss>{r.why}</Gloss></p>
        <p className="rule-ask">Kysy ennen siirtoa: <strong>{r.ask}</strong></p>
        <div className="row wrap">
          {drills > 0 && <Go onClick={() => navigate(`kertaus?saanto=${r.id}`)}>Harjoittele omilla virheilläsi ({drills})</Go>}
          {r.practice && <button className="btn" onClick={() => navigate(r.practice!.to)}>{r.practice.label}</button>}
        </div>
      </Card>
      <Card title="Sinun peleissäsi">
        <p>
          {rate?.now ? rateLine(rate) : hits.length ? `Ei viimeisissä ${WINDOW} pelissä.` : 'Et ole rikkonut tätä sääntöä analysoiduissa peleissäsi.'}
        </p>
        {hits.length > 0 && (
          <div className="rule-ex">
            {hits.slice(0, 8).map((h) => (
              <button key={`${h.gameId}:${h.ply}`} className="rule-ex-i" onClick={() => navigate(`peli/${h.gameId}?siirto=${h.ply}`)}>
                <MiniBoard fen={h.fen} orientation={color(h.gameId) === 'b' ? 'black' : 'white'} />
                <span className="small">
                  <b>{Math.ceil(h.ply / 2)}{h.ply % 2 ? '.' : '…'} {h.san}</b> vs {h.opponent}
                </span>
                <span className="small muted">{h.text}</span>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
