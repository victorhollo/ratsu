// Pawn structure course: typical plans for both sides, a plan quiz per side and endgames where the structure decides.
// Middlegame positions checked with Stockfish (no side clearly better), endgames with the Lichess tablebase.

export interface PlanQ {
  fen: string;
  q: string;
  options: { t: string; ok?: boolean; why: string }[];
}

export interface Structure {
  id: string;
  name: string;
  /** one line */
  idea: string;
  /** the side that has the structure ("owner") */
  ownerName: string;
  owner: string[];
  other: string[];
  /** example position (also shown first) */
  fen: string;
  qs: PlanQ[];
}

export const STRUCTURES: Structure[] = [
  {
    id: 'iqp',
    name: 'Eristetty d-sotilas',
    idea: 'Eristetty d4-sotilas antaa tilaa ja aktiivisuutta, mutta loppupelissä se on heikkous.',
    ownerName: 'Valkea (d4)',
    owner: ['Pidä upseerit laudalla ja hyökkää kuningassivulle: Bc2 ja Qd3 samalle lävistäjälle.', 'Ratsu e5:een, d4 tukee sitä.', 'Murto d4–d5 oikealla hetkellä avaa pelin.'],
    other: ['Saarra d5-ruutu: ratsu d5:een.', 'Vaihda upseereita. Jokainen vaihto heikentää d4:ää.', 'Paina d4:ää: Rd8, Nc6 ja Bf6.'],
    fen: 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 9',
    qs: [
      {
        fen: 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 9',
        q: 'Valkealla on eristetty d4-sotilas. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Pidä upseerit laudalla ja hyökkää: Qe2, Rd1, Ne5 ja Bc2', ok: true, why: 'Eristetyn sotilaan omistaja tarvitsee aktiivisuutta. Ne5 ja patteri Bc2–Qd3 tähtäävät mustan kuninkaaseen.' },
          { t: 'Vaihda mahdollisimman monta upseeria', why: 'Vaihdot auttavat mustaa. Loppupelissä d4 on vain heikko sotilas.' },
          { t: 'Vähemmistöhyökkäys b4–b5', why: 'Vähemmistöhyökkäys kuuluu Carlsbad-rakenteeseen. Täällä valkean voima on keskellä ja kuningassivulla.' },
        ],
      },
      {
        fen: 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/P1NB1N2/1P3PPP/R1BQ1RK1 b - - 0 9',
        q: 'Musta pelaa eristettyä sotilasta vastaan. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Saarra d5 ja vaihda upseereita: ...b6, ...Bb7 ja ...Nd5', ok: true, why: 'Ratsu d5:ssä pysäyttää sotilaan, ja vaihdot vievät kohti loppupeliä, jossa d4 on heikko.' },
          { t: 'Lyö heti ...Nxd4', why: 'Nxd4 Qxd4 ja Bxh7+ paljastaa valkean kuningattaren: musta menettää kuningattarensa. Paine rakennetaan ensin.' },
          { t: 'Hyökkää g- ja h-sotilailla', why: 'Oma kuningas on siellä. Sotilaiden työntö avaa linjoja valkealle.' },
        ],
      },
    ],
  },
  {
    id: 'carlsbad',
    name: 'Carlsbad',
    idea: 'Kuningatargambiitin vaihtomuunnelman rakenne: valkealla d4+e3, mustalla c6+d5.',
    ownerName: 'Valkea',
    owner: ['Vähemmistöhyökkäys: Rb1, b4 ja b5. Kun bxc6, mustalle jää heikko c-sotilas.', 'Vaihtoehto: f3 ja e4 keskustan murto.'],
    other: ['Hyökkää kuningassivulle: Ne4, f5 ja Rf6.', 'Ratsu e4:ään.', 'Vastaa b5:een ...a6:lla tai ...c5:llä, jotta c6 ei jää heikoksi.'],
    fen: 'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R w KQ - 0 9',
    qs: [
      {
        fen: 'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R w KQ - 0 9',
        q: 'Mikä on valkean klassinen suunnitelma tässä rakenteessa?',
        options: [
          { t: 'Vähemmistöhyökkäys: Rb1, b4 ja b5', ok: true, why: 'Kaksi sotilasta hyökkää kolmea vastaan. Vaihdon jälkeen c6 tai d5 jää heikoksi.' },
          { t: 'Kuningas keskelle ja odota loppupeliä', why: 'Ilman suunnitelmaa musta ehtii hyökätä kuningassivulle.' },
          { t: 'Työnnä a- ja h-sotilaat yhtä aikaa', why: 'Sotilaat työnnetään sinne, missä on suunnitelma. Kahden siiven työntö heikentää vain omaa asemaa.' },
        ],
      },
      {
        fen: 'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/1R2K2R b K - 1 9',
        q: 'Valkea valmistelee vähemmistöhyökkäystä (Rb1). Mikä on mustan vastapeli?',
        options: [
          { t: 'Kuningassivun hyökkäys: ...Ne4, ...f5 ja ...Rf6', ok: true, why: 'Musta pelaa siellä, missä sillä on enemmän tilaa ja upseereita. Ratsu e4:ssä on vahva.' },
          { t: 'Odota ja siirrä kuningas h8:aan', why: 'Passiivisuus antaa valkealle aikaa: b4–b5 tulee joka tapauksessa.' },
          { t: 'Vaihda kaikki ja mene loppupeliin', why: 'Loppupelissä heikko c6 on mustan ongelma.' },
        ],
      },
    ],
  },
  {
    id: 'maroczy',
    name: 'Marócziyn ote',
    idea: 'Valkean c4 ja e4 hallitsevat d5:tä. Mustalla on vähemmän tilaa, mutta terve rakenne.',
    ownerName: 'Valkea (c4 + e4)',
    owner: ['Pidä ote: estä mustan murrot ...b5 ja ...d5.', 'Kehitä rauhassa: O-O, Qd2, Rac1 ja f3.'],
    other: ['Vaihda ratsuja: ...Nxd4 ja ...Be6.', 'Valmistele murrot ...b5 (…a6, …Rb8) ja ...f5.', 'Tummat ruudut c5 ja d4 ovat mustan.'],
    fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/2PNP3/2N1B3/PP2BPPP/R2QK2R w KQ - 2 9',
    qs: [
      {
        fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/2PNP3/2N1B3/PP2BPPP/R2QK2R w KQ - 2 9',
        q: 'Mikä on valkean suunnitelma Marócziyn otteessa?',
        options: [
          { t: 'Linnoittaudu ja estä mustan murrot ...b5 ja ...d5', ok: true, why: 'Valkealla on enemmän tilaa. Kun murrot eivät onnistu, mustalla ei ole vastapeliä.' },
          { t: 'Työnnä c5 heti', why: 'c5 luopuu otteesta d5-ruutuun ja antaa mustalle tilaa.' },
          { t: 'Nxc6 ja avaa b-linja', why: 'bxc6 vahvistaa mustan keskustaa ja auttaa ...d5-murtoa.' },
        ],
      },
      {
        fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/2PNP3/2N1B3/PP2BPPP/R2Q1RK1 b - - 3 9',
        q: 'Mustalla on vähemmän tilaa. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Vaihda ratsuja (...Nxd4) ja pelaa ...Be6 ja ...Qa5', ok: true, why: 'Vaihdot helpottavat ahdasta asemaa, ja tummat ruudut tulevat mustan käyttöön.' },
          { t: 'Odota ja siirrä torneja edestakaisin', why: 'Passiivinen musta tukehtuu. Ilman murtoja valkea vahvistaa asemaansa.' },
          { t: '...e5 ja ...f5 yhtä aikaa', why: 'Liian monta sotilassiirtoa jättää d5- ja e6-ruudut heikoiksi.' },
        ],
      },
    ],
  },
  {
    id: 'hanging',
    name: 'Roikkuvat sotilaat',
    idea: 'Mustan c5 ja d5 vierekkäin ilman b- ja e-sotilaita: vahvat yhdessä, heikot kun toinen liikkuu.',
    ownerName: 'Musta (c5 + d5)',
    owner: ['Pidä sotilaat rinnakkain ja upseerit aktiivisina.', 'Murto ...d4 tai ...c4 oikealla hetkellä.', 'Torni b-linjalle painamaan b2:ta.'],
    other: ['Paina sotilaita: Rc1, Rfd1 ja Nd4.', 'Pakota toinen sotilas eteenpäin, jolloin taakse jää heikko ruutu.', 'Vaihda upseereita: loppupelissä sotilaat ovat maaleja.'],
    fen: 'r1r3k1/p2nqpp1/4b2p/2pp4/8/Q3PN2/PP2BPPP/2R2RK1 b - - 1 16',
    qs: [
      {
        fen: 'r1r3k1/p2nqpp1/4b2p/2pp4/8/Q3PN2/PP2BPPP/2R2RK1 b - - 1 16',
        q: 'Mustalla on roikkuvat sotilaat c5 ja d5. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Torni b-linjalle (...Rab8) ja upseerit aktiivisiksi', ok: true, why: 'Avoin b-linja ja aktiiviset upseerit ovat korvaus sotilaiden heikkoudelle.' },
          { t: 'Työnnä ...c4 heti', why: '...c4 avaa lävistäjän a3–e7: Qxe7 vie mustan kuningattaren.' },
          { t: 'Vaihda kuningattaret', why: 'Loppupelissä roikkuvat sotilaat ovat helppoja maaleja.' },
        ],
      },
      {
        fen: '1rr3k1/p2nqpp1/4b2p/2pp4/8/Q3PN2/PP2BPPP/2R2RK1 w - - 2 17',
        q: 'Valkea pelaa roikkuvia sotilaita vastaan. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Paina sotilaita ja saarra: Nd4, Rfd1 ja Bf3', ok: true, why: 'Ratsu d4:ssä estää ...d4-murron ja hyökkää e6:een. Paine pakottaa toisen sotilaan liikkumaan.' },
          { t: 'Hyökkää g- ja h-sotilailla', why: 'Suunnitelma kuuluu sotilaiden kimppuun keskelle, ei oman kuninkaan edestä.' },
          { t: 'Lyö heti Qxa7', why: 'Qxa7? Ra8 ja kuningatar joutuu pakoon, musta saa aloitteen. Ensin paine keskelle.' },
        ],
      },
    ],
  },
  {
    id: 'doubled',
    name: 'Kaksoissotilaat ja lähettipari',
    idea: 'Nimzo-intialaisen rakenne: valkealla kaksoissotilaat c3+c4, mutta kaksi lähettiä.',
    ownerName: 'Valkea (c3 + c4)',
    owner: ['Avaa peli lähettipareille: Ne2, e4 ja f4.', 'Hyökkää kuningassivulle, siellä valkea on vahvempi.'],
    other: ['Paina heikkoa c4:ää: ...b6, ...Ba6, ...Na5 ja ...Rc8.', 'Pidä peli suljettuna, se sopii ratsuille.'],
    fen: 'r1bq1rk1/pp1p1ppp/2n1pn2/2p5/2PP4/P1PBP3/5PPP/R1BQK1NR w KQ - 3 8',
    qs: [
      {
        fen: 'r1bq1rk1/pp1p1ppp/2n1pn2/2p5/2PP4/P1PBP3/5PPP/R1BQK1NR w KQ - 3 8',
        q: 'Valkealla on kaksoissotilaat ja kaksi lähettiä. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Avaa peli lähettipareille: Ne2, e4 ja f4', ok: true, why: 'Lähettipari on korvaus kaksoissotilaille. Avoin peli antaa lähettien vaikuttaa.' },
          { t: 'Vaihda lähetit ratsuihin', why: 'Silloin valkealle jää vain heikot kaksoissotilaat.' },
          { t: 'Hyökkää kuningatarsivulle a4–a5', why: 'Kuningatarsivu on valkean heikkous. Voimat kuuluvat keskelle ja kuningassivulle.' },
        ],
      },
      {
        fen: 'r1bq1rk1/pp1p1ppp/2n1pn2/2p5/2PP4/P1PBP3/4NPPP/R1BQK2R b KQ - 4 8',
        q: 'Musta pelaa kaksoissotilaita vastaan. Mikä on hyvä suunnitelma?',
        options: [
          { t: 'Paina c4:ää: ...b6, ...Ba6 ja ...Na5', ok: true, why: 'c4 on heikko eikä sitä voi suojata sotilaalla. Kolme hyökkääjää voittaa sen usein.' },
          { t: '...cxd4 heti', why: 'cxd4 cxd4 korjaa valkean rakenteen: kaksoissotilaat katoavat.' },
          { t: 'Avaa peli ...d5 ja ...e5', why: 'Avoin peli suosii valkean lähettiparia.' },
        ],
      },
    ],
  },
  {
    id: 'scheveningen',
    name: 'Sisilialainen: d6 + e6',
    idea: 'Scheveningenin pieni keskusta: musta on ahtaalla mutta joustava, valkea hyökkää.',
    ownerName: 'Musta (d6 + e6)',
    owner: ['Murrot ...d5 ja ...e5 oikealla hetkellä.', 'Vastapeli kuningatarsivulla: ...b5 ja ...Rb8 (kun a4 ei estä).', 'Upseerit aktiivisiksi: ...Re8, ...Bd7 ja ...Rac8.'],
    other: ['Kuningassivun hyökkäys: Kh1, Qe1–g3, g4–g5.', 'Murto e4–e5.', 'a4 estää mustan ...b5:n.'],
    fen: 'r1b2rk1/1pq1bppp/p1nppn2/8/P2NPP2/2N1B3/1PP1B1PP/R2Q1RK1 w - - 1 11',
    qs: [
      {
        fen: 'r1b2rk1/1pq1bppp/p1nppn2/8/P2NPP2/2N1B3/1PP1B1PP/R2Q1RK1 w - - 1 11',
        q: 'Mikä on valkean suunnitelma tässä sisilialaisessa?',
        options: [
          { t: 'Hyökkää kuningassivulle: Kh1, Qe1–g3 ja g4–g5', ok: true, why: 'Valkealla on enemmän tilaa kuningassivulla. f4 ja g4 työntävät mustan upseerit pois.' },
          { t: 'Vaihda ratsut ja mene loppupeliin', why: 'Musta ei pelkää loppupeliä. Valkean etu on tila ja hyökkäys.' },
          { t: 'b4–b5 kuningatarsivulla', why: 'a4 jo estää mustan ...b5:n. Valkean hyökkäys on kuningassivulla.' },
        ],
      },
      {
        fen: 'r1b2rk1/1pq1bppp/p1nppn2/8/P2NPP2/2N1B3/1PP1B1PP/R2Q1R1K b - - 2 11',
        q: 'Mikä on mustan suunnitelma?',
        options: [
          { t: 'Aktivoi upseerit (...Re8, ...Bd7) ja valmistele ...e5 tai ...d5', ok: true, why: 'Keskustan murto on paras vastaus sivuhyökkäykseen.' },
          { t: 'Hyökkää g- ja h-sotilailla', why: 'Oma kuningas on siellä. Sotilaiden työntö avaa linjoja valkealle.' },
          { t: '...b5 heti', why: 'a4 on juuri sitä varten: axb5 avaa a-linjan valkealle.' },
        ],
      },
    ],
  },
];

/** "Kumpi on parempi?": pawn endings where the structure decides (tablebase-checked). */
export interface BetterQ {
  fen: string;
  answer: 'w' | 'b' | 'draw';
  why: string;
  theme: string;
}

export const BETTER: BetterQ[] = [
  { fen: '8/5k2/6p1/8/P7/6P1/5K2/8 w - - 0 1', answer: 'w', theme: 'Kaukainen vapaasotilas', why: 'a-sotilas vie mustan kuninkaan kauas, ja sillä aikaa valkea kuningas syö g6:n.' },
  { fen: '8/6k1/8/1pP5/1P6/8/5K2/8 b - - 0 1', answer: 'w', theme: 'Suojattu vapaasotilas', why: 'b4 suojaa c5:tä. Musta kuningas joutuu vartioimaan c-sotilasta, joten valkea kuningas syö b5:n rauhassa.' },
  { fen: '8/8/2p2k2/8/2P5/2P2K2/8/8 w - - 0 1', answer: 'draw', theme: 'Kaksoissotilaat', why: 'Ylimääräinen sotilas ei auta, kun se on samalla linjalla: c-sotilaat eivät pääse ohi c6:n.' },
  { fen: '8/5k2/8/pp6/5P2/8/5K2/8 b - - 0 1', answer: 'b', theme: 'Yhdistetyt vapaasotilaat', why: 'Yhdistetyt sotilaat suojaavat toisiaan. Valkea kuningas ei pysty syömään kumpaakaan.' },
];
