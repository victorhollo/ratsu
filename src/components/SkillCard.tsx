import { runPlan } from '../lib/runPlan';
import { SKILL_INFO, weakest, type Skill, type SkillProfile } from '../lib/skills';
import { Icon } from './Icon';
import { Card } from './ui';
import { T } from '../lib/i18n';

const fmt = (n: number) => String(Math.round(n));
const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;

/** Where the player's level sits: the real rating when it is on the same scale, else the games' own estimate. */
const levelOf = (sp: SkillProfile) => (sp.comparable && sp.actual ? sp.actual : sp.overall);

function Verdict({ sp }: { sp: SkillProfile }) {
  if (!sp.actual) return <p className="sk-verdict">{T('Arvio perustuu pelkästään siirtojesi laatuun.')}</p>;
  if (!sp.comparable)
    return (
      <p className="sk-verdict">
        {T`${sp.actualLabel}-lukusi on ${sp.actual}. Se on eri asteikolla kuin tämä arvio, joten lukuja ei verrata suoraan.`}
      </p>
    );
  const d = sp.overall - sp.actual;
  const text =
    Math.abs(d) <= Math.max(sp.margin, 50)
      ? T('Siirtojesi laatu vastaa nykyistä lukuasi.')
      : d > 0
        ? T('Siirtojesi laatu on lukuasi parempi – nousuvaraa on.')
        : T('Siirtojesi laatu jää hieman lukusi alle.');
  return (
    <p className="sk-verdict">
      {sp.actualLabel} <b>{sp.actual}</b>. {text}
    </p>
  );
}

function Bar({ s, lo, hi, level }: { s: Skill; lo: number; hi: number; level: number }) {
  const x = (r: number) => `${(((Math.min(hi, Math.max(lo, r)) - lo) / (hi - lo)) * 100).toFixed(2)}%`;
  const diff = s.elo - level;
  const tone = s.low ? 'thin' : diff > Math.max(s.margin, 50) ? 'up' : diff < -Math.max(s.margin, 50) ? 'down' : 'even';
  return (
    <div className={`sk-bar ${tone}`} aria-hidden>
      <span className="sk-track" />
      <span className="sk-band" style={{ left: x(s.elo - s.margin), right: `calc(100% - ${x(s.elo + s.margin)})` }} />
      <span className="sk-level" style={{ left: x(level) }} />
      <span className="sk-dot" style={{ left: x(s.elo) }} />
    </div>
  );
}

export function SkillCard({ sp }: { sp: SkillProfile }) {
  const level = levelOf(sp);
  // the scale reaches 500 either side of the level, wider if an area needs it
  const ext = Math.max(500, ...sp.skills.map((s) => Math.abs(s.elo - level) + s.margin + 60));
  const lo = level - ext;
  const hi = level + ext;
  const focus = weakest(sp).find((s) => !s.low && s.elo < level - Math.max(s.margin, 50));

  return (
    <Card className="skill-card dark">
      <div className="sk-top">
        <div className="sk-head">
          <span className="sk-kicker">{T('Taitoprofiili')}</span>
          <div className="sk-big">
            <b>{sp.overall}</b>
            <span>± {Math.max(sp.margin, 50)}</span>
          </div>
          <span className="sk-sub">{T`Pelien taso · ${sp.games} peliä`}</span>
        </div>
        {sp.delta ? (
          <span className={`sk-trend ${sp.delta > 0 ? 'up' : 'down'}`}>
            <Icon name={sp.delta > 0 ? 'up' : 'down'} />
            {signed(sp.delta)}
            <small>{T('uusimmissa peleissä')}</small>
          </span>
        ) : sp.trend ? (
          <span className="sk-trend flat">
            {T('Tasainen')}
            <small>{T('ei selvää muutosta')}</small>
          </span>
        ) : null}
      </div>
      <Verdict sp={sp} />

      <div className="sk-rows" data-clip>
        <div className="sk-legend" aria-hidden>
          <span />
          <span className="sk-legend-bar">
            <span style={{ left: `${(((level - lo) / (hi - lo)) * 100).toFixed(2)}%` }}>{sp.comparable && sp.actual ? T('lukusi') : T('tasosi')}</span>
          </span>
          <span />
        </div>
        {sp.skills.map((s) => (
          <div key={s.key} className={`sk-row ${s.low ? 'low' : ''}`}>
            <div className="sk-name">
              <strong>{s.label}</strong>
              {s === focus && <em className="sk-tag focus">{T('Kehityskohde')}</em>}
              {s.low && <em className="sk-tag">{T('Vähän dataa')}</em>}
            </div>
            <Bar s={s} lo={lo} hi={hi} level={level} />
            <div className="sk-elo">
              <b>{fmt(s.elo)}</b>
              <small>± {s.margin}</small>
            </div>
            <div className="sk-detail">
              <span title={SKILL_INFO[s.key].what}>
                {s.value} <span className="muted">{T`· tasollasi tyypillisesti ${s.typical}`}</span>
              </span>
              {s.delta ? <span className={`sk-delta ${s.delta > 0 ? 'up' : 'down'}`}>{T`${signed(s.delta)} uusimmissa`}</span> : null}
              <button className="sk-act" onClick={() => runPlan(s.action)}>
                {s.actionLabel} <Icon name="chev" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <details className="sk-how">
        <summary>{T('Miten arvio lasketaan?')}</summary>
        <p>
          {T('Arvio perustuu siirtojesi laatuun')} <b>{T('tasaisissa asemissa')}</b> {T('(voittomahdollisuus 12–88 %). Kun peli on jo ratkennut, siirrot kertovat tasosta vähän. Jokaiselle osa-alueelle on mitattu, millainen tulos on tyypillinen eri tasoilla julkisissa Chess.com-peleissä (350 pelaajaa, tasot 100–2800), joten asteikko vastaa')} <b>{T('Chess.comin blitz- ja rapid-lukua')}</b>.
        </p>
        <p>
          {T('Yksittäisten pelien hajonta on suurta, siksi ± kertoo epävarmuuden. Kun pelejä on vähän, osa-alueen arvio painuu kohti')}
          {sp.comparable && sp.actual ? T(' nykyistä lukuasi') : T(' yleistasoasi')} {T('ja tarkentuu, kun analysoit lisää.')}
        </p>
        <p>
          {T('Loppupeliä ja ajankäyttöä ei arvioida Elona: niiden yhteyttä pelaajan tasoon ei löytynyt luotettavasti. Alle 600-tason pelejä aineistossa oli vähän, joten siellä arvio on epävarmempi ja jää helposti liian matalaksi.')}
        </p>
      </details>
    </Card>
  );
}
