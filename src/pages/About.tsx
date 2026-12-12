import { Back, Card, PageHead } from '../components/ui';
import { T } from '../lib/i18n';

const REPO = 'https://github.com/victorhollo/ratsu';

/** Licences and sources: Stockfish is GPLv3, so Ratsu is GPLv3 and the source is public. */
export function About() {
  const rows: [string, string][] = [
    ['Stockfish 19', 'GPLv3'],
    ['chess.js', 'BSD-2'],
    ['react-chessboard', 'MIT'],
    ['React', 'MIT'],
    ['idb-keyval', 'Apache 2.0'],
    [T('Lichessin tehtävät, avausnimet ja loppupelitaulukot'), 'CC0'],
    [T('Nappulat cburnett'), 'GPLv2+'],
    [T('Nappulat california, maestro ja staunty'), T('CC BY-NC-SA 4.0 (ei kaupalliseen käyttöön)')],
    [T('Fontti Geist'), 'SIL OFL 1.1'],
    [T('Siirtoäänet (Freesound: taure, JJTaynos)'), 'CC0'],
    [T('3D-nappulat (Poly Haven, Chess Set)'), 'CC0'],
  ];
  return (
    <div className="page narrow">
      <Back to="asetukset">{T('Asetukset')}</Back>
      <PageHead title={T('Tietoja.')} grey={T('Ilmainen ja avoin.')} />
      <Card className="dark" title={T('Ratsu')}>
        <p>{T('Ilmainen shakkisovellus, joka tekee harjoitukset omista peleistäsi. Ei mainoksia, ei tiliä, toimii ilman nettiä.')}</p>
        <p>{T('Lisenssi GPLv3: saat käyttää, muuttaa ja jakaa koodia vapaasti.')}</p>
        <a className="btn" href={REPO} target="_blank" rel="noreferrer">
          {T('Lähdekoodi GitHubissa')}
        </a>
      </Card>
      <Card title={T('Käytetyt osat')}>
        <ul>
          {rows.map(([a, b]) => (
            <li key={a}>
              {a} <span className="muted">· {b}</span>
            </li>
          ))}
        </ul>
        <p className="muted small">{T('Kuvat on renderöity ja sävelet tehty Ratsua varten.')}</p>
      </Card>
    </div>
  );
}

/** Short privacy policy: what leaves the device, and when. */
export function Privacy() {
  return (
    <div className="page narrow">
      <Back to="asetukset">{T('Asetukset')}</Back>
      <PageHead title={T('Tietosuoja.')} grey={T('Tietosi pysyvät laitteellasi.')} />
      <Card className="dark" title={T('Lyhyesti')}>
        <p>{T('Ratsu ei kerää tietoja. Ei analytiikkaa, ei mainoksia, ei tiliä. Pelit, analyysit ja edistyminen tallentuvat vain tähän selaimeen.')}</p>
      </Card>
      <Card title={T('Mitä lähtee laitteelta')}>
        <ul>
          <li>{T('Jos annat Chess.com- tai Lichess-tunnuksen, Ratsu hakee pelisi niiden julkisesta rajapinnasta. Mitään ei lähetetä niille.')}</li>
          <li>{T('Loppupeliharjoituksissa asema kysytään Lichessin loppupelitaulukosta (vain asema, ei muuta).')}</li>
          <li>{T('AI-valmentaja on valinnainen. Se käyttää omaa avaintasi ja lähettää pelin tiedot valitsemallesi palvelulle (Google Gemini, Groq tai Anthropic) vain, kun painat nappia.')}</li>
          <li>{T('Synkronointi on valinnainen. Se tallentaa tiedot omaan Google Driveesi. AI-avaimet eivät lähde mukaan.')}</li>
        </ul>
      </Card>
      <Card title={T('Tietojen poisto')}>
        <p>{T('Asetukset → Tyhjennä kaikki tiedot poistaa kaiken tästä selaimesta.')}</p>
      </Card>
    </div>
  );
}
