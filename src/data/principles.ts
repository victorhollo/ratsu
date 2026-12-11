// General chess rules. Every mistake in your games is matched to the rule it broke (src/lib/principles.ts).

export type RuleCat = 'turva' | 'taktiikka' | 'kuningas' | 'avaus' | 'asema' | 'loppupeli';

export const RULE_CATS: { id: RuleCat; title: string }[] = [
  { id: 'turva', title: 'Nappuloiden turvallisuus' },
  { id: 'taktiikka', title: 'Taktiikka' },
  { id: 'kuningas', title: 'Kuninkaan turvallisuus' },
  { id: 'avaus', title: 'Avaus' },
  { id: 'asema', title: 'Asemapeli' },
  { id: 'loppupeli', title: 'Loppupeli' },
];

export interface Rule {
  id: string;
  cat: RuleCat;
  /** the rule itself, short */
  rule: string;
  /** why it matters, one or two sentences */
  why: string;
  /** the question to ask yourself before moving */
  ask: string;
  /** where to practise it (route) */
  practice?: { to: string; label: string };
}

export const RULES: Rule[] = [
  {
    id: 'suojaton', cat: 'turva', rule: 'Älä siirrä nappulaa lyötäväksi.',
    why: 'Ruutu, johon siirryt, pitää olla turvallinen. Muuten vastustaja lyö nappulan ilmaiseksi.',
    ask: 'Voiko vastustaja lyödä nappulan, jota juuri siirrän?',
    practice: { to: 'taktiikka/tehtavat?teema=hangingPiece', label: 'Suojattomat nappulat' },
  },
  {
    id: 'puolustaja', cat: 'turva', rule: 'Älä vie puolustajaa pois.',
    why: 'Kun nappula lähtee, se lakkaa puolustamasta. Se, mitä se suojasi, jää auki.',
    ask: 'Mitä tämä nappula puolustaa juuri nyt?',
    practice: { to: 'taktiikka/tehtavat?teema=hangingPiece', label: 'Suojattomat nappulat' },
  },
  {
    id: 'linja', cat: 'turva', rule: 'Katso, mitä siirto paljastaa.',
    why: 'Nappula voi olla suojana jollekin takanaan. Kun se siirtyy, lähetti, torni tai kuningatar pääsee läpi.',
    ask: 'Mikä linja aukeaa, kun tämä nappula lähtee?',
    practice: { to: 'taktiikka/tehtavat?teema=discoveredAttack', label: 'Paljastetut hyökkäykset' },
  },
  {
    id: 'uhka', cat: 'turva', rule: 'Kysy ensin: mitä vastustaja uhkaa?',
    why: 'Vastustajan siirrolla on aina tarkoitus. Torju uhka ennen omia suunnitelmia.',
    ask: 'Mitä vastustajan viimeinen siirto uhkaa?',
    practice: { to: 'taktiikka/uhka', label: 'Mitä vastustaja uhkaa?' },
  },
  {
    id: 'vaihto', cat: 'turva', rule: 'Laske lyöntisarja loppuun.',
    why: 'Lyönti kannattaa vain, jos olet plussalla, kun kaikki lyönnit on tehty.',
    ask: 'Kuka lyö viimeisenä, ja mitä silloin on jäljellä?',
    practice: { to: 'taktiikka/laskenta', label: 'Laskentaharjoitus' },
  },
  {
    id: 'ahneus', cat: 'turva', rule: 'Ilmainen nappula voi olla ansa.',
    why: 'Kun saat jotain ilmaiseksi, katso ensin, mitä vastustaja saa tilalle.',
    ask: 'Miksi tämä nappula on ilmainen?',
    practice: { to: 'taktiikka/tehtavat?teema=defensiveMove', label: 'Puolustustehtävät' },
  },
  {
    id: 'vastaus', cat: 'turva', rule: 'Mieti vastustajan paras vastaus.',
    why: 'Ennen kuin päästät nappulasta irti, katso, mitä vastustaja voi tehdä: shakit, lyönnit ja uhkaukset.',
    ask: 'Mikä on vastustajan paras siirto, jos teen tämän?',
    practice: { to: 'taktiikka/tehtavat?teema=defensiveMove', label: 'Puolustustehtävät' },
  },
  {
    id: 'haarukka', cat: 'taktiikka', rule: 'Varo haarukoita.',
    why: 'Kun yksi nappula hyökkää kahden kimppuun, toinen menee. Pidä nappulat suojattuina.',
    ask: 'Voiko yksi nappula hyökätä kahden nappulani kimppuun?',
    practice: { to: 'taktiikka/tehtavat?teema=fork', label: 'Haarukat' },
  },
  {
    id: 'linjassa', cat: 'taktiikka', rule: 'Älä jätä arvokkaita nappuloita samalle linjalle.',
    why: 'Kuningas, kuningatar ja torni samalla linjalla antavat kiinnityksen tai vartauksen.',
    ask: 'Onko kaksi arvokasta nappulaani samalla linjalla?',
    practice: { to: 'taktiikka/tehtavat?teema=pin', label: 'Kiinnitykset' },
  },
  {
    id: 'pakottavat', cat: 'taktiikka', rule: 'Katso ensin omat shakit, lyönnit ja uhkaukset.',
    why: 'Voittavat siirrot löytyvät melkein aina pakottavista siirroista. Käy ne läpi joka kerta.',
    ask: 'Mitkä ovat omat shakkini, lyöntini ja uhkaukseni?',
    practice: { to: 'taktiikka', label: 'Taktiikkatehtävät' },
  },
  {
    id: 'rankaise', cat: 'taktiikka', rule: 'Kun vastustaja erehtyy, etsi rangaistus.',
    why: 'Vastustajan virhe muuttaa asemaa. Katso tarkkaan, mikä jäi auki.',
    ask: 'Mitä vastustajan siirto jätti suojatta?',
    practice: { to: 'taktiikka', label: 'Taktiikkatehtävät' },
  },
  {
    id: 'takarivi', cat: 'kuningas', rule: 'Anna kuninkaalle ilmaa.',
    why: 'Kuningas omien sotilaiden takana takarivillä voi saada matin yhdellä tornilla.',
    ask: 'Pääseekö kuninkaani pakoon, jos se saa shakin takarivillä?',
    practice: { to: 'taktiikka/tehtavat?teema=backRankMate', label: 'Takarivimatit' },
  },
  {
    id: 'kuningas', cat: 'kuningas', rule: 'Pidä kuningas turvassa.',
    why: 'Kun vastustaja hyökkää kuninkaasi kimppuun, puolustus menee kaiken muun edelle.',
    ask: 'Voiko vastustaja antaa shakin, joka johtaa mattiin?',
    practice: { to: 'taktiikka/tehtavat?teema=mateIn2', label: 'Mattikuviot' },
  },
  {
    id: 'edusta', cat: 'kuningas', rule: 'Älä heikennä kuninkaan edustaa.',
    why: 'Sotilaat kuninkaan edessä ovat sen suoja. Kun ne liikkuvat, reiät jäävät pysyviksi.',
    ask: 'Tarvitaanko tätä sotilasta kuninkaan suojana?',
    practice: { to: 'taktiikka/tehtavat?teema=kingsideAttack', label: 'Kuningashyökkäykset' },
  },
  {
    id: 'linnoitus', cat: 'avaus', rule: 'Linnoittaudu ajoissa.',
    why: 'Kuningas keskellä joutuu hyökkäyksen kohteeksi, kun linjat aukeavat.',
    ask: 'Onko kuninkaani jo turvassa?',
    practice: { to: 'avaukset/periaatteet', label: 'Avauksen periaatteet' },
  },
  {
    id: 'kehitys', cat: 'avaus', rule: 'Kehitä kaikki nappulat ennen kuin siirrät samaa uudelleen.',
    why: 'Avauksessa jokainen siirto on aikaa. Kun sama nappula liikkuu kahdesti, muut jäävät kotiin.',
    ask: 'Onko minulla vielä nappuloita kotiruuduissa?',
    practice: { to: 'avaukset/periaatteet', label: 'Avauksen periaatteet' },
  },
  {
    id: 'kuningatar', cat: 'avaus', rule: 'Älä tuo kuningatarta ulos liian aikaisin.',
    why: 'Vastustaja kehittää nappuloitaan ja ajaa kuningatarta samalla.',
    ask: 'Onko ratsut ja lähetit jo kehitetty?',
    practice: { to: 'avaukset/periaatteet', label: 'Avauksen periaatteet' },
  },
  {
    id: 'reuna', cat: 'asema', rule: 'Ratsu reunalla on huono.',
    why: 'Reunalla ratsu hallitsee puolet vähemmän ruutuja kuin keskellä.',
    ask: 'Pääseekö ratsu keskemmälle?',
  },
  {
    id: 'huonoin', cat: 'asema', rule: 'Paranna huonointa nappulaasi.',
    why: 'Kun taktiikkaa ei ole, etsi nappula, joka ei tee mitään, ja tuo se peliin.',
    ask: 'Mikä nappulani tekee vähiten?',
    practice: { to: 'strategia', label: 'Strategia' },
  },
  {
    id: 'kuningasloppu', cat: 'loppupeli', rule: 'Loppupelissä kuningas on hyökkääjä.',
    why: 'Kun kuningattaret ovat poissa, kuningas on vahva nappula. Tuo se keskelle.',
    ask: 'Voiko kuninkaani tulla lähemmäs sotilaita?',
    practice: { to: 'loppupelit', label: 'Loppupelit' },
  },
  {
    id: 'vapaasotilas', cat: 'loppupeli', rule: 'Vapaasotilas eteenpäin.',
    why: 'Vapaasotilas sitoo vastustajan nappuloita. Mitä pidemmällä se on, sitä enemmän.',
    ask: 'Voinko työntää vapaasotilasta?',
    practice: { to: 'loppupelit', label: 'Loppupelit' },
  },
];

export const ruleById = (id: string) => RULES.find((r) => r.id === id);
