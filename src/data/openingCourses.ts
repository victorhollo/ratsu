// Opening courses. Lines are written as SAN moves with {comments} after the move they describe.
// Validated with `npm run check-content`.

export type Side = 'w' | 'b';

export interface CourseLine {
  id: string;
  name: string;
  pgn: string;
  side?: Side; // overrides course side (used in the traps course)
}

export interface Course {
  id: string;
  name: string;
  side: Side;
  level: 'Aloittelija' | 'Keskitaso' | 'Edistynyt';
  intro: string;
  ideas: string[];
  lines: CourseLine[];
}

export const COURSES: Course[] = [
  {
    id: 'periaatteet',
    name: 'Avauksen periaatteet',
    side: 'w',
    level: 'Aloittelija',
    intro: 'Ennen kuin opettelet yksittäisiä avauksia, opi periaatteet, joiden varaan kaikki hyvät avaukset rakentuvat. Niiden avulla löydät järkevät siirrot myös silloin, kun vastustaja poikkeaa teoriasta.',
    ideas: [
      'Valtaa keskusta sotilailla (e4, d4, e5, d5) tai hallitse sitä nappuloilla.',
      'Kehitä ratsut ja lähetit nopeasti – yleensä ratsut ennen lähettejä.',
      'Linnoita aikaisin, jotta kuningas on turvassa ja tornit pääsevät peliin.',
      'Älä liikuta samaa nappulaa kahdesti avauksessa ilman hyvää syytä.',
      'Älä tuo kuningatarta peliin liian aikaisin – se joutuu helposti hyökkäyksen kohteeksi.',
      'Yhdistä tornit ja vie ne avoimille linjoille.',
    ],
    lines: [
      {
        id: 'keskusta',
        name: 'Keskustan valtaus',
        pgn: 'e4 {Sotilas keskustaan: avaa linjat kuningattarelle ja lähetille ja valtaa ruudut d5 ja f5.} e5 {Musta vastaa samalla mitalla.} Nf3 {Kehittää nappulan ja hyökkää heti e5-sotilaaseen.} Nc6 {Paras tapa suojata: kehittää samalla nappulan.} d4 {Valkea avaa keskustan, kun kehitys on käynnissä.} exd4 Nxd4 {Valkealla on tilaa ja vapaa peli. Tämä on skotlantilainen peli.}',
      },
      {
        id: 'kehitys',
        name: 'Kehitys ja linnoitus',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 {Lähetti aktiiviselle diagonaalille, kohti mustan heikointa ruutua f7.} Bc5 {Musta tekee saman.} O-O {Linnoitus: kuningas turvaan ja torni kohti keskustaa.} Nf6 d3 {Rauhallinen siirto, joka suojaa e4:n ja avaa c1-lähetin linjan.} d6 c3 {Valmistelee d4-iskua ja antaa lähetille paluuruudun c2:ssa.} O-O {Molemmat ovat kehittyneet ja linnoittaneet – terve avausasema.}',
      },
      {
        id: 'kuningatar',
        name: 'Kuningatar liian aikaisin',
        pgn: 'e4 d5 exd5 Qxd5 {Musta lyö takaisin kuningattarella, mutta se on nyt avoimessa keskustassa.} Nc3 {Valkea kehittää nappulan ja hyökkää samalla kuningattareen – tempovoitto!} Qa5 {Kuningattaren on väistettävä. Valkea on yhden kehityssiirron edellä.} d4 Nf6 Nf3 {Valkealla on enemmän nappuloita pelissä. Kuningattaren varhainen peliintulo maksaa aikaa.}',
      },
    ],
  },
  {
    id: 'italialainen',
    name: 'Italialainen peli',
    side: 'w',
    level: 'Aloittelija',
    intro: 'Italialainen peli (1.e4 e5 2.Nf3 Nc6 3.Bc4) on klassinen avaus, jossa valkea kehittää nopeasti ja tähtää f7-ruutuun. Rakenne on helppo oppia ja sitä pelataan kaikilla tasoilla aina maailmanmestareihin asti.',
    ideas: [
      'Lähetti c4:ssä painostaa f7-ruutua, joka on mustan heikoin kohta avauksessa.',
      'Hidas suunnitelma c3, d3, O-O, Re1, Nbd2–f1–g3 (Giuoco Pianissimo) antaa turvallisen ja pitkäkestoisen paineen.',
      'Terävä suunnitelma c3 ja d4 valtaa keskustan heti.',
      'Jos musta pelaa 3...Nf6 (kahden ratsun puolustus), 4.Ng5 hyökkää heti f7:ään.',
    ],
    lines: [
      {
        id: 'pianissimo',
        name: 'Giuoco Pianissimo',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 {Valmistelee d4:ää ja avaa kuningattarelle b3-ruudun.} Nf6 d3 {Rauhallinen ja vankka: suojaa e4:n.} d6 O-O a6 {Musta varaa lähetilleen paluuruudun a7.} a4 {Vie tilaa kuningatarsivustalla.} Ba7 Re1 {Torni tukee e-linjaa ja valmistelee Nbd2–f1-reittiä.} O-O h3 {Estää ...Bg4-kiinnityksen.} h6 Nbd2 Re8 Nf1 {Ratsu matkalla g3:een, josta se tähtää f5-ruutuun.} Be6 Bxe6 Rxe6 Ng3 {Tyypillinen asema: valkealla on pieni mutta pitkäkestoinen etu.}',
      },
      {
        id: 'piano-d4',
        name: 'Giuoco Piano: c3 ja d4',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 {Valkea iskee keskustaan heti.} exd4 cxd4 {Valkealla on ihanteellinen sotilaskeskusta e4–d4.} Bb4+ {Musta vastaa shakilla.} Bd2 Bxd2+ Nbxd2 d5 {Tärkeä vastaisku: musta hajottaa valkean keskustan.} exd5 Nxd5 Qb3 {Painostaa d5-ratsua ja b7-sotilasta.} Nce7 O-O O-O Rfe1 c6 {Valkealla on aktiivisemmat nappulat; d4 on eristetty mutta antaa tilaa.}',
      },
      {
        id: 'kahden-ratsun',
        name: 'Kahden ratsun puolustus: 4.Ng5',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Kahden ratsun puolustus – terävä valinta mustalle.} Ng5 {Hyökkää f7:ään kahdella nappulalla.} d5 {Ainoa hyvä puolustus: suljetaan lähetin linja.} exd5 Na5 {Oikea siirto! (4...Nxd5? johtaa paistettuun maksaan.) Musta hyökkää lähettiin ja uhraa sotilaan kehityksen vuoksi.} Bb5+ c6 dxc6 bxc6 Be2 {Valkea on sotilaan plussalla, mutta mustalla on kehitysetu.} h6 Nf3 e4 Ne5 Bd6 {Mustalla on kompensaatiota, mutta valkea pitää lisäsotilaan.}',
      },
      {
        id: 'paistettu-maksa',
        name: 'Paistettu maksa (Fried Liver)',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 {Luonnollinen mutta virheellinen lyönti.} Nxf7 {Paistetun maksan hyökkäys: ratsu uhrataan f7:ään!} Kxf7 Qf3+ {Kuningas pakotetaan keskelle lautaa.} Ke6 {Kuningas joutuu suojaamaan d5-ratsua.} Nc3 {Valkea lisää painetta kiinnitettyyn d5-ratsuun. Mustan kuningas on vaarassa – käytännön peleissä tämä on valkealle erittäin vaarallinen hyökkäys.}',
      },
    ],
  },
  {
    id: 'espanjalainen',
    name: 'Espanjalainen peli',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Espanjalainen peli (Ruy Lopez, 1.e4 e5 2.Nf3 Nc6 3.Bb5) on yksi vanhimmista ja arvostetuimmista avauksista. Valkea painostaa e5-sotilaan puolustajaa c6-ratsua ja rakentaa pitkäkestoisen paineen.',
    ideas: [
      'Bb5 uhkaa välillisesti e5-sotilasta poistamalla sen puolustajan.',
      'Suljetussa pääjatkossa valkea rakentaa c3–d4-keskustan ja siirtää ratsun d2–f1–g3-reittiä kuningassivustalle.',
      'Berliinin puolustus johtaa usein varhaiseen kuningatarvaihtoon – valkealla on parempi sotilasenemmistö kuningassivustalla.',
      'Vaihtomuunnelmassa (4.Bxc6) valkea saa terveemmän sotilasrakenteen loppupeliä varten.',
    ],
    lines: [
      {
        id: 'suljettu',
        name: 'Suljettu pääjatko (Tšigorin)',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 {Painostaa e5:n puolustajaa.} a6 {Morphyn puolustus: kysytään lähetiltä.} Ba4 Nf6 O-O {Valkea linnoittaa – e4 on epäsuorasti suojattu.} Be7 Re1 {Suojaa e4:n ja valmistautuu keskustaan.} b5 Bb3 d6 c3 {Valmistelee d4:ää ja turvaa lähetin.} O-O h3 {Estää ...Bg4:n ennen d4:ää.} Na5 {Musta ajaa lähetin pois aktiiviselta diagonaalilta.} Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 {Klassinen espanjalainen asema: valkealla on tilaa ja suunnitelmana Nf1–g3 tai d5.}',
      },
      {
        id: 'berliini',
        name: 'Berliinin puolustus',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 Nf6 {Berliinin puolustus – erittäin vankka.} O-O Nxe4 {Musta ottaa sotilaan, mutta valkea saa sen takaisin.} d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 {Berliinin loppupeli: musta ei voi enää linnoittaa, mutta sillä on lähettipari.} Nc3 Ke8 h3 {Valkea rakentaa kuningassivustan enemmistöä. Suunnitelma: g4, Rd1 ja kuninkaan aktivointi.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {Vaihtomuunnelma: valkea luopuu lähettiparista.} dxc6 O-O {e5 ei ole vielä uhattuna, mutta d4 tulee seuraavaksi.} f6 {Vankin tapa suojata e5.} d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 {Loppupelissä valkean kuningassivustan enemmistö (4 vs 3) voi luoda vapaasotilaan, kun taas mustan kaksoissotilaat estävät saman.}',
      },
    ],
  },
  {
    id: 'lontoo',
    name: 'Lontoon systeemi',
    side: 'w',
    level: 'Aloittelija',
    intro: 'Lontoon systeemi (1.d4 ja 2.Bf4) on helppo järjestelmä, jossa valkea rakentaa saman asetelman lähes kaikkea mustan pelitapaa vastaan: d4, Bf4, e3, Nf3, c3, Nbd2 ja Bd3. Vähän teoriaa, paljon selkeitä suunnitelmia.',
    ideas: [
      'Lähetti viedään f4:ään ennen e3-siirtoa, jottei se jää sotilasketjun taakse.',
      'Sotilasrakenne c3–d4–e3 on erittäin vankka.',
      'Ne5 ja f4 antavat valkealle mahdollisuuden kuningassivustan hyökkäykseen.',
      'Varo varhaista ...c5 ja ...Qb6 -painetta b2-sotilasta vastaan.',
    ],
    lines: [
      {
        id: 'vs-d5',
        name: 'Pääasetelma ...d5-vastaan',
        pgn: 'd4 d5 Bf4 {Lähetti ulos ennen e3:a.} Nf6 e3 e6 Nf3 c5 c3 {Vankistaa d4:n.} Nc6 Nbd2 Bd6 {Musta tarjoaa lähettivaihtoa.} Bg3 {Valkea säilyttää lähettinsä. Jos musta lyö g3:een, h-linja avautuu valkean tornille.} O-O Bd3 b6 Ne5 {Ratsu vahvaan keskustaruutuun.} Bb7 f4 {Stonewall-tyylinen rakenne – valkea valmistelee hyökkäystä kuningassivustalla.}',
      },
      {
        id: 'vs-kid',
        name: 'Kuninkaan-intialaista asetelmaa vastaan',
        pgn: 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 {Vaatimaton mutta tukeva paikka lähetille.} d6 h3 {Antaa lähetille paluuruudun h2 ...Nh5-hyppyä vastaan.} c5 c3 b6 O-O Bb7 {Rauhallinen asema: valkea jatkaa a4:llä tai Nbd2:lla ja vankalla pelillä.}',
      },
      {
        id: 'vs-qb6',
        name: 'Varhainen ...c5 ja ...Qb6',
        pgn: 'd4 d5 Bf4 c5 {Musta iskee heti keskustaan.} e3 Nc6 c3 Qb6 {Hyökkää b2-sotilaaseen.} Qb3 {Paras vastaus: tarjotaan kuningatarvaihtoa.} c4 {Musta torjuu vaihdon ja vie tilaa.} Qc2 Bf5 {Hyökkää kuningattareen.} Qc1 {Kuningatar suojaa b2:n. Valkea jatkaa Nd2:lla, Nf3:lla ja Be2:lla, ja myöhemmin e4 avaa keskustan.}',
      },
    ],
  },
  {
    id: 'kuningattaren-gambiitti',
    name: 'Kuningattaren gambiitti',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Kuningattaren gambiitti (1.d4 d5 2.c4) on yksi perustavimmista avauksista. Valkea tarjoaa c-sotilaan horjuttaakseen mustan d5-sotilasta ja saadakseen keskustan hallintaansa. Sotilas ei ole oikeasti uhraus – valkea saa sen yleensä takaisin.',
    ideas: [
      'c4 hyökkää mustan keskustaan ja avaa c-linjan valkean tornille.',
      'Hylätyssä gambiitissa (2...e6) valkea painostaa kiinnitystä Bg5:llä ja pelaa vähemmistöhyökkäystä.',
      'Vastaanotetussa gambiitissa (2...dxc4) valkea saa sotilaan takaisin Bxc4:llä ja kehittyy nopeasti.',
      'Slaavilainen (2...c6) on vankka: musta tukee d5:tä ja pitää c8-lähetin vapaana.',
    ],
    lines: [
      {
        id: 'qgd-tartakower',
        name: 'Hylätty gambiitti: Tartakower',
        pgn: 'd4 d5 c4 e6 {Hylätty kuningattaren gambiitti.} Nc3 Nf6 Bg5 {Kiinnittää ratsun, joka suojaa d5:tä.} Be7 e3 O-O Nf3 h6 Bh4 b6 {Tartakowerin puolustus: lähetti b7:ään.} cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 {Painostaa c-linjaa ja c7-ruutua.} Be6 {Valkea pelaa usein Qa4 tai Be2 ja painostaa mustan "roikkuvia sotilaita".}',
      },
      {
        id: 'qga',
        name: 'Vastaanotettu gambiitti',
        pgn: 'd4 d5 c4 dxc4 {Musta ottaa sotilaan.} Nf3 {Estää ...e5:n ja kehittää.} Nf6 e3 {Avaa lähetille tien c4:ään.} e6 Bxc4 {Sotilas palautettu.} c5 O-O a6 dxc5 {Kuningatarvaihto johtaa tasaiseen, mutta valkealle hieman miellyttävämpään asemaan.} Qxd1 Rxd1 Bxc5 {Valkea jatkaa Kf1:llä tai Be2:lla ja tornien aktivoinnilla.}',
      },
      {
        id: 'slaavi',
        name: 'Slaavilainen pääjatko',
        pgn: 'd4 d5 c4 c6 {Slaavilainen puolustus.} Nf3 Nf6 Nc3 dxc4 a4 {Estää ...b5:n, jolla musta pitäisi sotilaan.} Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 {Valmistelee e4:ää.} Nbd7 e4 Bg6 Bd3 {Valkealla on keskusta, mustalla vankka asema.}',
      },
    ],
  },
  {
    id: 'sisilialainen',
    name: 'Sisilialainen puolustus',
    side: 'b',
    level: 'Edistynyt',
    intro: 'Sisilialainen puolustus (1.e4 c5) on mustan suosituin ja taistelullisin vastaus 1.e4:ään. Musta luo epäsymmetrisen aseman: valkea saa usein kuningassivustan hyökkäyksen ja musta vastapelin c-linjalla.',
    ideas: [
      '...c5 taistelee d4-ruudusta sivusta käsin – kun c-sotilas vaihdetaan d-sotilaaseen, mustalla on kaksi keskussotilasta.',
      'Puoliavoin c-linja on mustan pääase: tornit ja kuningatar painostavat c-linjaa ja ...Rxc3-vaihtouhraus on tyypillinen.',
      'Najdorfissa ...a6 estää Bb5:n ja Nb5:n ja valmistelee ...e5 tai ...b5.',
      'Lohikäärmeessä g7-lähetti on mustan vahvin nappula pitkällä diagonaalilla.',
    ],
    lines: [
      {
        id: 'najdorf-englanti',
        name: 'Najdorf: Englantilainen hyökkäys',
        pgn: 'e4 c5 Nf3 d6 d4 cxd4 {Musta saa keskussotilaan enemmistön.} Nxd4 Nf6 Nc3 a6 {Najdorf: joustava ja terävä.} Be3 e5 {Häätää ratsun keskustasta. d5-ruutu heikkenee, mutta musta saa tilaa.} Nb3 Be6 {Lähetti valvoo d5-ruutua.} f3 Be7 Qd2 O-O O-O-O {Vastakkaiset linnoitukset: molemmat hyökkäävät!} Nbd7 g4 b5 {Kilpajuoksu: kumpi hyökkäys ehtii ensin?}',
      },
      {
        id: 'najdorf-bg5',
        name: 'Najdorf: 6.Bg5',
        pgn: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 {Kiinnittää ratsun ja valmistelee f4:ää.} e6 f4 Be7 Qf3 Qc7 {Kuningatar c-linjalle.} O-O-O Nbd7 {Musta on joustava: ...b5 ja ...Bb7 seuraavat.}',
      },
      {
        id: 'lohikaarme',
        name: 'Lohikäärme: Jugoslavialainen hyökkäys',
        pgn: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 {Lohikäärme: lähetti pitkälle diagonaalille.} Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 {Valkea tähtää g8-ruutuun ja valmistelee O-O-O ja h4–h5.} Bd7 O-O-O Rc8 Bb3 Ne5 {Ratsu kohti c4:ää. Mustan vastapeli c-linjalla on nopeaa.}',
      },
      {
        id: 'alapin',
        name: 'Alapin: 2.c3',
        pgn: 'e4 c5 c3 {Alapin: valkea haluaa d4:n ja täyden keskustan.} Nf6 {Hyökkää heti e4:ään.} e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 {Musta iskee valkean e5-sotilasta vastaan.} Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 {Musta on vapauttanut asemansa ja kehittyy mukavasti.}',
      },
      {
        id: 'moskova',
        name: 'Moskovan muunnelma: 3.Bb5+',
        pgn: 'e4 c5 Nf3 d6 Bb5+ {Valkea välttää pitkän teorian.} Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4 cxd4 cxd4 d5 {Musta iskee keskustaan.} e5 Ne4 {Ratsu aktiivisessa ruudussa. Tasainen asema.}',
      },
      {
        id: 'suljettu',
        name: 'Suljettu sisilialainen',
        pgn: 'e4 c5 Nc3 {Suljettu sisilialainen.} Nc6 g3 g6 Bg2 Bg7 d3 d6 f4 {Valkea valmistelee kuningassivustan hyökkäystä.} e6 Nf3 Nge7 {Ratsu e7:ään, jotta f-sotilas voi tarvittaessa liikkua.} O-O O-O {Musta pelaa kuningatarsivustalla ...Rb8 ja ...b5.}',
      },
    ],
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Caro-Kann (1.e4 c6 2.d4 d5) on vankka ja luotettava puolustus. Musta haastaa valkean keskustan heti, mutta toisin kuin ranskalaisessa, c8-lähetti pääsee ulos ennen ...e6:ta.',
    ideas: [
      'Valoruutujen lähetti kehitetään f5:een tai g4:ään ennen ...e6:ta.',
      'Sotilasrakenne on terve – mustalla on harvoin heikkouksia.',
      'Edistysmuunnelmaa vastaan musta iskee ...c5:llä valkean sotilasketjun tyveen.',
      'Loppupelit ovat usein mustalle miellyttäviä hyvän rakenteen ansiosta.',
    ],
    lines: [
      {
        id: 'klassinen',
        name: 'Klassinen: 4...Bf5',
        pgn: 'e4 c6 d4 d5 {Musta haastaa keskustan.} Nc3 dxe4 Nxe4 Bf5 {Lähetti ulos ennen ...e6:ta – Caro-Kannin ydinidea.} Ng3 Bg6 h4 {Valkea ajaa lähettiä.} h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Be7 {Vankka asema: musta linnoittaa ja pelaa ...c5 tai ...Qc7.}',
      },
      {
        id: 'edistys',
        name: 'Edistysmuunnelma',
        pgn: 'e4 c6 d4 d5 e5 {Edistysmuunnelma: valkea vie tilaa.} Bf5 {Lähetti ulos ennen ...e6:ta.} Nf3 e6 Be2 c5 {Isku sotilasketjun tyveen!} Be3 cxd4 Nxd4 Ne7 {Ratsu kohti c6:ta tai g6:ta.} O-O Nbc6 {Musta painostaa e5:tä ja d4-ratsua.}',
      },
      {
        id: 'edistys-g4',
        name: 'Edistys: terävä 4.Nc3 ja g4',
        pgn: 'e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 {Valkea jahtaa lähettiä.} Bg6 Nge2 c5 {Musta iskee keskustaan ennen kuin valkea ehtii hyökätä.} h4 h6 Be3 Nc6 {Terävä asema, jossa mustalla on hyvä vastapeli d4:ää vastaan.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 c6 d4 d5 exd5 cxd5 {Symmetrinen sotilasrakenne.} Bd3 Nc6 c3 Nf6 Bf4 Bg4 {Lähetti aktiiviseksi ennen ...e6:ta.} Qb3 {Hyökkää b7:ään.} Qd7 {Suojaa b7:n.} Nd2 e6 Ngf3 Bd6 Bxd6 Qxd6 {Tasainen asema; musta pelaa usein vähemmistöhyökkäystä ...b5–b4.}',
      },
      {
        id: 'panov',
        name: 'Panovin hyökkäys',
        pgn: 'e4 c6 d4 d5 exd5 cxd5 c4 {Panov: valkea saa eristetyn d-sotilaan aseman.} Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O {Musta blokkaa eristetyn sotilaan d5:ssä ja vaihtaa nappuloita.}',
      },
    ],
  },
  {
    id: 'ranskalainen',
    name: 'Ranskalainen puolustus',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Ranskalainen puolustus (1.e4 e6 2.d4 d5) on strateginen avaus. Musta rakentaa vankan sotilasketjun ja hyökkää valkean keskustaan ...c5:llä ja ...f6:lla.',
    ideas: [
      'Isku ...c5 hyökkää valkean sotilasketjun tyveen (d4).',
      '...Qb6 ja ...Nc6 lisäävät painetta d4:ään.',
      'c8-lähetti on usein ongelmanappula – se aktivoidaan ...b6/...Ba6 tai ...Bd7–b5 -reittiä.',
      'Winawerissa (3...Bb4) musta vaihtaa lähetin ratsuun ja rikkoo valkean sotilasrakenteen.',
    ],
    lines: [
      {
        id: 'edistys',
        name: 'Edistysmuunnelma',
        pgn: 'e4 e6 d4 d5 e5 {Valkea sulkee keskustan.} c5 {Isku ketjun tyveen!} c3 Nc6 Nf3 Qb6 {Kolme nappulaa painostaa d4:ää.} a3 {Valmistelee b4:ää.} c4 {Sulkee kuningatarsivustan ja estää b4:n tehon.} Nbd2 Na5 {Ratsu vahvaan b3-ruutuun, jota valkea ei voi enää suojata sotilaalla.}',
      },
      {
        id: 'winawer',
        name: 'Winawer: myrkytetty sotilas',
        pgn: 'e4 e6 d4 d5 Nc3 Bb4 {Winawer: kiinnittää ratsun.} e5 c5 a3 Bxc3+ bxc3 {Valkealla on lähettipari, mutta rikkinäiset sotilaat.} Ne7 Qg4 {Hyökkää g7:ään.} Qc7 {Musta uhraa kuningassivustan sotilaat vastapelin vuoksi.} Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 Bd7 {Erittäin terävä: mustalla on vahva vastapeli keskustassa ja c-linjalla.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 e6 d4 d5 exd5 exd5 {Symmetrinen rakenne – c8-lähetti on nyt vapaa!} Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4 {Tasainen asema. Musta voi pelata ...Nbd7 ja ...c6 tai aktiivisesti ...Nc6.}',
      },
      {
        id: 'tarrasch',
        name: 'Tarrasch: 3.Nd2 c5',
        pgn: 'e4 e6 d4 d5 Nd2 {Tarrasch: ratsu ei ole kiinnitettävissä.} c5 {Musta iskee heti.} exd5 Qxd5 {Kuningatar keskustaan.} Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4 a6 {Mustalla on hieman passiivinen mutta vankka asema ja hyvät loppupelinäkymät.}',
      },
    ],
  },
  {
    id: 'skandinaavinen',
    name: 'Skandinaavinen puolustus',
    side: 'b',
    level: 'Aloittelija',
    intro: 'Skandinaavinen puolustus (1.e4 d5) on suoraviivainen: musta haastaa e4-sotilaan heti. Teoriaa on vähän ja asemat ovat selkeitä – hyvä valinta aloittelijalle.',
    ideas: [
      'Kuningatar lyö takaisin d5:ssä ja vetäytyy a5:een tai d6:een.',
      'c8-lähetti kehitetään f5:een tai g4:ään ennen ...e6:ta (vrt. Caro-Kann).',
      'Rakenne ...c6 ja ...e6 on vankka.',
      'Varo Nb5- ja Bd2-tempoja kuningatarta vastaan.',
    ],
    lines: [
      {
        id: 'qa5',
        name: 'Pääjatko 3...Qa5',
        pgn: 'e4 d5 exd5 Qxd5 Nc3 Qa5 {Kuningatar turvallisempaan paikkaan, kiinnittää c3-ratsun.} d4 Nf6 Nf3 c6 {Antaa kuningattarelle paluuruudun ja suojaa b5:n.} Bc4 Bf5 {Lähetti aktiiviseksi.} Bd2 e6 Qe2 Bb4 {Musta kiinnittää ratsun ja kehittyy. Vankka asema.}',
      },
      {
        id: 'qd6',
        name: 'Moderni 3...Qd6',
        pgn: 'e4 d5 exd5 Qxd5 Nc3 Qd6 {Kuningatar d6:ssa – suojassa Bd2-tempoilta.} d4 Nf6 Nf3 a6 {Estää Nb5:n ja Bb5:n.} g3 b5 {Musta vie tilaa kuningatarsivustalla.} Bg2 Bb7 O-O e6 {Lähetti pitkällä diagonaalilla tasapainottaa valkean g2-lähettiä.}',
      },
      {
        id: 'bg4',
        name: 'Terävä 3.Nf3 Bg4',
        pgn: 'e4 d5 exd5 Qxd5 Nf3 Bg4 {Kiinnittää ratsun.} Be2 Nc6 d4 O-O-O {Musta linnoittaa pitkälle ja painostaa d4:ää – terävä ja aktiivinen tapa pelata.}',
      },
    ],
  },
  {
    id: 'kuninkaan-intialainen',
    name: 'Kuninkaan-intialainen puolustus',
    side: 'b',
    level: 'Edistynyt',
    intro: 'Kuninkaan-intialainen puolustus (1.d4 Nf6 2.c4 g6) on dynaaminen vastaus 1.d4:ään. Musta antaa valkean rakentaa suuren keskustan ja iskee siihen myöhemmin ...e5:llä tai ...c5:llä, usein yhdistettynä raivokkaaseen kuningassivustan hyökkäykseen.',
    ideas: [
      'Lähetti g7:ssä on mustan voimanlähde pitkällä diagonaalilla.',
      'Isku ...e5 haastaa valkean keskustan.',
      'Suljetuissa asemissa (d5) musta hyökkää kuningassivustalla ...f5–f4–g5–g4.',
      'Valkea hyökkää tällöin kuningatarsivustalla c5:llä – nopeus ratkaisee.',
    ],
    lines: [
      {
        id: 'mar-del-plata',
        name: 'Klassinen: Mar del Plata',
        pgn: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 {Isku keskustaan.} O-O Nc6 d5 Ne7 {Keskusta on suljettu: valkea hyökkää kuningatarsivustalla, musta kuningassivustalla.} Ne1 Nd7 {Vapauttaa f-sotilaan.} Nd3 f5 Bd2 Nf6 f3 f4 {Musta valmistelee ...g5–g4-hyökkäystä. Klassinen kilpajuoksu!}',
      },
      {
        id: 'samisch',
        name: 'Sämisch',
        pgn: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 {Sämisch: vankka keskusta ja g4-ruudun valvonta.} O-O Be3 e5 d5 Nh5 {Ratsu valmistelee ...f5:tä.} Qd2 f5 O-O-O Nd7 {Terävä asema vastakkaisilla linnoituksilla.}',
      },
      {
        id: 'fianketto',
        name: 'Fiankettomuunnelma',
        pgn: 'd4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6 h3 Qb6 {Kuningatar painostaa d4:ää ja b2:ta.}',
      },
    ],
  },
  {
    id: 'slaavilainen',
    name: 'Slaavilainen puolustus',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Slaavilainen puolustus (1.d4 d5 2.c4 c6) on vankka tapa vastata kuningattaren gambiittiin. Musta tukee d5:tä c-sotilaalla ja pitää c8-lähetin vapaana.',
    ideas: [
      'c8-lähetti kehitetään f5:een ennen ...e6:ta.',
      '...dxc4 ja ...b5 voi pitää gambiittisotilaan, jos valkea ei reagoi.',
      'Vaihtomuunnelmassa asema on symmetrinen – aktiivinen nappulapeli ratkaisee.',
    ],
    lines: [
      {
        id: 'paajatko',
        name: 'Pääjatko 4...dxc4',
        pgn: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 {Musta ottaa sotilaan.} a4 {Estää ...b5:n.} Bf5 {Lähetti ulos ennen ...e6:ta.} e3 e6 Bxc4 Bb4 {Kiinnittää ratsun ja hidastaa e4:ää.} O-O O-O Qe2 Nbd7 e4 Bg6 Bd3 {Valkealla on keskusta, mustalla vankka ja joustava asema.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'd4 d5 c4 c6 cxd5 cxd5 {Symmetrinen rakenne.} Nc3 Nf6 Bf4 Nc6 e3 Bf5 {Lähetti ulos ennen ...e6:ta.} Nf3 e6 Qb3 {Hyökkää b7:ään.} Bb4 {Vastahyökkäys: kiinnittää ratsun.}',
      },
      {
        id: 'e3',
        name: 'Rauhallinen 3.e3',
        pgn: 'd4 d5 c4 c6 e3 Bf5 {Lähetti ulos heti, kun valkea sulki oman lähettinsä.} Nc3 e6 Nf3 Nd7 Bd3 Bxd3 Qxd3 Ngf6 O-O Bd6 {Musta on kehittynyt sujuvasti; ...O-O ja ...e5 vapauttavat aseman.}',
      },
    ],
  },
  {
    id: 'ansat',
    name: 'Avausansat',
    side: 'w',
    level: 'Aloittelija',
    intro: 'Tunnetut avausansat kannattaa tuntea molemmista suunnista: osaat virittää ne vastustajalle ja ennen kaikkea välttää ne itse.',
    ideas: [
      'Useimmat ansat perustuvat heikkoon f7- tai f2-ruutuun, kiinnityksiin tai ahneuteen.',
      'Jos vastustaja tarjoaa materiaalia liian helposti, tarkista ensin miksi.',
      'Kiinnitetty nappula ei aina ole oikeasti kiinnitetty – ks. Légalin matti.',
    ],
    lines: [
      {
        id: 'paimenmatti',
        name: 'Paimenmatin torjunta',
        side: 'b',
        pgn: 'e4 e5 Qh5 {Valkea uhkaa e5:tä ja f7:ää.} Nc6 {Suojaa e5:n.} Bc4 {Uhkaa Qxf7#!} g6 {Torjuu uhan ja ajaa kuningattaren pois.} Qf3 {Uusi mattiuhka f7:ään.} Nf6 {Sulkee f-linjan ja kehittää nappulan.} Qb3 {Kolmas uhka f7:ään.} Qe7 {Suojaa f7:n.} Nc3 Nd4 {Vastahyökkäys tempolla! Musta uhkaa kuningatarta ja c2:ta – kaikki valkean kuningatarsiirrot maksoivat aikaa.}',
      },
      {
        id: 'blackburne',
        name: 'Blackburnen ansa (Kostić)',
        side: 'b',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Nd4 {Näyttää virheeltä – e5 jää suojatta.} Nxe5 {Ahne lyönti.} Qg5 {Musta uhkaa sekä g2:ta että e5-ratsua.} Nxf7 {Valkea jatkaa ahnehtimista.} Qxg2 Rf1 Qxe4+ Be2 Nf3# {Tukahdutettu matti!}',
      },
      {
        id: 'legal',
        name: 'Légalin matti',
        side: 'w',
        pgn: 'e4 e5 Nf3 d6 Bc4 Bg4 {Kiinnittää ratsun kuningattareen.} Nc3 g6 {Musta tuhlaa aikaa.} Nxe5 {Kiinnitys ei ole todellinen!} Bxd1 {Musta ottaa syötin.} Bxf7+ Ke7 Nd5# {Kolme kevyttä upseeria tekee matin.}',
      },
      {
        id: 'elefantti',
        name: 'Elefanttiansa',
        side: 'b',
        pgn: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 {Asettaa ansan.} cxd5 exd5 Nxd5 {Valkea luulee f6-ratsun olevan kiinnitetty.} Nxd5 {Musta uhraa kuningattaren!} Bxd8 Bb4+ {Välishakki.} Qd2 Bxd2+ Kxd2 Kxd8 {Musta on voittanut kevyen upseerin.}',
      },
      {
        id: 'nooan-arkki',
        name: 'Nooan arkin ansa',
        side: 'b',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 {Valkea lyö sotilaan takaisin.} c5 {Kuningatar joutuu väistämään.} Qd5 Be6 Qc6+ Bd7 Qd5 c4 {b3-lähetti on ansassa sotilaiden välissä!}',
      },
      {
        id: 'lasker',
        name: 'Laskerin ansa (Albinin vastagambiitti)',
        side: 'b',
        pgn: 'd4 d5 c4 e5 {Albinin vastagambiitti.} dxe5 d4 e3 {Virhe.} Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ {Alikorotus ratsuksi shakilla!} Ke1 Qh4+ Kd2 Nc6 {Musta hyökkää voittavasti.}',
      },
    ],
  },
];

export interface ParsedLine {
  moves: string[];
  comments: (string | undefined)[]; // comment after move i
}

export function parseLine(pgn: string): ParsedLine {
  const moves: string[] = [];
  const comments: (string | undefined)[] = [];
  const re = /\{([^}]*)\}|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pgn))) {
    if (m[1] !== undefined) comments[moves.length - 1] = m[1].trim();
    else moves.push(m[2]);
  }
  return { moves, comments };
}

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
