import { Back, Card, PageHead } from '../components/ui';

const REPO = 'https://github.com/victorhollo/ratsu';

/** Licences and sources: Stockfish is GPLv3, so Ratsu is GPLv3 and the source is public. */
export function About() {
  const rows: [string, string][] = [
    ['Stockfish 19', 'GPLv3'],
    ['chess.js', 'BSD-2'],
    ['react-chessboard', 'MIT'],
    ['React', 'MIT'],
    ['idb-keyval', 'Apache 2.0'],
    ['Lichessin tehtävät, avausnimet ja loppupelitaulukot', 'CC0'],
    ['Nappulat cburnett', 'GPLv2+'],
    ['Nappulat california, maestro ja staunty', 'CC BY-NC-SA 4.0 (ei kaupalliseen käyttöön)'],
    ['Fontti Geist', 'SIL OFL 1.1'],
    ['Siirtoäänet (Freesound: taure, JJTaynos)', 'CC0'],
    ['3D-nappulat (Poly Haven, Chess Set)', 'CC0'],
  ];
  return (
    <div className="page narrow">
      <Back to="asetukset">Asetukset</Back>
      <PageHead title="Tietoja." grey="Ilmainen ja avoin." />
      <Card className="dark" title="Ratsu">
        <p>Ilmainen shakkisovellus, joka tekee harjoitukset omista peleistäsi. Ei mainoksia, ei tiliä, toimii ilman nettiä.</p>
        <p>Lisenssi GPLv3: saat käyttää, muuttaa ja jakaa koodia vapaasti.</p>
        <a className="btn" href={REPO} target="_blank" rel="noreferrer">
          Lähdekoodi GitHubissa
        </a>
      </Card>
      <Card title="Käytetyt osat">
        <ul>
          {rows.map(([a, b]) => (
            <li key={a}>
              {a} <span className="muted">· {b}</span>
            </li>
          ))}
        </ul>
        <p className="muted small">Kuvat on renderöity ja sävelet tehty Ratsua varten.</p>
      </Card>
    </div>
  );
}

/** Short privacy policy: what leaves the device, and when. */
export function Privacy() {
  return (
    <div className="page narrow">
      <Back to="asetukset">Asetukset</Back>
      <PageHead title="Tietosuoja." grey="Tietosi pysyvät laitteellasi." />
      <Card className="dark" title="Lyhyesti">
        <p>Ratsu ei kerää tietoja. Ei analytiikkaa, ei mainoksia, ei tiliä. Pelit, analyysit ja edistyminen tallentuvat vain tähän selaimeen.</p>
      </Card>
      <Card title="Mitä lähtee laitteelta">
        <ul>
          <li>Jos annat Chess.com- tai Lichess-tunnuksen, Ratsu hakee pelisi niiden julkisesta rajapinnasta. Mitään ei lähetetä niille.</li>
          <li>Loppupeliharjoituksissa asema kysytään Lichessin loppupelitaulukosta (vain asema, ei muuta).</li>
          <li>AI-valmentaja on valinnainen. Se käyttää omaa avaintasi ja lähettää pelin tiedot valitsemallesi palvelulle (Google Gemini, Groq tai Anthropic) vain, kun painat nappia.</li>
          <li>Synkronointi on valinnainen. Se tallentaa tiedot omaan Google Driveesi. AI-avaimet eivät lähde mukaan.</li>
        </ul>
      </Card>
      <Card title="Tietojen poisto">
        <p>Asetukset → Tyhjennä kaikki tiedot poistaa kaiken tästä selaimesta.</p>
      </Card>
    </div>
  );
}
