// Gambits: for each one a course to play it and a course to refute it (the opposite side).
// Every line was checked with Stockfish (depth 14–16); where the engine says a gambit is unsound, the text says so.
// Same text rules as openingCourses.ts (validated with `npm run check-content`).
import type { Course, Side } from './openingCourses';

export interface Gambit {
  id: string;
  name: string;
  /** who sacrifices */
  side: Side;
  /** one sentence */
  idea: string;
  /** SAN moves that start the gambit (own-game stats, sparring) */
  start: string;
  /** course to play it */
  play: string;
  /** course to refute it */
  refute: string;
}

const g = (id: string, name: string, side: Side, idea: string, start: string, play = `g-${id}`): Gambit => ({
  id, name, side, idea, start, play, refute: `g-${id}-kumoa`,
});

export const GAMBITS: Gambit[] = [
  g('evans', 'Evansin gambiitti', 'w', 'Sotilas b4:llä ostaa tempot c3:lle ja d4:lle.', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4'),
  g('tanskalainen', 'Tanskalainen gambiitti', 'w', 'Kaksi sotilasta kahdesta lähetistä, jotka tähtäävät kuningasta kohti.', 'e4 e5 d4 exd4 c3'),
  g('skotti', 'Skotlantilainen gambiitti', 'w', 'Kehitä ennen kuin lyöt d4-sotilaan takaisin.', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4'),
  g('smith-morra', 'Smith-Morran gambiitti', 'w', 'Sotilas sisilialaista vastaan avoimista linjoista ja kehityksestä.', 'e4 c5 d4 cxd4 c3'),
  g('goring', 'Göringin gambiitti', 'w', 'Skotlantilainen, jossa valkea uhraa c-sotilaan nopeaan kehitykseen.', 'e4 e5 Nf3 Nc6 d4 exd4 c3'),
  g('kuninkaan', 'Kuninkaan gambiitti', 'w', 'f-sotilas keskustasta ja avoimesta f-linjasta.', 'e4 e5 f4', 'kuninkaan-gambiitti'),
  g('wieni', 'Wieniläinen gambiitti', 'w', 'Nc3 ensin, sitten f4: kuninkaan gambiitti paremmin valmisteltuna.', 'e4 e5 Nc3 Nf6 f4', 'wienilainen'),
  g('alien', 'Alien-gambiitti', 'w', 'Ratsu f7:ään caro-kannia vastaan. Epäkorrekti, mutta vaarallinen pikapelissä.', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7'),
  g('blackmar', 'Blackmar–Diemerin gambiitti', 'w', 'Sotilas d4-avauksessa avoimesta f-linjasta ja hyökkäyksestä. Moottorin mukaan epäkorrekti.', 'd4 d5 e4 dxe4 Nc3 Nf6 f3'),
  g('marshall', 'Marshallin hyökkäys', 'b', 'Espanjalaisessa musta uhraa e-sotilaan hyökkäykseen valkean kuningasta vastaan.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5'),
  g('benko', 'Benkon gambiitti', 'b', 'Sotilas avoimista a- ja b-linjoista ja pitkästä paineesta.', 'd4 Nf6 c4 c5 d5 b5'),
  g('budapest', 'Budapestin gambiitti', 'b', 'Musta iskee e5:llä ja voittaa sotilaan yleensä takaisin.', 'd4 Nf6 c4 e5'),
  g('albin', 'Albinin vastagambiitti', 'b', 'Sotilas d4:ssä ahdistaa valkeaa ja pitkä linnoitus hyökkää.', 'd4 d5 c4 e5'),
  g('schliemann', 'Schliemannin gambiitti', 'b', 'f5 espanjalaista vastaan: musta hyökkää heti e4:ään.', 'e4 e5 Nf3 Nc6 Bb5 f5'),
  g('from', 'Fromin gambiitti', 'b', 'Isku e5 hollantilaista avausta vastaan avaa valkean kuninkaan.', 'f4 e5'),
  g('stafford', 'Staffordin gambiitti', 'b', 'Petrovin sivujatko täynnä ansoja. Hyvää puolustusta vastaan musta on huonommin.', 'e4 e5 Nf3 Nf6 Nxe5 Nc6'),
  g('englund', 'Englundin gambiitti', 'b', 'Ansa-avaus 1.d4:ää vastaan. Oikein pelattuna valkea on selvästi paremmin.', 'd4 e5'),
];

const ideas = (...a: string[]) => a;

export const GAMBIT_COURSES: Course[] = [
  // ───────────── White gambits ─────────────
  {
    id: 'g-evans',
    name: 'Evansin gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Evansin gambiitissa (1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4) valkea uhraa b-sotilaan. Lähetti joutuu väistämään, ja valkea rakentaa c3:lla ja d4:llä keskustan tempolla.',
    ideas: ideas('b4 ostaa tempon: lähetti joutuu liikkumaan.', 'c3 ja d4 rakentavat keskustan.', 'Qb3 ja Bc4 painavat f7:ää.', 'Linnoita ennen kuin haet sotilaat takaisin.'),
    lines: [
      {
        id: 'paa',
        name: 'Hyväksytty 5...Ba5',
        pgn: 'e4 {Sotilas keskustaan.} e5 Nf3 {Kehitä ja uhkaa e5:tä.} Nc6 Bc4 {Lähetti kohti f7:ää.} Bc5 b4 {Evansin gambiitti: uhraa sotilas tempon vuoksi.} Bxb4 {Musta ottaa sotilaan.} c3 {Aja lähetti pois ja valmistele d4.} Ba5 d4 {Avaa keskusta.} exd4 O-O {Linnoita ensin: kehitys ennen sotilaita.} dxc3 {Musta ottaa toisenkin.} Qb3 {Paina f7:ää kahdella nappulalla.} Qf6 {Kuningatar suojaa f7:n.} e5 {Aja kuningatar pois f6:lta.} Qg6 Nxc3 {Lyö ja kehitä samalla.} Nge7 Ba3 {Lähetti painaa e7:ää ja d6:ta.} O-O Rad1 {Torni avoimelle linjalle. | Kaksi sotilasta takana, mutta hyökkäys on vahva.}',
      },
      {
        id: 'd6',
        name: 'Lasker 6...d6',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 {Musta pitää e5:n.} Qb3 {Paina f7:ää ja b7:ää.} Qd7 dxe5 {Avaa linjat.} Bb6 Nbd2 {Kehitä ratsu.} Na5 Qb4 {Väistä ja pidä paine yllä.} Nxc4 Nxc4 {Lyö takaisin.} Bc5 Qb3 {Väistä: f7 ja b7 pysyvät uhattuina.} Ne7 exd6 {Avaa keskusta ennen kuin musta linnoittaa.} cxd6 Be3 {Haasta mustan vahva lähetti. | Lähes tasainen. Linnoita ja paina heikkoa d6-sotilasta.}',
      },
      {
        id: 'be7',
        name: 'Vetäytyminen 5...Be7',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 {Musta vetäytyy turvaan.} d4 {Ota keskusta.} Na5 {Musta hyökkää lähettiin.} Nxe5 {Lyö sotilas takaisin.} Nxc4 Nxc4 {Lyö takaisin.} d5 exd5 {Lyö.} Qxd5 Ne3 {Väistä tempolla kuningatarta.} Qd8 O-O {Kuningas turvaan.} Nf6 Qb3 {Paina b7:ää: c8-lähetti ei pääse helposti peliin.} O-O Ba3 {Haasta e7-lähetti avoimella lävistäjällä. | Tasainen peli: sinulla on vahva keskusta.}',
      },
      {
        id: 'hylatty',
        name: 'Hylätty 4...Bb6',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 {Musta hylkää gambiitin.} a4 {Uhkaa a5:tä ja lähetin vangitsemista.} a6 Nc3 {Kehitä ratsu.} Nf6 Nd5 {Ratsu keskelle.} Nxd5 exd5 {Lyö takaisin.} Nd4 a5 {Aja lähetti pois.} Ba7 d6 {Sotilas syvälle mustan leiriin.} O-O Bb2 {Haasta d4-ratsu ja paina e5:tä.} Nc6 O-O {Kuningas turvaan.} Qf6 d4 {Avaa keskusta: nappulasi ovat valmiina.} exd4 dxc7 {Lyö ja jätä d-sotilas eristetyksi. | Tilaa, lähettipari ja mustan kuningatarsivusta on jumissa.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 6...Nxd4?',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 Nxd4 {Virhe: ratsu jättää e5:n suojatta.} Nxe5 {Lyö e5: f7 on heikko.} Ne6 Nxf7 {Uhraa ratsu f7:ssä.} Kxf7 Qh5+ {Shakki ja hyökkäys a5:een.} g6 Qxa5 {Lyö lähetti.} Nf6 O-O {Kuningas turvaan.} b6 Qa4 {Kuningatar pois uhasta, neljännelle riville.} Bb7 Rd1 {Torni avoimelle d-linjalle.} Re8 Nd2 {Kehitä ja suojaa e4. | Lähettipari, ja mustan kuningas ei voi enää linnoittaa.}',
      },
    ],
  },
  {
    id: 'g-evans-kumoa',
    name: 'Kumoa Evansin gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Evansin gambiittia vastaan musta ottaa sotilaan ja palauttaa sen oikealla hetkellä. Kun kuningattaret lähtevät laudalta, valkean hyökkäys loppuu.',
    ideas: ideas('Ota sotilas, mutta älä ahnehdi lisää.', '...d6 tukee e5:tä.', 'Kuningattarien vaihto vie valkealta hyökkäyksen.', 'Hylkääminen ...Bb6:lla on turvallinen vaihtoehto.'),
    lines: [
      {
        id: 'lasker',
        name: 'Laskerin puolustus',
        pgn: 'e4 e5 {Vastaa keskustaan.} Nf3 Nc6 {Kehitä ja suojaa e5.} Bc4 Bc5 {Lähetti kohti f2:ta.} b4 Bxb4 {Ota sotilas.} c3 Ba5 {Pidä lähetti aktiivisena.} d4 d6 {Tue e5:tä.} O-O Bb6 {Vetäydy turvaan b6:een.} dxe5 dxe5 {Lyö takaisin.} Qxd8+ Nxd8 {Lyö takaisin: kuningattaret pois.} Nxe5 Be6 {Vaihda valkean vaarallinen lähetti.} Bb5+ c6 {Torju shakki ja aja lähetti pois.} Bd3 Nf6 {Kehitä ja paina e4:ää.} Nd2 O-O {Kuningas turvaan.} Nef3 Bg4 {Lähetti aktiiviseen ruutuun. | Tasainen loppupeli, ja valkean a- ja c-sotilaat ovat heikkoja.}',
      },
      {
        id: 'hylkaa',
        name: 'Hylkää 4...Bb6',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 {Hylkää: lähetti pysyy hyvällä lävistäjällä.} a4 a6 {Anna lähetille pakotie a7:ään.} Nc3 Nf6 {Kehitä.} Nd5 Nxd5 {Lyö ratsu.} exd5 Nd4 {Ratsu keskelle.} O-O Nxf3+ {Vaihda ratsut: e5:n hyökkääjä katoaa.} Qxf3 d6 {Suojaa e5 ja vapauta c8-lähetti.} a5 Ba7 {Väistä ja pysy pitkällä lävistäjällä.} Re1 O-O {Kuningas turvaan. | Vankka asema: seuraavaksi ...Qh4 tai ...Bd7.}',
      },
    ],
  },
  {
    id: 'g-tanskalainen',
    name: 'Tanskalainen gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Tanskalaisessa gambiitissa (1.e4 e5 2.d4 exd4 3.c3) valkea uhraa kaksi sotilasta. Vastineeksi kaksi lähettiä tähtäävät mustan kuningassivustaa ja kehitys on paljon edellä.',
    ideas: ideas('Lähetit c4:ssä ja b2:ssa painavat f7:ää ja g7:ää.', 'Kehitys ennen materiaalia.', 'Qb3 kohdistaa paineen f7:ään.', 'Jos musta palauttaa sotilaat, peli tasaantuu.'),
    lines: [
      {
        id: 'paa',
        name: 'Hyväksytty 5...d6',
        pgn: 'e4 {Sotilas keskustaan.} e5 d4 {Avaa keskusta heti.} exd4 c3 {Tanskalainen gambiitti: uhraa sotilas.} dxc3 Bc4 {Uhraa toinenkin: kehitys ennen kaikkea.} cxb2 Bxb2 {Lyö: kaksi lähettiä lävistäjillä.} d6 {Musta sulkee lähetin linjan.} Qb3 {Paina f7:ää.} Qd7 {Kuningatar suojaa f7:n.} Nf3 {Kehitä ja valmistele linnoitus.} Na6 Bxa6 {Lyö ratsu ja riko sotilaat.} bxa6 O-O {Linnoita.} Ne7 Nc3 {Kehitä viimeinen kevyt upseeri.} c6 Rfd1 {Paina heikkoa d6-sotilasta.} Qb7 Qc2 {Vältä vaihto: hyökkääjä tarvitsee kuningattaren.} Ng6 Nd4 {Ratsu keskelle, kohti f5:tä. | Kaikki nappulasi pelaavat, musta ei ole vielä linnoittanut.}',
      },
      {
        id: 'ansa-nf6',
        name: 'Ansa 7...Nxe4?',
        pgn: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nf6 {Musta kehittää ja hyökkää e4:ään.} Nc3 {Suojaa e4 ja kehitä.} Bb4 {Musta kiinnittää ratsun.} Nge2 {Kehitä ja suojaa c3.} Nxe4 {Musta ottaa kolmannen sotilaan.} O-O {Linnoita! Linjat aukeavat valkean hyväksi.} Nxc3 Nxc3 {Lyö takaisin.} O-O Nd5 {Ratsu keskelle: b4-lähetti on uhattuna.} Qh4 Bb3 {Väistä: nyt sekä b4 että c7 ovat uhattuna.} Nc6 Rc1 {Torni avoimelle linjalle. | Kaikki nappulasi hyökkäävät, musta on yhä kehityksessä jäljessä.}',
      },
      {
        id: 'ansa-bc5',
        name: 'Ansa 6...Bc5?',
        pgn: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nc6 {Musta kehittää.} Nf3 {Kehitä ja valmistele linnoitus.} Bc5 {Virhe: g7 jää suojatta.} Bxg7 {Lyö g7: torni h8 on uhattuna.} Nf6 Bxh8 {Lyö torni. | Torni plussalla.}',
      },
      {
        id: 'd5',
        name: 'Hylätty 3...d5',
        pgn: 'e4 e5 d4 exd4 c3 d5 {Musta palauttaa sotilaan.} exd5 {Lyö.} Qxd5 cxd4 {Lyö takaisin: iso keskusta.} Nc6 Nf3 {Kehitä ja suojaa d4.} Bg4 Be2 {Pura kiinnitys.} Bb4+ Nc3 {Torju shakki kehittäen.} Bxf3 Bxf3 {Lyö takaisin ja hyökkää kuningattareen.} Qc4 Qb3 {Tarjoa vaihtoa: c4-kuningatar estää linnoituksen.} Qxb3 axb3 {Lyö ja avaa a-linja tornille.} Nge7 O-O {Kuningas turvaan. | Tasainen loppupeli: lähettipari ja avoin a-linja.}',
      },
    ],
  },
  {
    id: 'g-tanskalainen-kumoa',
    name: 'Kumoa tanskalainen gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Tanskalaista gambiittia vastaan paras lääke on palauttaa sotilaat ajoissa ...d5-iskulla. Kun kuningattaret vaihtuvat, valkean hyökkäys katoaa.',
    ideas: ideas('...d5 avaa linjat omille nappuloille.', 'Palauta materiaali ja kehity.', 'Kuningattarien vaihto vie hyökkäyksen.', '3...d5 hylkää gambiitin heti.'),
    lines: [
      {
        id: 'd5',
        name: 'Hyväksy ja palauta 5...d5',
        pgn: 'e4 e5 d4 exd4 {Lyö sotilas.} c3 dxc3 {Ota toinenkin.} Bc4 cxb2 {Ota kolmaskin: b2-sotilas.} Bxb2 d5 {Palauta sotilas: kehity nopeasti.} Bxd5 Nf6 {Kehitä tempolla.} Bxf7+ {Valkea uhraa lähetin.} Kxf7 {Lyö lähetti.} Qxd8 Bb4+ {Välishakki: saat kuningattaren takaisin.} Qd2 Bxd2+ {Lyö kuningatar.} Nxd2 Rd8 {Torni avoimelle linjalle.} Rc1 Na6 {Kehitä ratsu ja suojaa c7.} Ne2 b6 {Tee lähetille paikka b7:ään. | Tasainen loppupeli: kuningassiipesi on vahva ja uhat ohi.}',
      },
      {
        id: 'hylkaa',
        name: 'Hylkää 3...d5',
        pgn: 'e4 e5 d4 exd4 c3 d5 {Hylkää: palauta sotilas heti.} exd5 Nf6 {Kehitä ja hyökkää d5:een.} cxd4 Bb4+ {Shakki kehittäen.} Nc3 O-O {Linnoita.} Nf3 Nxd5 {Lyö sotilas takaisin.} Bd2 c5 {Iske d4-sotilaaseen.} Be2 Nc6 {Kehitä ja paina d4:ää lisää.} Nxd5 Qxd5 {Lyö: kuningatar keskelle.} dxc5 Qxc5 {Sotilas takaisin.} O-O Rd8 {Torni avoimelle linjalle. | Tasainen ja helppo asema.}',
      },
    ],
  },
  {
    id: 'g-skotti',
    name: 'Skotlantilainen gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Skotlantilaisessa gambiitissa (1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4) valkea kehittää lähetin ennen kuin lyö d4-sotilaan takaisin. Peli aukeaa nopeasti ja f7 on heti tulilinjalla.',
    ideas: ideas('Kehitä ensin, lyö d4 myöhemmin.', 'Ng5 ja Bc4 iskevät f7:ään.', 'e5 ajaa f6-ratsun pois.', 'Re1 ja avoin e-linja.'),
    lines: [
      {
        id: 'ng5',
        name: '4...Bc5 5.Ng5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 {Skotlantilainen gambiitti: kehitä, älä lyö takaisin.} Bc5 {Musta suojaa d4-sotilasta.} Ng5 {Hyökkää f7:ään.} Nh6 {Musta suojaa f7:n.} Nxf7 {Lyö: lähetti tulee perässä.} Nxf7 Bxf7+ {Lyö ja anna shakki.} Kxf7 Qh5+ {Haarukka: shakki ja hyökkäys c5:een.} g6 Qxc5 {Lyö lähetti.} d5 c3 {Avaa linjoja: mustan kuningas on auki.} dxe4 O-O {Linnoita ennen kuin otat sotilaita.} Qd6 cxd4 {Sotilas takaisin: c5-kuningatar on suojattu. | Tasainen peli, mutta mustan kuningas jää avoimeksi.}',
      },
      {
        id: 'e5',
        name: '4...Nf6 5.e5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 {Musta hyökkää e4:ään.} e5 {Aja ratsu pois.} d5 {Musta iskee lähettiin.} Bb5 {Kiinnitä ratsu.} Ne4 Nxd4 {Lyö sotilas takaisin.} Bd7 Bxc6 {Vaihda ja riko sotilaat.} bxc6 O-O {Linnoita.} Be7 f3 {Aja ratsu pois keskeltä.} Nc5 f4 {Tue e5:tä ja valmistele f5.} O-O f5 {Vie sotilas eteen: d7-lähetti jää ahtaalle. | Tilaa kuningassivustalla. Jatka Nc3 ja Bf4.}',
      },
      {
        id: 'c3',
        name: '4...Bc5 5.c3',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 {Uhraa toinen sotilas: keskusta aukeaa.} Nf6 {Musta hyökkää e4:ään.} e5 {Aja ratsu.} d5 Bb5 {Kiinnitä ratsu.} Ne4 cxd4 {Lyö: keskusta on sinun.} Bb6 Nc3 {Kehitä ja haasta e4-ratsu.} O-O Be3 {Suojaa d4-sotilas.} Bg4 h3 {Kysy lähetiltä heti.} Bh5 Qc2 {Irrota kiinnitys ja hyökkää e4-ratsuun. | Tasainen peli: e5-sotilas antaa sinulle tilaa.}',
      },
      {
        id: 'o-o',
        name: '4...Nf6 5.O-O',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 O-O {Linnoita ja uhraa e4.} Nxe4 Re1 {Torni avoimelle linjalle.} d5 Bxd5 {Lyö: ratsu e4:ssä on kiinni.} Qxd5 Nc3 {Hyökkää kuningattareen.} Qa5 Nxe4 {Lyö ratsu.} Be6 Neg5 {Hyökkää e6-lähettiin.} O-O-O Nxe6 {Vaihda ja riko mustan sotilaat.} fxe6 Rxe6 {Sotilas takaisin. | Tasainen peli: jatka Bd2 ja Qe2.}',
      },
    ],
  },
  {
    id: 'g-skotti-kumoa',
    name: 'Kumoa skotlantilainen gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Skotlantilaista gambiittia vastaan musta iskee keskustaan ...d5:llä ja kehittää nappulat tempolla. Sotilasrakenne voi rikkoutua, mutta nappulat ovat aktiivisia.',
    ideas: ideas('...d5 vastaa e5-iskuun.', 'Ratsu e4:ään keskelle.', 'Pura kiinnitykset ...Bd7:llä.', 'Kehitä tempolla: lähetti hyökkää.'),
    lines: [
      {
        id: 'nf6',
        name: '4...Nf6 5.e5 d5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 {Lyö sotilas.} Bc4 Nf6 {Hyökkää e4:ään.} e5 d5 {Iske lähettiin.} Bb5 Ne4 {Ratsu keskelle.} Nxd4 Bd7 {Pura kiinnitys.} Bxc6 bxc6 {Lyö takaisin.} O-O Bc5 {Kehitä tempolla.} f3 Ng5 {Väistä: ratsu tähtää e6:een.} f4 Ne6 {Haasta vahva d4-ratsu.} c3 f5 {Pysäytä valkean f-sotilas. | Vankka asema: lähettipari ja vahva keskusta.}',
      },
      {
        id: 'bc5',
        name: '4...Bc5 5.c3 Nf6',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 {Suojaa d4.} c3 Nf6 {Älä ota toista sotilasta: kehity.} e5 d5 {Iske lähettiin.} Bb5 Ne4 {Ratsu keskelle.} cxd4 Bb4+ {Väistä shakilla.} Bd2 Nxd2 {Vaihda.} Nbxd2 O-O {Linnoita.} a3 Bxd2+ {Vaihda: lähetti oli uhattuna.} Qxd2 Bg4 {Hyökkää d4-sotilaan puolustajaan.} Be2 f6 {Haasta e5-sotilas. | Tasainen peli: valkean keskusta on paineen alla.}',
      },
    ],
  },
  {
    id: 'g-smith-morra',
    name: 'Smith-Morran gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Smith-Morran gambiitissa (1.e4 c5 2.d4 cxd4 3.c3) valkea uhraa sotilaan sisilialaista vastaan. Ratsu c3:ssa, lähetti c4:ssä ja tornit c- ja d-linjoilla painavat mustaa.',
    ideas: ideas('Nopea kehitys: Nc3, Nf3, Bc4, O-O.', 'Qe2 ja Rd1 painavat d-linjaa.', 'e5-isku avaa linjat.', 'Varo siperialaista ansaa ...Qc7, ...Nd4.'),
    lines: [
      {
        id: 'paa',
        name: 'Pääjatko 4...Nc6',
        pgn: 'e4 {Sotilas keskustaan.} c5 d4 {Avaa keskusta.} cxd4 c3 {Smith-Morra: uhraa sotilas kehityksen vuoksi.} dxc3 Nxc3 {Lyö ja kehitä.} Nc6 Nf3 {Kehitä.} d6 Bc4 {Lähetti kohti f7:ää.} e6 {Musta sulkee lähetin linjan.} O-O {Linnoita.} Nf6 Qe2 {Valmistele Rd1 ja e5.} Be7 Rd1 {Torni d-linjalle d6:ta vastaan.} e5 {Musta sulkee keskustan.} h3 {Estä ...Bg4.} O-O Be3 {Kehitä viimeinen nappula.} Be6 Rac1 {Torni c-linjalle: kaikki nappulat pelaavat.} Rc8 Bd5 {Lähetti vahvaan ruutuun keskelle.} Qd7 Bxc6 {Vaihda: e5 menettää puolustajan.} bxc6 Nxe5 {d6 ei voi lyödä: kuningatar d7 jäisi tornille. | Sotilas takaisin ja aktiivinen asema.}',
      },
      {
        id: 'e5',
        name: '6...Nf6 7.e5',
        pgn: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 {Musta kehittää.} e5 {Iske heti: d-linja aukeaa.} dxe5 Qxd8+ {Vaihda ja vie linnoitus.} Nxd8 Nb5 {Uhkaa Nc7+.} Rb8 Nxe5 {Lyö sotilas takaisin.} e6 Nc7+ {Shakki: kuningas joutuu liikkeelle.} Ke7 Be3 {Kehitä: a7 on uhattuna.} Nc6 O-O-O {Linnoita ja tuo torni d-linjalle.} Bd7 Nxc6+ {Vaihda keskustan puolustaja.} bxc6 Bxa7 {Voita sotilas ja hyökkää torniin. | Sotilas plussalla ja mustan kuningas on keskellä.}',
      },
      {
        id: 'e6',
        name: '4...e6',
        pgn: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 {Musta avaa lähetin linjan.} Nf3 {Kehitä.} a6 Bc4 {Lähetti kohti e6:ta ja f7:ää.} b5 {Musta ajaa lähetin.} Bb3 {Vetäydy: lähetti pysyy lävistäjällä.} Bb7 O-O {Linnoita.} Ne7 Bg5 {Kehitä tempolla.} h6 Be3 {Vetäydy.} Nbc6 Re1 {Tue e4:ää ja valmistele Nd5.} Ng6 Nd5 {Ratsu keskelle: ...exd5 avaisi e-linjaa kuningasta kohti. | Sotilas takana, mutta peli on tasapainossa.}',
      },
      {
        id: 'nf6',
        name: 'Hylätty 3...Nf6',
        pgn: 'e4 c5 d4 cxd4 c3 Nf6 {Musta hylkää ja hyökkää e4:ään.} e5 {Aja ratsu.} Nd5 cxd4 {Lyö: iso keskusta.} d6 Nf3 {Kehitä ja suojaa e5.} Nc6 Bc4 {Hyökkää ratsuun.} Nb6 Bb5 {Kiinnitä ratsu.} dxe5 Nxe5 {Lyö takaisin.} Bd7 Nxd7 {Vaihda: musta menettää lähettiparin.} Qxd7 Nc3 {Kehitä.} e6 O-O {Kuningas turvaan.} Be7 Qg4 {Hyökkää g7-sotilaaseen. | Eristetty d4-sotilas antaa tilaa hyökkäykselle.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 6...Bg4?',
        pgn: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Bg4 {Virhe! Lähetti jää heikoksi.} Bxf7+ {Uhraa lähetti!} Kxf7 Ng5+ {Shakki ja g4 jää alttiiksi.} Ke8 Qxg4 {Lyö lähetti.} Qc8 Qd1 {Vältä vaihto: hyökkäys tarvitsee kuningattaren.} Nf6 Nd5 {Ratsu keskelle, c7-haarukka uhkaa.} Qd7 f4 {Tue hyökkäystä ja valmistele e5. | Lähes voittoasema: mustan kuningas on jumissa keskellä.}',
      },
    ],
  },
  {
    id: 'g-smith-morra-kumoa',
    name: 'Kumoa Smith-Morran gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Smith-Morraa vastaan musta joko hylkää 3...Nf6:lla tai ottaa sotilaan ja rakentaa vankan aseman ...d6, ...e6 ja ...e5. Siperialainen ansa rankaisee huolimatonta valkeaa.',
    ideas: ideas('3...Nf6 hylkää ja iskee e4:ään.', 'Ota sotilas ja pidä d6 lujana.', '...e5 sulkee keskustan.', 'Siperialainen ansa: ...Qc7, ...Ng4, ...Nd4.'),
    lines: [
      {
        id: 'nf6',
        name: 'Hylkää 3...Nf6',
        pgn: 'e4 c5 {Sisilialainen.} d4 cxd4 {Lyö.} c3 Nf6 {Älä ota toista sotilasta: hyökkää e4:ään.} e5 Nd5 {Ratsu keskelle.} cxd4 d6 {Iske e5:een.} Nf3 Nc6 {Paina d4:ää ja e5:tä.} Bc4 Nb6 {Väistä tempolla.} Bb5 dxe5 {Lyö.} Nxe5 Bd7 {Kehitä ja haasta lähetti.} Nxd7 Qxd7 {Lyö kuningattarella: b6-ratsu jää paikalleen.} Nc3 e6 {Tue d5-ruutua ja vapauta lähetti.} O-O a6 {Kysy lähetiltä.} Bxc6 Qxc6 {Lyö ja pidä sotilaat ehjinä. | Vankka asema: d4-sotilas on heikko.}',
      },
      {
        id: 'paa',
        name: 'Hyväksy: ...d6 ja ...e5',
        pgn: 'e4 c5 d4 cxd4 c3 dxc3 {Ota sotilas.} Nxc3 Nc6 {Kehitä.} Nf3 d6 {Hillitse e5-isku.} Bc4 e6 {Sulje lähetin linja f7:ään.} O-O Nf6 {Kehitä.} Qe2 Be7 {Valmistele linnoitus.} Rd1 e5 {Sulje keskusta: d6 on turvassa.} h3 O-O {Linnoita.} Be3 Be6 {Vaihda valkean lähetti.} Rac1 Rc8 {Torni samalle linjalle.} Bxe6 fxe6 {Lyö: sotilas hallitsee d5- ja f5-ruutuja. | Sotilas plussalla. Jatka ...Qe8 ja ...Qf7.}',
      },
      {
        id: 'siperia',
        name: 'Siperialainen ansa',
        pgn: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 {Avaa tie lähetille.} Bc4 Qc7 {Riskialtis ansa: kuningatar c7:ään.} O-O Nf6 {Kehitä.} Qe2 Ng4 {Uhkaa h2:ta!} h3 Nd4 {Ansa laukeaa: ratsu iskee kuningattareen.} Nxd4 Qh2# {Matti h2:ssa! | Siperialainen ansa toimi.}',
      },
    ],
  },
  {
    id: 'g-goring',
    name: 'Göringin gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Göringin gambiitissa (1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.c3) valkea uhraa c-sotilaan. Ratsu tulee c3:een ja lähetti c4:ään, ja f7 on heti paineessa.',
    ideas: ideas('c3 tarjoaa sotilaan kehityksen vuoksi.', 'Bc4 ja Qb3 painavat f7:ää.', 'Linnoita ennen kuin musta ehtii vastaiskuun.', 'Varo ...d5-vastaiskua.'),
    lines: [
      {
        id: 'bb4',
        name: 'Hyväksytty 5...Bb4',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 {Göringin gambiitti: uhraa sotilas.} dxc3 Nxc3 {Lyö ja kehitä.} Bb4 {Musta kiinnittää ratsun.} Bc4 {Lähetti kohti f7:ää.} d6 O-O {Linnoita: kiinnitys katoaa.} Bxc3 bxc3 {Lyö kohti keskustaa.} Nf6 e5 {Avaa linjat.} Nxe5 Nxe5 {Lyö.} dxe5 Qxd8+ {Vaihda kuningattaret.} Kxd8 Bxf7 {Lyö sotilas takaisin. | Lähettipari ja tasainen loppupeli.}',
      },
      {
        id: 'd6',
        name: 'Hyväksytty 5...d6',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 {Musta tukee e5-ruutua.} Bc4 {Lähetti kohti f7:ää.} Nf6 Qb3 {Paina f7:ää.} Qd7 Ng5 {Kolmas hyökkääjä f7:ään.} Ne5 Bb5 {Kiinnitä ratsu kuningattareen.} c6 f4 {Aja ratsu pois.} cxb5 fxe5 {Lyö takaisin ja avaa f-linja.} dxe5 Be3 {Kehitä ja valmistele linnoitus.} a5 O-O {Kuningas turvaan, torni f-linjalle.} a4 Qxb5 {Sotilas takaisin. | Tasainen peli: olet kehityksessä edellä.}',
      },
      {
        id: 'd5',
        name: 'Hylätty 4...d5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 {Musta palauttaa sotilaan.} exd5 {Lyö.} Qxd5 cxd4 {Lyö takaisin: iso keskusta.} Bg4 Be2 {Pura kiinnitys.} Bb4+ Nc3 {Torju shakki kehittäen.} Bxf3 Bxf3 {Lyö takaisin.} Qc4 Be3 {Suojaa d4 ja kehitä.} Bxc3+ bxc3 {Lyö: sotilas tukee d4:ää.} Qxc3+ Kf1 {Väistä: lähettiparisi korvaa sotilaan.} Nge7 Rc1 {Torni peliin tempolla.} Qa3 g3 {Tee kuninkaalle ruutu g2. | Tasainen: lähetit ja avoimet linjat vastaan sotilas.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 6...Bg4?',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 Bc4 Bg4 {Virhe: b7 ja f7 jäävät heikoiksi.} Qb3 {Hyökkää f7:ään ja b7:ään.} Qd7 Bxf7+ {Uhraa lähetti.} Qxf7 Qxb7 {Haarukka: torni a8 kaatuu.} Kd7 Qxa8 {Ota torni.} Bxf3 gxf3 {Lyö takaisin.} Qxf3 Rg1 {Torni turvaan ja avoimelle linjalle.} Nf6 Be3 {Suojaa f2 ja vapauta a1-torni. | Torni ratsua vastaan, ja mustan kuningas on auki.}',
      },
    ],
  },
  {
    id: 'g-goring-kumoa',
    name: 'Kumoa Göringin gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Göringin gambiittia vastaan musta palauttaa sotilaan heti ...d5:llä tai ...Nf6:lla. Valkealle jää eristetty d4-sotilas, joka on mustan helppo kohde.',
    ideas: ideas('4...d5 tai 4...Nf6 hylkää gambiitin.', 'Kiinnitä f3-ratsu ...Bg4:llä.', '...Qc4 estää valkean linnoituksen.', 'd4-sotilas on heikkous.'),
    lines: [
      {
        id: 'd5',
        name: 'Hylkää 4...d5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 {Palauta sotilas ja iske keskustaan.} exd5 Qxd5 {Lyö: kuningatar keskelle.} cxd4 Bg4 {Kiinnitä ratsu.} Be2 Bb4+ {Shakki kehittäen.} Nc3 Bxf3 {Vaihda puolustaja.} Bxf3 Qc4 {Estä valkean linnoitus.} Be3 Nge7 {Kehitä ja valmistele linnoitus.} Rc1 Rd8 {Paina d4-sotilasta.} a3 Bxc3+ {Vaihda: lähetti oli uhattuna.} Rxc3 Qe6 {Väistä ja kiinnitä e3-lähetti. | Vankka asema: d4 tarvitsee jatkuvaa suojaa.}',
      },
      {
        id: 'nf6',
        name: 'Hylkää 4...Nf6',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 c3 Nf6 {Hyökkää e4:ään.} e5 Nd5 {Ratsu keskelle.} cxd4 d6 {Iske e5:een.} Bc4 Nb6 {Väistä tempolla.} Bb5 dxe5 {Lyö.} Nxe5 Bd7 {Haasta lähetti.} Bxc6 Bxc6 {Lyö lähetillä: g2 on nyt uhattuna.} Nxc6 bxc6 {Lyö takaisin: c6 vahvistaa d5-ruutua.} O-O Be7 {Kehitä.} Nc3 O-O {Kuningas turvaan. | Tasainen: d4-sotilas on heikko, d5 on ratsusi ruutu.}',
      },
    ],
  },
  {
    id: 'g-kuninkaan-kumoa',
    name: 'Kumoa kuninkaan gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Kuninkaan gambiittia vastaan musta ottaa sotilaan ja palauttaa sen oikealla hetkellä, tai pitää sen ...g5:llä. Tärkeintä on kehittää nappulat ja pitää kuningas turvassa.',
    ideas: ideas('Ota sotilas: 2...exf4.', '...d5 palauttaa sotilaan ja avaa pelin.', 'Fischerin ...d6 ja ...g5 pitävät sotilaan.', 'Linnoita ajoissa.'),
    lines: [
      {
        id: 'moderni',
        name: 'Moderni 3...d5',
        pgn: 'e4 e5 {Vastaa keskustaan.} f4 exf4 {Ota sotilas.} Nf3 d5 {Palauta sotilas ja avaa peli.} exd5 Nf6 {Kehitä ja hyökkää d5:een.} Bc4 Nxd5 {Lyö sotilas takaisin.} O-O Be7 {Kehitä ja valmistele linnoitus.} d4 O-O {Linnoita.} Bxd5 Qxd5 {Lyö takaisin.} Bxf4 Qd8 {Väistä ennen kuin Nc3 hyökkää.} Qd3 Nc6 {Kehitä ja uhkaa ...Nb4.} a3 Bf6 {Paina d4-sotilasta.} c3 Ne7 {Ratsu kohti f5:tä ja d5:tä. | Tasainen peli: sinulla on lähettipari.}',
      },
      {
        id: 'fischer',
        name: 'Fischer 3...d6',
        pgn: 'e4 e5 f4 exf4 Nf3 d6 {Fischerin puolustus: estä Ne5.} d4 g5 {Pidä sotilas.} h4 g4 {Aja ratsu pois.} Ng1 Qf6 {Paina f4:ää ja d4:ää.} Nc3 Ne7 {Kehitä.} Nge2 Bh6 {Suojaa f4.} Qd2 Nbc6 {Kehitä ja paina d4:ää.} g3 Bg7 {Lähetti pitkälle lävistäjälle: d4 on uhattuna.} Qxf4 Nxd4 {Voita keskustan sotilas.} Qxf6 Bxf6 {Lyö takaisin.} Nxd4 Bxd4 {Lyö ja hallitse keskustaa. | Sotilas plussalla ja hyökkäys on ohi.}',
      },
      {
        id: 'lahetti',
        name: 'Lähettigambiitti 3.Bc4',
        pgn: 'e4 e5 f4 exf4 Bc4 Nf6 {Kehitä ja hyökkää e4:ään.} Nc3 c6 {Valmistele ...d5.} Bb3 d5 {Iske keskustaan.} exd5 cxd5 {Lyö takaisin.} d4 Bd6 {Suojaa f4 ja kehitä.} Nge2 O-O {Kuningas turvaan.} O-O g5 {Suojaa f4: sotilasetu säilyy.} h4 h6 {Pidä sotilasketju ehjänä.} g3 Qd7 {Kuningatar kohti h3-ruutua. | Terävä asema, jossa sinulla on hieman parempi peli.}',
      },
    ],
  },
  {
    id: 'g-wieni-kumoa',
    name: 'Kumoa wieniläinen gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Wieniläistä gambiittia vastaan musta iskee keskustaan 3...d5:llä. Ratsu e4:ssä on vahva, ja valkean hyökkäys pysähtyy, kun musta linnoittaa ja avaa f-linjan itse.',
    ideas: ideas('3...d5 vastaa sivuiskuun keskustaiskulla.', 'Ratsu e4:ään keskelle.', 'Muista ...Nxc3 ennen kuin ratsu jää loukkuun.', '...f5 ja ...f6 avaavat linjan mustalle.'),
    lines: [
      {
        id: 'be7',
        name: '5...Be7 ja ...f5',
        pgn: 'e4 e5 Nc3 Nf6 {Kehitä ja paina e4:ää.} f4 d5 {Iske keskustaan.} fxe5 Nxe4 {Ratsu keskelle.} Nf3 Be7 {Kehitä ja valmistele linnoitus.} d4 O-O {Linnoita.} Bd3 f5 {Tue ratsua.} exf6 Bxf6 {Lyö takaisin.} O-O Nc6 {Kehitä ja paina d4:ää.} Nxe4 dxe4 {Lyö: sotilas haarukoi lähetin ja ratsun.} Bxe4 Nxd4 {Voita sotilas takaisin.} c3 Nxf3+ {Vaihda ja yksinkertaista. | Tasainen peli: sinulla on lähettipari.}',
      },
      {
        id: 'bg4',
        name: '5...Bg4 6.Qe2',
        pgn: 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Bg4 {Kiinnitä ratsu.} Qe2 {Valkea hyökkää e4-ratsuun.} Nxc3 {Lyö heti: muuten ratsu jää loukkuun.} bxc3 Nc6 {Kehitä ja paina e5:tä.} d4 Be7 {Kehitä ja valmistele linnoitus.} Qf2 f6 {Haasta e5-sotilas.} exf6 Bxf6 {Lyö ja kehitä.} Bd3 O-O {Kuningas turvaan, torni f-linjalle.} O-O Bxf3 {Vaihda d4-sotilaan puolustaja. | Tasainen peli: valkean c-sotilaat ovat heikkoja.}',
      },
      {
        id: 'exd5',
        name: '4.exd5 exf4',
        pgn: 'e4 e5 Nc3 Nf6 f4 d5 exd5 {Valkea lyö ensin.} exf4 {Lyö sotilas: e-linja aukeaa.} Nf3 Nxd5 {Lyö takaisin.} Nxd5 Qxd5 {Lyö takaisin.} d4 Be7 {Kehitä.} Bxf4 {Virhe: lähetti jää suojatta.} Qe4+ {Shakki ja hyökkäys f4:ään! | Haarukka: lähetti kaatuu.}',
      },
    ],
  },
  {
    id: 'g-alien',
    name: 'Alien-gambiitti',
    side: 'w',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Alien-gambiitissa (1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7) valkea uhraa ratsun f7:ssä. Moottorin mukaan uhri on virhe, mutta pikapelissä mustan kuningas on vaikea puolustaa.',
    ideas: ideas('Rehellisesti: oikein puolustettuna musta on selvästi paremmin.', 'Bc4+ ja Ne5+ ajavat kuningasta.', 'Ansat: ...Bc5? ja ...Qxd4?? hävitään heti.', 'Käytä pikapelissä, älä pitkissä peleissä.'),
    lines: [
      {
        id: 'e6',
        name: '7...e6',
        pgn: 'e4 {Sotilas keskustaan.} c6 d4 {Ota keskusta.} d5 Nc3 {Kehitä ja suojaa e4.} dxe4 Nxe4 {Lyö takaisin.} Nf6 Ng5 {Ratsu kohti f7:ää.} h6 Nxf7 {Alien: uhraa ratsu f7:ssä!} Kxf7 Bc4+ {Shakki: kuningas ei pääse turvaan.} e6 Nf3 {Kehitä ja valmistele Ne5+.} Bd6 Qe2 {Paina e6:ta.} Nd5 Bb3 {Lähetti pysyy lävistäjällä.} Nd7 c4 {Aja d5-ratsu pois.} Nf4 Bxf4 {Vaihda mustan paras nappula.} Bxf4 g3 {Aja lähetti pois ja valmistele hyökkäys.} Bc7 O-O-O {Linnoita ja tuo torni d-linjalle. | Ratsu takana: etsi uhkia e6:ta vastaan.}',
      },
      {
        id: 'be6',
        name: '7...Be6',
        pgn: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Bc4+ Be6 {Musta torjuu lähetillä.} Bxe6+ {Lyö ja aja kuningas esiin.} Kxe6 Nf3 {Kehitä ja uhkaa Ne5:tä.} Kf7 O-O {Linnoita ja tuo torni peliin.} e6 Ne5+ {Shakki: ratsu hallitsee g6- ja f7-ruutuja.} Kg8 Re1 {Torni e-linjalle: e6 on heikko.} Nbd7 Nd3 {Vältä vaihtoja, kun olet takana. | Musta on paremmin, mutta kuningas ja h8-torni ovat ahtaalla.}',
      },
      {
        id: 'ansa-bc5',
        name: 'Ansa 8...Bc5?',
        pgn: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Bc4+ e6 Nf3 Bc5 {Virhe: lähetti hyökkää d4:ään.} Ne5+ {Shakki! Linja c4–f7 aukeaa.} Ke8 dxc5 {Lyö lähetti.} Qxd1+ Kxd1 {Lyö takaisin.} Nbd7 Ng6 {Hyökkää torniin ja vältä vaihto.} Rh7 Re1 {Torni e-linjalle: e6 on uhattuna. | Sotilas plussalla ja mustan nappulat ovat jumissa.}',
      },
    ],
  },
  {
    id: 'g-alien-kumoa',
    name: 'Kumoa Alien-gambiitti',
    side: 'b',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Alien-gambiittia vastaan musta ottaa ratsun ja palauttaa rauhallisesti kuninkaan turvaan. Kuningattarien vaihto lopettaa hyökkäyksen ja ylimääräinen nappula ratkaisee.',
    ideas: ideas('Ota ratsu: 6...Kxf7.', 'Torju shakit kehittävillä siirroilla.', 'Vaihda kuningattaret, niin hyökkäys loppuu.', 'Kuningas turvaan g8:aan.'),
    lines: [
      {
        id: 'e6',
        name: '7...e6 ja kuningattarien vaihto',
        pgn: 'e4 c6 {Caro-Kann.} d4 d5 {Iske keskustaan.} Nc3 dxe4 {Lyö.} Nxe4 Nf6 {Kehitä ja haasta ratsu.} Ng5 h6 {Aja ratsu.} Nxf7 Kxf7 {Ota ratsu.} Bc4+ e6 {Torju ja avaa lähetin linja.} Nf3 Bd6 {Kehitä: Ne5+ ei pelota.} Ne5+ Bxe5 {Lyö ratsu.} dxe5 Qxd1+ {Vaihda kuningattaret.} Kxd1 Nd5 {Ratsu keskelle.} Bd2 b6 {Valmistele ...Ba6 tai ...Bb7.} h4 Rd8 {Torni samalle linjalle kuninkaan kanssa. | Nappula plussalla: vaihda upseereita ja voita loppupeli.}',
      },
      {
        id: 'be6',
        name: '7...Be6',
        pgn: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Bc4+ Be6 {Torju shakki lähetillä.} Bxe6+ Kxe6 {Lyö takaisin.} Qe2+ Kf7 {Kuningas takaisin turvaan.} Nf3 Nbd7 {Kehitä ja suojaa e5.} Ne5+ Nxe5 {Lyö.} dxe5 Nd5 {Ratsu keskelle. | Nappula plussalla ja kuningas turvassa.}',
      },
      {
        id: 'nf3',
        name: '7.Nf3',
        pgn: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Nf3 e6 {Avaa tie lähetille.} Bd3 Bd6 {Kehitä.} O-O Nbd7 {Kehitä.} c4 Re8 {Torni peliin ja kuningas g8:aan.} c5 Bc7 {Väistä ja pidä lävistäjä.} Re1 Kg8 {Kuningas turvaan: linnoitus käsin tehtynä.} a4 Nf8 {Suojaa e6 ja h7. | Nappula plussalla ja kuningas turvassa. Jatka ...b6.}',
      },
    ],
  },
  {
    id: 'g-blackmar',
    name: 'Blackmar–Diemerin gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Blackmar–Diemerin gambiitissa (1.d4 d5 2.e4 dxe4 3.Nc3 Nf6 4.f3) valkea uhraa sotilaan. f-linja aukeaa, ja nappulat suuntaavat kuningasta kohti. Moottorin mukaan musta on hieman paremmin, mutta puolustaminen on vaikeaa.',
    ideas: ideas('Rehellisesti: oikein puolustettuna musta pitää sotilaan.', 'Nxf3, Bd3 ja O-O: kaikki nappulat peliin nopeasti.', 'Qe1–h4 tai Qf3 tuo kuningattaren hyökkäykseen.', 'Ansa: ...Qxd4? Qxb7 voittaa.'),
    lines: [
      {
        id: 'teichmann',
        name: 'Teichmann 5...Bg4',
        pgn: 'd4 {Sotilas keskustaan.} d5 e4 {Blackmar–Diemer: uhraa sotilas.} dxe4 Nc3 {Kehitä ja paina e4:ää.} Nf6 f3 {Tarjoa toinenkin sotilas.} exf3 Nxf3 {Lyö ratsulla: kehitys ensin.} Bg4 h3 {Kysy lähetiltä.} Bxf3 Qxf3 {Lyö kuningattarella.} c6 Be3 {Suojaa d4.} e6 Bd3 {Lähetti kohti h7:ää.} Nbd7 O-O {Linnoita, f-linja on auki.} Be7 Rae1 {Toinenkin torni hyökkäykseen.} O-O g4 {Aja sotilaat kuningasta kohti.} Nb6 g5 {Aja f6-ratsu, kuninkaan puolustaja, pois. | Sotilas takana, mutta hyökkäys on vaarallinen.}',
      },
      {
        id: 'euwe',
        name: 'Euwe 5...e6',
        pgn: 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 {Musta avaa lähetin tien.} Bg5 {Kiinnitä ratsu.} Be7 Bd3 {Lähetti kohti kuningasta.} Nbd7 O-O {Linnoita.} h6 Bh4 {Pidä kiinnitys.} O-O Qe1 {Kuningatar kohti h4:ää.} c5 Kh1 {Väistä ajoissa: lävistäjä g1:een aukeaa.} cxd4 Nxd4 {Lyö ja keskitä ratsu.} Nc5 Rd1 {Torni kuningatarta vastaan.} Bd7 Bc4 {Säilytä lähetti ja paina e6:ta. | Sotilas takana, mutta kaikki nappulasi pelaavat.}',
      },
      {
        id: 'bogoljubov',
        name: 'Bogoljubov 5...g6',
        pgn: 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 g6 {Musta fianketoi lähetin.} Bc4 {Lähetti kohti f7:ää.} Bg7 O-O {Linnoita.} O-O Qe1 {Kuningatar kohti h4:ää.} Nc6 Qh4 {Seuraavaksi Bh6 ja lähettien vaihto.} Bg4 Be3 {Suojaa d4 ja yhdistä tornit.} Bxf3 Rxf3 {Torni hyökkäykseen f-linjaa pitkin.} e5 Rd1 {Torni tukee d4:ää. | Musta on paremmin, mutta tarvitsee tarkkoja siirtoja.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 7...Qxd4?',
        pgn: 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 Bg4 h3 Bxf3 Qxf3 Qxd4 {Virhe: musta ahnehtii sotilaan.} Qxb7 {Lyö b7 ja uhkaa tornia.} Qe5+ Be2 {Torju shakki. | Torni a8:ssa jää kiinni, valkea voittaa.}',
      },
    ],
  },
  {
    id: 'g-blackmar-kumoa',
    name: 'Kumoa Blackmar–Diemer',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Blackmar–Diemeriä vastaan musta ottaa sotilaan ja kehittää rauhallisesti. Teichmannin muunnelma vaihtaa hyökkäävän ratsun pois, ja c6–e6-rakenne on kivenkova.',
    ideas: ideas('Ota sotilas: 4...exf3.', 'Bg4xf3 vaihtaa valkean parhaan hyökkääjän.', 'c6 ja e6: lähetti d6:lle ja kuningas turvaan.', 'Jos valkea lyö kuningattarella 5.Qxf3, lyö d4.'),
    lines: [
      {
        id: 'teichmann',
        name: 'Teichmann 5...Bg4',
        pgn: 'd4 d5 {Sotilas keskustaan.} e4 dxe4 {Ota sotilas.} Nc3 Nf6 {Suojaa e4.} f3 exf3 {Ota toinenkin.} Nxf3 Bg4 {Kiinnitä ratsu.} h3 Bxf3 {Vaihda hyökkääjä pois.} Qxf3 c6 {Sulje lävistäjä b7:ään.} Be3 e6 {Avaa lähetin tie.} Bd3 Nbd7 {Kehitä.} O-O Bd6 {Lähetti peliin, sitten linnoitus.} Ne4 Be7 {Säilytä lähettipari ja pysy vankkana.} c3 O-O {Kuningas turvaan. | Sotilas plussalla. Vaihda nappuloita, niin hyökkäys hiipuu.}',
      },
      {
        id: 'ryder',
        name: '5.Qxf3 Qxd4',
        pgn: 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Qxf3 {Ryderin gambiitti: valkea uhraa toisenkin.} Qxd4 {Ota se.} Be3 Qg4 {Tarjoa kuningattarien vaihtoa.} Qf2 e5 {Sotilas keskelle.} Nf3 Bb4 {Kiinnitä c3-ratsu.} Nxe5 Qe4 {Hyökkää yhtä aikaa ratsuun ja lähettiin.} Nc4 Qe7 {Väistä ja pidä paine e-linjalla.} O-O-O Bxc3 {Riko valkean linnoitus.} bxc3 Be6 {Kehitä ja uhkaa c4-ratsua. | Sotilas plussalla ja turvallisempi kuningas.}',
      },
      {
        id: 'lemberger',
        name: 'Hylkää: 3...e5',
        pgn: 'd4 d5 e4 dxe4 Nc3 e5 {Lembergerin vastagambiitti.} dxe5 Qxd1+ {Vaihda kuningattaret.} Kxd1 Nc6 {Hyökkää e5:een.} Bf4 Bf5 {Kehitä.} Nge2 Nge7 {Valmistele ...Ng6 e5-sotilasta vastaan.} Ng3 O-O-O+ {Linnoita ja anna samalla shakki.} Kc1 Be6 {Väistä: lähetti oli uhattuna.} Ngxe4 Ng6 {Hyökkää e5:een ja f4:ään.} Bg3 Ngxe5 {Sotilas takaisin. | Tasainen materiaali, ja sinä olet kehityksessä edellä.}',
      },
    ],
  },
  // ───────────── Black gambits ─────────────
  {
    id: 'g-marshall',
    name: 'Marshallin hyökkäys',
    side: 'b',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Marshallin hyökkäyksessä (espanjalainen, 8.c3 d5) musta uhraa e-sotilaan. Vastineeksi musta saa nopean hyökkäyksen valkean kuningasta vastaan: kuningatar h3:een ja tornit e-linjalle.',
    ideas: ideas('...d5 uhraa sotilaan hyökkäyksen vuoksi.', 'Lähetti d6:ssa ja kuningatar h3:ssa painavat kuningasta.', '...Bg4 ja ...Re6–h6 tuovat lisää hyökkääjiä.', 'Huippushakissakin täysin korrekti.'),
    lines: [
      {
        id: 'paa',
        name: 'Pääjatko 12.d4',
        pgn: 'e4 e5 {Vastaa keskustaan.} Nf3 Nc6 {Kehitä ja suojaa e5.} Bb5 a6 {Kysy lähetiltä.} Ba4 Nf6 {Kehitä ja hyökkää e4:ään.} O-O Be7 {Kehitä ja valmistele linnoitus.} Re1 b5 {Aja lähetti pois.} Bb3 O-O {Linnoita.} c3 d5 {Marshall: uhraa sotilas!} exd5 Nxd5 {Lyö takaisin.} Nxe5 Nxe5 {Lyö.} Rxe5 c6 {Tue ratsua d5:ssä.} d4 Bd6 {Lähetti kohti valkean kuningasta.} Re1 Qh4 {Kuningatar hyökkäykseen.} g3 Qh3 {Kuningatar h3:een.} Be3 Bg4 {Kehitä tempolla.} Qd3 Rae8 {Torni e-linjalle.} Nd2 Re6 {Torni kohti f- tai h-linjaa. | Sotilas takana, mutta hyökkäys korvaa sen.}',
      },
      {
        id: 'd3',
        name: '12.d3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d3 {Valkea pelaa rauhallisesti.} Bd6 {Lähetti kohti valkean kuningasta.} Re1 Qh4 {Kuningatar hyökkäykseen.} g3 Qh3 {Kuningatar h3:een.} Re4 {Valkea tuo tornin puolustukseen.} Qf5 {Hyökkää torniin.} Nd2 Qg6 {Kuningatar g-linjalle. | Paine jatkuu ja peli on tasan.}',
      },
      {
        id: 'd4',
        name: '9.d4',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 d4 {Valkea ei ota sotilasta.} exd4 {Lyö.} e5 Ne4 {Ratsu keskelle.} cxd4 Bg4 {Kiinnitä ratsu.} Nc3 Nxc3 {Vaihda keskustan ratsut.} bxc3 Qd7 {Kehitä ja vapauta d5-sotilaan tuki tornille.} h3 Bh5 {Säilytä kiinnitys. | Tasainen peli: paina d4:ää ja jatka ...Na5.}',
      },
    ],
  },
  {
    id: 'g-marshall-kumoa',
    name: 'Kumoa Marshallin hyökkäys',
    side: 'w',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Marshallia vastaan valkea voi välttää gambiitin kokonaan anti-Marshall-siirroilla 8.h3 tai 8.a4. Jos sotilas otetaan, puolustus on tarkka: g3, Be3 ja Nd2.',
    ideas: ideas('8.h3 ja d3 välttävät ...d5-iskun.', '8.a4 painaa b5:tä.', 'Hyväksytyssä: g3 ja Qd3 torjuvat hyökkäyksen.', 'a4 tuo a1-tornin peliin.'),
    lines: [
      {
        id: 'h3',
        name: 'Anti-Marshall 8.h3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O h3 {Anti-Marshall: ei c3:a, ei ...d5-gambiittia.} Bb7 d3 {Tue e4 ja pelaa rauhallisesti.} d6 a3 {Pidä lähetille paikka.} Na5 Ba2 {Säilytä lähetti.} c5 Nbd2 {Kehitä ratsu kohti f1:tä. | Rauhallinen espanjalainen ilman riskejä.}',
      },
      {
        id: 'a4',
        name: 'Anti-Marshall 8.a4',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 {Paina b5:tä.} Bb7 d3 {Tue e4.} d6 Nc3 {Kehitä ja paina b5:tä.} Na5 Ba2 {Säilytä lähetti.} b4 Ne2 {Ratsu kohti g3:a. | Tasainen ja turvallinen peli.}',
      },
      {
        id: 'paa',
        name: 'Hyväksytty: puolustus',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 {Hyväksy haaste: c3 sallii Marshallin.} d5 exd5 {Ota sotilas.} Nxd5 Nxe5 {Lyö toinenkin.} Nxe5 Rxe5 {Lyö takaisin.} c6 d4 {Ota keskusta ja avaa lähetin tie.} Bd6 Re1 {Torni takaisin turvaan.} Qh4 g3 {Torju matti h2:ssa.} Qh3 Be3 {Kehitä ja suojaa.} Bg4 Qd3 {Kuningatar puolustukseen.} Rae8 Nd2 {Kehitä viimeinen nappula.} Re6 a4 {Tuo a1-torni peliin.} Qh5 {Sotilas plussalla ja puolustus kestää.}',
      },
    ],
  },
  {
    id: 'g-benko',
    name: 'Benkon gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Benkon gambiitissa (1.d4 Nf6 2.c4 c5 3.d5 b5) musta uhraa b-sotilaan. Vastineeksi a- ja b-linjat aukeavat ja lähetti g7:ssä painaa pitkää lävistäjää koko pelin ajan.',
    ideas: ideas('a- ja b-linjat tornien käyttöön.', 'Lähetti g7:ssä painaa a1–h8-lävistäjää.', 'Paine kestää loppupeliin asti.', 'Qa5 ja tornit a- ja b-linjoilla.'),
    lines: [
      {
        id: 'paa',
        name: 'Hyväksytty 5.bxa6',
        pgn: 'd4 Nf6 {Kehitä ratsu.} c4 c5 {Iske keskustaan.} d5 b5 {Benkon gambiitti: uhraa sotilas.} cxb5 a6 {Uhraa lisää: linjat aukeavat.} bxa6 g6 {Lähetti g7:ään.} Nc3 Bxa6 {Lyö takaisin ja vaihda lähetti.} e4 Bxf1 {Vaihda: valkea menettää linnoituksen.} Kxf1 d6 {Avaa tie ja tue c5.} Nf3 Bg7 {Lähetti pitkälle lävistäjälle.} g3 O-O {Linnoita.} Kg2 Nbd7 {Kehitä.} Re1 Qa5 {Kuningatar painamaan kuningatarsivustaa. | Sotilas takana, mutta pitkä paine.}',
      },
      {
        id: 'e3',
        name: '5.e3',
        pgn: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 e3 {Valkea palauttaa sotilaan.} g6 {Kehitä lähetti.} Nc3 Bg7 {Lähetti pitkälle lävistäjälle.} a4 O-O {Linnoita.} Nf3 axb5 {Lyö.} Bxb5 Ba6 {Vaihda lähetit.} O-O Bxb5 {Vaihda valkean hyvä lähetti.} Nxb5 Na6 {Ratsu kohti b4-ruutua.} Nc3 Qb8 {Paina b-linjaa: b2 on kohde. | Sotilas takana, mutta a- ja b-linjat ovat sinun.}',
      },
      {
        id: 'b6',
        name: '5.b6',
        pgn: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 {Valkea palauttaa sotilaan.} Qxb6 {Lyö takaisin.} Nc3 d6 {Tue c5.} e4 g6 {Kehitä lähetti.} Nf3 Bg7 {Lähetti pitkälle lävistäjälle.} Nd2 O-O {Linnoita.} Be2 Nbd7 {Kehitä ja hallitse c5- ja e5-ruutuja.} O-O Qd8 {Väistä ajoissa: Nc4 olisi hyökännyt.} a4 a5 {Pysäytä a-sotilas ja ota b4-ruutu. | Vankka peli: ratsu voi mennä b4:ään.}',
      },
      {
        id: 'nf3',
        name: 'Hylätty 4.Nf3',
        pgn: 'd4 Nf6 c4 c5 d5 b5 Nf3 {Valkea ei ota sotilasta.} Bb7 {Paina d5:tä.} a4 bxc4 {Lyö.} Nc3 g6 {Kehitä lähetti.} e4 d6 {Tue c5 ja avaa tie.} Bxc4 Bg7 {Lähetti pitkälle lävistäjälle.} O-O O-O {Kuningas turvaan.} Re1 Nbd7 {Kehitä viimeinen ratsu.} h3 a5 {Ota b4-ruutu haltuun. | Vankka, mutta hieman ahdas asema. Jatka ...Ba6.}',
      },
    ],
  },
  {
    id: 'g-benko-kumoa',
    name: 'Kumoa Benkon gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Benkoa vastaan valkea voi palauttaa sotilaan 5.b6:lla tai pitää sen ja linnoittaa käsin Kg2:lla. Tärkeintä on keskustan e4–e5-isku ennen kuin mustan paine kasvaa.',
    ideas: ideas('5.b6 palauttaa sotilaan ja sulkee linjat.', 'Hyväksytyssä: Kf1–g2 ja Re1.', 'e4–e5 iskee mustan keskustaan.', 'a4–a5 hillitsee kuningatarsivustaa.'),
    lines: [
      {
        id: 'b6',
        name: '5.b6',
        pgn: 'd4 {Ota keskusta.} Nf6 c4 {Lisää tilaa.} c5 d5 {Työnnä ja vie tilaa.} b5 cxb5 {Ota sotilas.} a6 b6 {Palauta sotilas: linjat pysyvät kiinni.} Qxb6 Nc3 {Kehitä.} d6 e4 {Ota keskusta.} g6 Nf3 {Kehitä.} Bg7 a4 {Hillitse ...c4 ja ...b5.} O-O a5 {Aja kuningatar.} Qb7 Be2 {Kehitä ja linnoita seuraavaksi.} Bg4 O-O {Kuningas turvaan.} Nbd7 Ra3 {Suojaa c3 ja b3: b2 on helpompi pitää.} Rfb8 Qc2 {Suojaa b2 ja e4. | Tilaa enemmän: a5-sotilas pitää mustaa ahtaalla.}',
      },
      {
        id: 'nf3',
        name: '4.Nf3',
        pgn: 'd4 Nf6 c4 c5 d5 b5 Nf3 {Kehitä ensin.} g6 cxb5 {Ota sotilas nyt.} a6 Qc2 {Suojaa b- ja c-linjaa.} Bg7 e4 {Ota keskusta.} O-O a4 {Pidä b5-sotilas.} e6 dxe6 {Vaihda: avoin peli sopii sinulle.} dxe6 Nc3 {Kehitä ja vahvista b5:tä.} axb5 Bxb5 {Lyö lähetillä ja kehity.} Bb7 Be3 {Kehitä ja paina c5:tä. | Hyvä asema: vapaa a-sotilas ja parempi kehitys.}',
      },
      {
        id: 'paa',
        name: 'Hyväksytty ja e5',
        pgn: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 {Ota toinenkin sotilas.} g6 Nc3 {Kehitä.} Bxa6 e4 {Ota keskusta.} Bxf1 Kxf1 {Lyö takaisin: linnoitus käsin.} d6 Nf3 {Kehitä.} Bg7 g3 {Tee kuninkaalle paikka.} O-O Kg2 {Kuningas turvaan.} Nbd7 Re1 {Valmistele e5.} Qa5 e5 {Iske keskustaan. | Sotilas plussalla ja aloite.}',
      },
    ],
  },
  {
    id: 'g-budapest',
    name: 'Budapestin gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Budapestin gambiitissa (1.d4 Nf6 2.c4 e5) musta uhraa e-sotilaan, mutta voittaa sen yleensä takaisin ratsuilla. Peli on aktiivinen ja täynnä ansoja.',
    ideas: ideas('Ratsu g4:ssä hyökkää e5:een.', '...Nc6 ja ...Qe7 voittavat sotilaan takaisin.', 'Bb4+ kehittää shakilla.', 'Ansa: a3? Ngxe5 axb4?? Nd3#.'),
    lines: [
      {
        id: 'bf4',
        name: 'Pääjatko 4.Bf4',
        pgn: 'd4 Nf6 {Kehitä ratsu.} c4 e5 {Budapest: uhraa sotilas.} dxe5 Ng4 {Hyökkää e5:een.} Bf4 Nc6 {Kolmas hyökkääjä e5:een.} Nf3 Bb4+ {Shakki kehittäen.} Nbd2 Qe7 {Neljäs hyökkääjä e5:een.} e3 Ngxe5 {Voita sotilas takaisin.} Nxe5 Nxe5 {Lyö takaisin.} Be2 O-O {Linnoita.} O-O Bxd2 {Vaihda ratsu.} Qxd2 d6 {Tue ratsua.} Bg3 b6 {Valmistele lähetti b7:ään.} f3 a5 {Pysäytä b4-siirto. | Tasainen materiaali ja vankka asema. Jatka ...Bb7.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 7.a3? Nd3#',
        pgn: 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 {Virhe: valkea hyökkää lähettiin.} Ngxe5 {Lyö ja anna valkean ottaa lähetti.} axb4 {Valkea ottaa lähetin.} Nd3# {Matti! | Kaksoisshakki ja matti d3:ssa.}',
      },
      {
        id: 'nf3',
        name: '4.Nf3',
        pgn: 'd4 Nf6 c4 e5 dxe5 Ng4 Nf3 {Valkea suojaa e5:tä.} Bc5 {Paina f2:ta.} e3 Nc6 {Kolmas hyökkääjä e5:een.} Be2 Ngxe5 {Voita sotilas takaisin.} Nxe5 Nxe5 {Lyö takaisin.} O-O O-O {Linnoita.} Nc3 Re8 {Torni e-linjalle.} b3 a5 {Turvaa c5-lähetti ja avaa tie tornille.} Bb2 Ra6 {Torni nousee: suunta on kuningassivusta.} Qd5 Bf8 {Väistä ja suojaa kuningasta.} Qd1 Rh6 {Torni hyökkäykseen! | Budapestin tunnettu suunnitelma: jatka ...Qh4.}',
      },
      {
        id: 'e4',
        name: '4.e4',
        pgn: 'd4 Nf6 c4 e5 dxe5 Ng4 e4 {Valkea palauttaa sotilaan keskustasta.} Nxe5 {Lyö.} f4 Nec6 {Väistä.} Be3 Bb4+ {Shakki kehittäen.} Nc3 Bxc3+ {Vaihda ja riko sotilaat.} bxc3 Qe7 {Paina e4:ää.} Bd3 d6 {Avaa tie lähetille.} Nf3 Na6 {Ratsu kohti c5-ruutua.} O-O Bd7 {Valmistele pitkä linnoitus.} Re1 O-O-O {Kuningas turvaan ja torni peliin. | Tasainen peli: c4- ja c3-sotilaat ovat kohteita.}',
      },
    ],
  },
  {
    id: 'g-budapest-kumoa',
    name: 'Kumoa Budapestin gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Budapestia vastaan valkea antaa sotilaan takaisin, mutta saa lähettiparin tai paremman rakenteen. Fajarowiczin 3...Ne4 kumotaan rauhallisella kehityksellä.',
    ideas: ideas('Bf4 ja Nf3 suojaavat e5:tä.', 'Nbd2 torjuu ...Bb4+ ilman rakenteen rikkoutumista.', 'Älä lyö b4:ää ...Ngxe5:n jälkeen.', 'b4 ja c5 laajentavat kuningatarsivustaa.'),
    lines: [
      {
        id: 'bf4',
        name: '4.Bf4 ja b4',
        pgn: 'd4 Nf6 c4 e5 dxe5 {Ota sotilas.} Ng4 Bf4 {Suojaa e5.} Nc6 Nf3 {Suojaa e5 vielä kerran.} Bb4+ Nbd2 {Torju shakki ratsulla.} Qe7 e3 {Avaa tie lähetille.} Ngxe5 Nxe5 {Lyö.} Nxe5 Be2 {Kehitä.} O-O O-O {Linnoita.} Bxd2 Qxd2 {Lyö takaisin.} d6 b4 {Laajenna kuningatarsivustalla. | Lähettipari ja tilaa.}',
      },
      {
        id: 'fajarowicz',
        name: 'Fajarowicz 3...Ne4',
        pgn: 'd4 Nf6 c4 e5 dxe5 Ne4 {Fajarowicz: ratsu e4:ään.} Nf3 {Kehitä rauhassa.} Bb4+ Bd2 {Torju shakki ja tarjoa vaihtoa.} Nxd2 Nbxd2 {Lyö takaisin.} Nc6 a3 {Kysy lähetiltä.} Bxd2+ Qxd2 {Lyö takaisin.} Qe7 Qc3 {Suojaa e5.} O-O Rd1 {Torni d-linjalle: d7 on uhan alla.} Re8 Rd5 {Lisää puolustaja e5:lle.} b6 h4 {Anna h-tornille tie h3:een. | Sotilas plussalla ja vankka asema.}',
      },
      {
        id: 'nf3',
        name: '4.Nf3',
        pgn: 'd4 Nf6 c4 e5 dxe5 Ng4 Nf3 {Kehitä ja suojaa e5.} Bc5 e3 {Torju paine f2:een.} Nc6 Be2 {Kehitä.} Ngxe5 Nxe5 {Lyö.} Nxe5 Nc3 {Kehitä.} O-O O-O {Linnoita.} d6 b3 {Valmistele lähetti b2:een.} Re8 Bb2 {Lähetti pitkälle lävistäjälle.} a5 Na4 {Haasta c5-lähetti.} Ba7 Nc3 {Palaa: ratsu siirtyy seuraavaksi d5:een. | Tilaa ja rauhallinen etu.}',
      },
    ],
  },
  {
    id: 'g-albin',
    name: 'Albinin vastagambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Albinin vastagambiitissa (1.d4 d5 2.c4 e5) musta uhraa e-sotilaan. Sotilas d4:ssä ahdistaa valkeaa, ja musta linnoittaa pitkälle hyökätäkseen kuningassivustalla. Moottori pitää valkeaa parempana, mutta ansoja on paljon.',
    ideas: ideas('Sotilas d4:ssä vie valkealta tilaa.', 'Linnoita pitkälle ja hyökkää ...Bh3:lla.', 'Lasker-ansa: 4.e3? Bb4+ ja korotus ratsuksi.', 'Rehellisesti: valkea on oikein pelattuna paremmin.'),
    lines: [
      {
        id: 'nge7',
        name: 'Pääjatko 5...Nge7',
        pgn: 'd4 d5 {Ota keskustaa.} c4 e5 {Albin: uhraa sotilas.} dxe5 d4 {Työnnä sotilas valkean alueelle.} Nf3 Nc6 {Kehitä ja tue d4.} g3 Nge7 {Ratsu kohti g6:ta: hae sotilas takaisin.} Bg2 Ng6 {Hyökkää e5:een.} O-O Ngxe5 {Voita sotilas takaisin.} Nxe5 Nxe5 {Lyö takaisin.} e3 dxe3 {Lyö: kuningattaret vaihtuvat.} Qxd8+ Kxd8 {Lyö takaisin.} Bxe3 Nxc4 {Voita sotilas.} Bd4 c6 {Sulje g2-lähetin lävistäjä. | Sotilas plussalla, mutta valkealla on nopeampi kehitys. Pelaa tarkasti.}',
      },
      {
        id: 'g3',
        name: 'Klassinen 5...Be6',
        pgn: 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Be6 {Kehitä ja valmistele pitkä linnoitus.} Nbd2 Qd7 {Valmistele linnoitus.} Bg2 O-O-O {Linnoita pitkälle.} O-O Bh3 {Vaihda valkean tärkein puolustaja.} Qa4 Bxg2 {Vaihda valkean kuninkaan puolustaja.} Kxg2 h5 {Avaa h-linja tornille.} h4 Qg4 {Kuningatar lähelle kuningasta. | Kaksiteräinen: valkea on paremmin, mutta yksi virhe riittää.}',
      },
      {
        id: 'a3',
        name: '5.a3',
        pgn: 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6 a3 {Valkea valmistelee b4:ää.} Be6 {Kehitä ja valmistele pitkä linnoitus.} Nbd2 Qd7 {Valmistele linnoitus.} g3 Nge7 {Ratsu kohti g6:ta.} b4 Ng6 {Hyökkää e5:een.} Bg2 Ngxe5 {Sotilas takaisin.} O-O Nxf3+ {Vaihda puolustaja.} Nxf3 Be7 {Kehitä ja valmistele linnoitus.} Bb2 O-O {Kuningas turvaan. | Tasainen materiaali, mutta d4 vaatii tukea.}',
      },
      {
        id: 'lasker',
        name: 'Laskerin ansa 4.e3?',
        pgn: 'd4 d5 c4 e5 dxe5 d4 e3 {Virhe! Nf3 olisi ollut oikein.} Bb4+ {Ensin shakki, sitten lyönti.} Bd2 dxe3 {Lyö! Lähetti on syötti.} Bxb4 {Valkea ottaa lähetin.} exf2+ {Shakki!} Ke2 fxg1=N+ {Korota ratsuksi, niin se antaa shakin!} Ke1 Qh4+ {Kuningatar hyökkäykseen shakilla.} Kd2 Nc6 {Kehitä ja uhkaa b4-lähettiä. | Valkean kuningas on keskellä ja musta voittaa.}',
      },
    ],
  },
  {
    id: 'g-albin-kumoa',
    name: 'Kumoa Albinin vastagambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Albinia vastaan valkea pitää sotilaan Nf3:lla ja g3:lla ja hyökkää itse kuningatarsivustalla b4–b5:llä. Älä koskaan pelaa 4.e3?, koska siinä on Laskerin ansa.',
    ideas: ideas('4.Nf3, ei 4.e3?.', 'g3 ja Bg2 suojaavat kuninkaan.', 'b4–b5 hyökkää pitkää linnoitusta vastaan.', 'Qa4 iskee a7:ään.'),
    lines: [
      {
        id: 'bh3',
        name: 'Pääjatko ...Bh3',
        pgn: 'd4 {Ota keskusta.} d5 c4 {Lisää painetta d5:een.} e5 dxe5 {Ota sotilas.} d4 Nf3 {Kehitä: ei 4.e3?.} Nc6 g3 {Valmistele lähetti g2:een.} Be6 Nbd2 {Kehitä ja valmistele Nb3:a.} Qd7 Bg2 {Lähetti suojaa kuninkaan.} O-O-O O-O {Linnoita.} Bh3 Qa4 {Hyökkää a7:ään.} Bxg2 Kxg2 {Lyö takaisin.} f6 exf6 {Lyö ja avaa peli.} Nxf6 Nb3 {Hyökkää d4-sotilaaseen ja a5-ruutuun.} h5 h4 {Pysäytä mustan h-sotilas. | Sotilas plussalla, ja a7 ja d4 ovat kohteita.}',
      },
      {
        id: 'bg4',
        name: '5...Bg4',
        pgn: 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Bg4 {Musta kiinnittää ratsun.} Bg2 {Kehitä.} Qd7 O-O {Linnoita.} O-O-O Nbd2 {Kehitä.} Nge7 b4 {Hyökkää pitkää linnoitusta vastaan.} Ng6 b5 {Aja ratsu.} Ncxe5 Qa4 {Hyökkää a7:ään.} Kb8 Nb3 {Ratsu kohti a5- ja c5-ruutuja.} Qe6 c5 {Vie sotilaat kohti kuningasta. | Selvä etu: hyökkäyksesi on paljon nopeampi.}',
      },
      {
        id: 'nge7',
        name: '5...Nge7',
        pgn: 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Nge7 {Musta hakee sotilasta takaisin.} Bg2 {Kehitä.} Ng6 O-O {Linnoita.} Ngxe5 Nxe5 {Vaihda.} Nxe5 e3 {Iske d4:ään.} dxe3 Qxd8+ {Vaihda: musta menettää linnoituksen.} Kxd8 Rd1+ {Shakki avoimella linjalla.} Ke8 Bxe3 {Lyö ja kehitä.} Nxc4 Bd4 {Paina g7:ää. | Sotilas takana, mutta kehityksesi korvaa sen täysin.}',
      },
    ],
  },
  {
    id: 'g-schliemann',
    name: 'Schliemannin gambiitti',
    side: 'b',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Schliemannin gambiitissa (1.e4 e5 2.Nf3 Nc6 3.Bb5 f5) musta iskee heti e4:ään espanjalaista vastaan. Peli on terävää ja f-linja aukeaa mustan hyökkäykselle.',
    ideas: ideas('f5 iskee e4:ään heti.', 'Avoin f-linja tornille.', '...d5 ja ...Qg5 hyökkäävät.', 'Kuningas jää usein keskelle: pelaa aktiivisesti.'),
    lines: [
      {
        id: 'nc3',
        name: 'Pääjatko 4.Nc3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 {Schliemann: iske e4:ään.} Nc3 fxe4 {Lyö.} Nxe4 d5 {Hyökkää ratsuun.} Nxe5 dxe4 {Lyö ratsu.} Nxc6 Qg5 {Hyökkää g2:een ja b5:een.} Qe2 Nf6 {Kehitä ja suojaa.} f4 Qxf4 {Lyö sotilas.} Ne5+ c6 {Torju shakki ja hyökkää lähettiin.} d4 Qh4+ {Shakki.} g3 Qh3 {Kuningatar pysyy aktiivisena.} Bc4 Be6 {Vaihda lähetti. | Terävä ja tasainen peli.}',
      },
      {
        id: 'd3',
        name: '4.d3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 d3 {Valkea tukee e4:ää.} fxe4 {Lyö.} dxe4 Nf6 {Kehitä ja hyökkää e4:ään.} O-O d6 {Tue e5.} Nc3 Be7 {Kehitä ja valmistele linnoitus.} Qd3 a6 {Kysy lähetiltä.} Bc4 Na5 {Vaihda valkean paras lähetti.} Nd5 Nxc4 {Lyö lähetti.} Qxc4 c6 {Aja ratsu pois keskeltä. | Vankka asema: jatka ...Be6.}',
      },
      {
        id: 'd4',
        name: '4.d4',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 d4 {Valkea iskee keskustaan.} fxe4 {Lyö.} Nxe5 Nxe5 {Lyö.} dxe5 c6 {Hyökkää lähettiin.} Nc3 cxb5 {Ota lähetti.} Nxe4 d5 {Hyökkää ratsuun.} exd6 Nf6 {Kehitä ja vaihda ratsu.} O-O Bf5 {Kehitä ja hyökkää e4-ratsuun.} Nxf6+ Qxf6 {Lyö ja kehitä.} Re1+ Kf7 {Väistä f7:ään, tornit pääsevät peliin. | Nappula plussalla kahdesta sotilaasta.}',
      },
      {
        id: 'exf5',
        name: '4.exf5',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 exf5 {Valkea lyö.} e4 {Hyökkää ratsuun.} Qe2 Qe7 {Kiinnitä e4-sotilas.} Bxc6 dxc6 {Lyö kohti keskustaa: lähetit vapautuvat.} Nd4 Qe5 {Hyökkää ratsuun.} Nf3 Qe7 {Toista tai jatka. | Tasainen peli.}',
      },
    ],
  },
  {
    id: 'g-schliemann-kumoa',
    name: 'Kumoa Schliemannin gambiitti',
    side: 'w',
    level: 'Edistynyt',
    group: 'gambit',
    intro: 'Schliemannia vastaan valkea voi pelata rauhallisesti 4.d3:lla tai terävästi 4.Nc3:lla. Molemmissa valkea kehittää ensin ja iskee sitten mustan heikkoon e6-ruutuun ja avoimeen kuninkaaseen.',
    ideas: ideas('4.d3 tukee e4:ää ja kehittää rauhassa.', 'Bc4 painaa mustan heikkoa lävistäjää.', 'Nd5 hyppää heikkoon ruutuun.', 'Vaihda c6:ssa ja lyö e5.'),
    lines: [
      {
        id: 'd3',
        name: 'Rauhallinen 4.d3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 d3 {Tue e4 rauhassa.} fxe4 dxe4 {Lyö takaisin.} Nf6 O-O {Linnoita.} d6 Nc3 {Kehitä.} Be7 Bc4 {Lähetti mustan heikolle lävistäjälle.} Bg4 Nd5 {Ratsu heikkoon ruutuun.} Nxd5 Qxd5 {Lyö kuningattarella: kuningas ei pääse linnoittamaan.} Bh5 c3 {Estä ...Nd4.} Qd7 Be3 {Kehitä viimeinen lähetti. | Hyvä asema: d5-ruutu on sinun.}',
      },
      {
        id: 'nc3',
        name: 'Terävä 4.Nc3',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 f5 Nc3 {Kehitä ja suojaa e4.} fxe4 Nxe4 {Lyö takaisin.} Nf6 Nxf6+ {Vaihda ratsut.} Qxf6 Qe2 {Paina e5:tä e-linjalla.} Be7 Bxc6 {Vaihda puolustaja.} dxc6 Qxe5 {Lyö sotilas.} Bg4 Qxf6 {Vaihda kuningattaret: olet sotilaan edellä.} Bxf6 d3 {Vapauta c1-lähetti.} Bxf3 gxf3 {Lyö takaisin.} O-O-O Rb1 {Suojaa b2, niin lähetti pääsee liikkeelle. | Sotilas plussalla, mutta musta on aktiivinen.}',
      },
    ],
  },
  {
    id: 'g-from',
    name: 'Fromin gambiitti',
    side: 'b',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Fromin gambiitti (1.f4 e5) iskee hollantilaista avausta vastaan. Musta uhraa sotilaan ja hyökkää heti heikentynyttä valkean kuningasta vastaan.',
    ideas: ideas('Lähetti d6:ssa tähtää g3:een.', 'Ansa: 4.Nc3?? Qh4+ ja matti.', '...g5–g4 ajaa puolustavan ratsun pois.', 'Kuningattarien vaihdon jälkeenkin aktiivinen peli.'),
    lines: [
      {
        id: 'nf3',
        name: 'Pääjatko 4.Nf3 g5',
        pgn: 'f4 e5 {Fromin gambiitti.} fxe5 d6 {Uhraa sotilas: linjat aukeavat.} exd6 Bxd6 {Lyö: lähetti tähtää g3:een.} Nf3 g5 {Aja puolustava ratsu pois.} d4 g4 {Hyökkää ratsuun.} Ne5 Bxe5 {Lyö ratsu.} dxe5 Qxd1+ {Vaihda ja vie linnoitus.} Kxd1 Nc6 {Hyökkää e5:een.} Nc3 Be6 {Kehitä ja valmistele pitkä linnoitus.} Bf4 O-O-O+ {Linnoita ja anna samalla shakki.} Kc1 Nge7 {Ratsu kohti g6:ta: e5 on kohde.} e4 Rhg8 {Tue g-sotilasta. | Sotilas takana, mutta e5 on heikko ja nappulasi aktiivisia.}',
      },
      {
        id: 'g3',
        name: '5.g3',
        pgn: 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 g3 {Valkea suojaa g3:n.} g4 {Aja ratsu.} Nh4 Ne7 {Ratsu kohti g6:ta.} d4 Ng6 {Vaihda puolustaja.} Nxg6 hxg6 {Lyö kohti keskustaa: h-linja aukeaa.} Qd3 Nc6 {Kehitä.} c3 Qe7 {Paina e-linjaa ja valmistele linnoitus.} Bg2 Be6 {Kehitä.} Nd2 O-O-O {Linnoita ja tuo torni d-linjalle. | Kaikki nappulasi pelaavat: jatka ...f5.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 4.Nc3??',
        pgn: 'f4 e5 fxe5 d6 exd6 Bxd6 Nc3 {Virhe: g3 jää heikoksi.} Qh4+ {Shakki!} g3 Qxg3+ {Lyö: sotilas on kiinni.} hxg3 Bxg3# {Matti! | Lähetti ja f-linja: matti g3:ssa.}',
      },
      {
        id: 'nf6',
        name: '4...Nf6',
        pgn: 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 Nf6 {Kehitä rauhassa.} d4 Ng4 {Hyökkää e3:een ja h2:een.} Qd3 c5 {Iske d4:ään.} dxc5 Bxc5 {Lyö takaisin.} h3 Bf2+ {Shakki: valkea ei pääse enää linnoittamaan.} Kd1 Ne3+ {Haarukka: valkean on lyötävä.} Bxe3 Bxe3 {Lyö: sinulla on lähettipari.} Qxd8+ Kxd8 {Vaihda kuningattaret.} Na3 Ke7 {Kuningas keskelle, d8 vapaaksi tornille. | Sotilas takana, mutta lähettipari korvaa sen.}',
      },
    ],
  },
  {
    id: 'g-from-kumoa',
    name: 'Kumoa Fromin gambiitti',
    side: 'w',
    level: 'Keskitaso',
    group: 'gambit',
    intro: 'Fromin gambiittia vastaan valkea ottaa sotilaan ja puolustaa g3:n Nf3:lla. Kuningattarien vaihdon jälkeen valkea on sotilaan edellä ja kuningas on turvassa.',
    ideas: ideas('Nf3 on pakko: muuten Qh4+.', 'Älä pelaa 4.Nc3??.', 'Kuningattarien vaihto vie hyökkäyksen.', 'Bf4 ja Kc1 turvaavat kuninkaan.'),
    lines: [
      {
        id: 'g5',
        name: '4...g5',
        pgn: 'f4 {Hollantilainen avaus.} e5 fxe5 {Ota sotilas.} d6 exd6 {Ota toinenkin.} Bxd6 Nf3 {Pakko: torju ...Qh4+.} g5 d4 {Avaa tie lähetille.} g4 Ne5 {Ratsu keskelle.} Bxe5 dxe5 {Lyö takaisin.} Qxd1+ Kxd1 {Lyö takaisin.} Nc6 Bf4 {Suojaa e5.} Be6 Nc3 {Kehitä.} O-O-O+ Kc1 {Kuningas turvaan.} Nge7 e4 {Tue lähettiä ja ota keskusta.} Rhg8 Be3 {Vapauta f-linja ja suojaa d4. | Sotilas plussalla: pidä nappulat yhdessä.}',
      },
      {
        id: 'nf6',
        name: '4...Nf6',
        pgn: 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 Nf6 d4 {Ota keskusta.} Ng4 Qd3 {Suojaa h7–h2 ja e3.} c5 Qe4+ {Shakki ja hyökkäys g4:ään.} Be6 Ng5 {Hyökkää lähettiin.} Qf6 Nxe6 {Vaihda vahva lähetti.} Qxe6 Qxb7 {Lyö: a8-torni on uhattuna.} O-O Qxa8 {Ota torni.} Nc6 Qxc6 {Kuningatar olisi jäänyt loukkuun: vaihda se. | Saat kuningattaresta tornin ja ratsun.}',
      },
    ],
  },
  {
    id: 'g-stafford',
    name: 'Staffordin gambiitti',
    side: 'b',
    level: 'Aloittelija',
    group: 'gambit',
    intro: 'Staffordin gambiitti (1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6) on ansa-avaus. Moottorin mukaan musta on selvästi huonommin, mutta moni valkea astuu ansaan. Käytä pikapelissä.',
    ideas: ideas('Rehellisesti: hyvää puolustusta vastaan musta on huonommin.', 'Lähetti c5 ja ratsu g4 iskevät f2:een.', 'Bg5?? hävitään heti: Nxe4!', 'Qh4 ja ...Bg4 jatkavat hyökkäystä.'),
    lines: [
      {
        id: 'ansa-bg5',
        name: 'Ansa 6.Bg5??',
        pgn: 'e4 e5 {Vastaa keskustaan.} Nf3 Nf6 {Vastahyökkäys e4:ään.} Nxe5 Nc6 {Stafford: uhraa sotilas.} Nxc6 dxc6 {Lyö: linjat aukeavat lähetille.} d3 Bc5 {Lähetti kohti f2:ta.} Bg5 {Virhe! Kiinnitys ei pidä.} Nxe4 {Uhraa kuningatar!} Bxd8 Bxf2+ {Shakki.} Ke2 Bg4# {Matti! | Kaksi lähettiä ja ratsu tekevät matin.}',
      },
      {
        id: 'bc4',
        name: 'Ansa 6.Bc4?',
        pgn: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 Nc3 {Valkea kehittää.} Bc5 {Lähetti kohti f2:ta.} Bc4 {Virhe: f2 jää heikoksi.} Ng4 {Hyökkää f2:een.} Qf3 Ne5 {Hyökkää kuningattareen ja lähettiin.} Qe2 Qh4 {Kuningatar hyökkäykseen.} Bb3 Bg4 {Kehitä tempolla.} Qf1 Bh5 {Väistä ennalta f3:a ja h3:a.} d3 Rf8 {Torni tukee f-sotilaan etenemistä.} Nd1 f5 {Avaa f-linja kuningasta kohti. | Selvästi parempi: valkean nappulat ovat jumissa.}',
      },
      {
        id: 'e5',
        name: 'Ansa 5.e5 Ne4 6.d3?',
        pgn: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 e5 {Valkea ajaa ratsua.} Ne4 {Ratsu keskelle.} d3 {Valkea hyökkää ratsuun.} Bc5 {Riskialtis ansa: Be3! olisi valkealle hyvä.} dxe4 {Valkea ottaa ratsun.} Bxf2+ {Shakki!} Ke2 Bg4+ {Shakki ja kuningatar d1 jää alttiiksi.} Kxf2 Qxd1 {Lyö kuningatar. | Musta voittaa.}',
      },
    ],
  },
  {
    id: 'g-stafford-kumoa',
    name: 'Kumoa Staffordin gambiitti',
    side: 'w',
    level: 'Aloittelija',
    group: 'gambit',
    intro: 'Staffordia vastaan valkea suojaa f2:n ja e4:n rauhassa eikä kiinnitä ratsua Bg5:llä. Silloin musta on vain sotilaan jäljessä ilman hyökkäystä.',
    ideas: ideas('Älä koskaan Bg5:tä ennen kuin e4 on turvassa.', 'h3 estää ...Ng4:n.', 'd4 ja Qe2 suojaavat e4:n.', 'Linnoita ja voita sotilaan edulla.'),
    lines: [
      {
        id: 'd3',
        name: '5.d3 ja Be2',
        pgn: 'e4 {Sotilas keskustaan.} e5 Nf3 {Kehitä ja uhkaa e5:tä.} Nf6 Nxe5 {Lyö sotilas.} Nc6 Nxc6 {Vaihda ratsu.} dxc6 d3 {Suojaa e4.} Bc5 Be2 {Kehitä ja estä ...Ng4.} h5 c3 {Valmistele d4.} Ng4 d4 {Aja lähetti.} Bd6 h3 {Aja ratsu.} Qh4 O-O {Linnoita.} Bh2+ Kh1 {Väistä nurkkaan: ratsu suojaa h2-lähettiä.} g5 Qe1 {Suojaa f2: hyökkäys ei etene. | Sotilas plussalla ja selvästi parempi asema.}',
      },
      {
        id: 'nc3',
        name: '5.Nc3 ja h3',
        pgn: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 Nc3 {Kehitä ja suojaa e4.} Bc5 h3 {Estä ...Ng4!} Be6 d3 {Suojaa e4.} Qe7 g3 {Valmistele Bg2 ja linnoitus.} O-O-O Bg2 {Lähetti suojaa kuninkaan ja e4:n.} Nd7 Qe2 {Kehitä ja yhdistä joukot.} f6 O-O {Kuningas turvaan. | Sotilas plussalla. Jatka Be3 ja a3–b4.}',
      },
      {
        id: 'e5',
        name: '5.e5 Ne4 6.d4',
        pgn: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 e5 {Aja ratsu.} Ne4 d4 {Tue e5 ja sulje lähetin linja.} Qh4 Qe2 {Torju matti f2:ssa ja hyökkää ratsuun.} Ng5 Be3 {Kehitä.} Bg4 Qd3 {Väistä ja pidä d4 suojattuna.} g6 h3 {Kysy lähetiltä.} Bf5 Qb3 {Väistä ja hyökkää b7:ään.} O-O-O Nd2 {Kehitä ja valmistele pitkä linnoitus. | Sotilas plussalla ja vahva keskusta.}',
      },
    ],
  },
  {
    id: 'g-englund',
    name: 'Englundin gambiitti',
    side: 'b',
    level: 'Aloittelija',
    group: 'gambit',
    intro: 'Englundin gambiitti (1.d4 e5) on ansa-avaus. Kuningatar e7:ssä valmistelee ...Qb4+:aa, ja huolimaton valkea joutuu mattiin c1:ssä. Hyvää puolustusta vastaan musta on huonommin.',
    ideas: ideas('Rehellisesti: oikein pelattuna valkea on paremmin.', '...Qe7 ja ...Qb4+ hyökkäävät b2:een.', 'Ansa: 6.Bc3? Bb4 ja ...Qc1#.', 'Käytä vain pikapelissä.'),
    lines: [
      {
        id: 'ansa',
        name: 'Ansa: matti c1:ssä',
        pgn: 'd4 e5 {Englund: uhraa sotilas.} dxe5 Nc6 {Hyökkää e5:een.} Nf3 Qe7 {Kolmas hyökkääjä e5:een.} Bf4 Qb4+ {Shakki ja hyökkäys b2:een.} Bd2 Qxb2 {Lyö sotilas.} Bc3 {Virhe! Valkea hyökkää kuningattareen.} Bb4 {Kiinnitä lähetti.} Qd2 Bxc3 {Lyö.} Qxc3 Qc1# {Matti! | Kuningatar c1:ssä: matti.}',
      },
      {
        id: 'qd5',
        name: '4.Qd5',
        pgn: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Qd5 {Valkea suojaa e5:n.} f6 {Iske e5:een.} exf6 Nxf6 {Lyö ja kehitä tempolla.} Qb3 d5 {Ota keskusta.} Nc3 Bd7 {Kehitä: Be6? häviää b7:n.} Bg5 Na5 {Välisiirto: kuningatar on uhattuna.} Bxf6 Nxb3 {Lyö kuningatar.} Bxe7 Nxa1 {Ota vielä torni.} Bxf8 Rxf8 {Lyö takaisin.} Kd1 Bf5 {Suojaa c2-ruutu ratsun paluuta varten. | Tasainen, mutta a1-ratsu on saatava ulos.}',
      },
    ],
  },
  {
    id: 'g-englund-kumoa',
    name: 'Kumoa Englundin gambiitti',
    side: 'w',
    level: 'Aloittelija',
    group: 'gambit',
    intro: 'Englundia vastaan valkea ottaa sotilaan ja kehittää rauhassa. Kun ...Qb4+ tulee, Bd2 ja Nc3 torjuvat sen, ja musta jää kehityksessä jälkeen.',
    ideas: ideas('Ota sotilas ja suojaa se Nf3:lla.', '...Qb4+:aan Bd2 ja sitten Nc3!, ei Bc3?.', 'Rb1 ajaa kuningattaren.', 'Kehity ja linnoita.'),
    lines: [
      {
        id: 'bf4',
        name: '4.Bf4 ja 6.Nc3!',
        pgn: 'd4 {Ota keskusta.} e5 dxe5 {Ota sotilas.} Nc6 Nf3 {Suojaa e5.} Qe7 Bf4 {Suojaa e5 vielä kerran.} Qb4+ Bd2 {Torju shakki.} Qxb2 Nc3 {Oikein: ratsu suojaa, ei Bc3?.} Bb4 Rb1 {Aja kuningatar.} Qa3 Nd5 {Hyökkää lähettiin ja c7:ään.} Ba5 Rb5 {Hyökkää a5-lähettiin.} Bxd2+ Qxd2 {Lyö ja aktivoi kuningatar: c7 on uhattuna.} Kd8 e4 {Tue d5-ratsua ja avaa lähetin tie.} a6 Rb3 {Aja a3-kuningatar pois. | Suuri etu: mustan kuningas on jumissa keskellä.}',
      },
      {
        id: 'd6',
        name: '3...d6',
        pgn: 'd4 e5 dxe5 Nc6 Nf3 d6 {Musta palauttaa sotilaan.} exd6 {Lyö.} Bxd6 g3 {Valmistele lähetti g2:een.} Nf6 Bg2 {Lähetti pitkälle lävistäjälle.} O-O O-O {Linnoita.} Re8 Nc3 {Kehitä ja hallitse d5-ruutua.} Bf5 Be3 {Kehitä ja suojaa d4.} Qc8 Nd4 {Hyökkää f5-lähettiin.} Bd7 Nxc6 {Vaihda ja riko mustan sotilaat. | Sotilas plussalla ja turvallinen kuningas.}',
      },
    ],
  },
];

export const gambitById = (id: string) => GAMBITS.find((x) => x.id === id);
/** The gambit a course belongs to, with whether it plays or refutes it. */
export function gambitOfCourse(courseId: string): { g: Gambit; refute: boolean } | undefined {
  for (const x of GAMBITS) {
    if (x.play === courseId) return { g: x, refute: false };
    if (x.refute === courseId) return { g: x, refute: true };
  }
  return undefined;
}
