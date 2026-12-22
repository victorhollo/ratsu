// Opening courses. Lines are written as SAN moves with {comments} after the move they belong to:
// - the trained side's move: one short sentence, shown BEFORE the move is played ("why this move")
// - the opponent's move: shown when the opponent has played it
// - last move: {why | closing words}; on an opponent's last move just {closing words}
// A move that is shared by several lines needs its sentence only once (see promptFor).
// Validated with `npm run check-content`.

import { GAMBIT_COURSES } from './gambits.ts';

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
  /** gambit courses live on their own page (Gambiitit), not in the opening lists */
  group?: 'gambit';
}

const BASE: Course[] = [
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
        pgn: 'e4 {Sotilas keskustaan. Se avaa tien lähetille ja kuningattarelle.} e5 {Musta vastaa samalla mitalla.} Nf3 {Ratsu peliin, ja samalla uhkaat e5-sotilasta.} Nc6 {Musta suojaa sotilaan.} d4 {Avaa keskusta, kun ratsu jo tukee sitä.} exd4 Nxd4 {Lyö takaisin: ratsu seisoo keskellä lautaa. | Sinulla on tilaa ja vapaa peli. Tämä on skotlantilainen peli.}',
      },
      {
        id: 'kehitys',
        name: 'Kehitys ja linnoitus',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 {Lähetti kohti f7:ää, mustan heikointa ruutua.} Bc5 {Musta tekee saman.} O-O {Linnoita: kuningas turvaan ja torni mukaan peliin.} Nf6 d3 {Suojaa e4 ja avaa tie toiselle lähetille.} d6 c3 {Tue tulevaa d4-iskua.} O-O {Molemmat ovat kehittyneet ja linnoittaneet. Terve avausasema!}',
      },
      {
        id: 'kuningatar',
        name: 'Kuningatar liian aikaisin',
        pgn: 'e4 d5 {Musta haastaa e4-sotilaan.} exd5 {Lyö, niin kuningatar joutuu esiin.} Qxd5 {Kuningatar on nyt keskellä lautaa.} Nc3 {Kehitä ratsu ja uhkaa samalla kuningatarta!} Qa5 {Sen oli pakko väistää. Voitit siirron.} d4 {Ota keskusta sillä välin.} Nf6 Nf3 {Toinenkin ratsu peliin. | Sinulla on enemmän nappuloita pelissä. Liian aikainen kuningatar maksaa aikaa.}',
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
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 {Valmistele d4. Kuningatar saa samalla b3-ruudun.} Nf6 d3 {Suojaa e4 rauhassa. Kiirettä ei ole.} d6 O-O {Kuningas turvaan ennen kuin peli avautuu.} a6 {Musta varaa lähetilleen ruudun a7.} a4 {Ota tilaa ja hidasta ...b5:tä.} Ba7 Re1 {Torni tukemaan e4:ää. Samalla f1 vapautuu ratsulle.} O-O h3 {Estä lähetin kiinnitys g4:stä.} h6 Nbd2 {Ratsu lähtee matkalle: d2–f1–g3.} Re8 Nf1 {Jatka matkaa kohti g3:a.} Be6 Bxe6 {Vaihda lähetit.} Rxe6 Ng3 {Ratsu on perillä ja tähtää f5-ruutuun. | Sinulla on pieni mutta pitkäkestoinen etu.}',
      },
      {
        id: 'piano-d4',
        name: 'Giuoco Piano: c3 ja d4',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 {Iske keskustaan heti!} exd4 cxd4 {Lyö takaisin: kaksi sotilasta hallitsee keskustaa.} Bb4+ {Shakki!} Bd2 {Torju shakki ja kehitä lähetti.} Bxd2+ Nbxd2 {Lyö ratsulla, niin sekin tulee peliin.} d5 {Musta iskee keskustaasi vastaan.} exd5 {Lyö, ennen kuin musta lyö e4:n.} Nxd5 Qb3 {Paina d5-ratsua ja b7-sotilasta yhtä aikaa.} Nce7 O-O {Nyt kuningas turvaan.} O-O Rfe1 {Torni avoimelle e-linjalle.} c6 {Nappulasi ovat aktiivisemmat. d4-sotilas on yksin, mutta antaa tilaa.}',
      },
      {
        id: 'kahden-ratsun',
        name: 'Kahden ratsun puolustus: 4.Ng5',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Kahden ratsun puolustus, terävä valinta.} Ng5 {Hyökkää f7:ään kahdella nappulalla.} d5 {Musta sulkee lähetin linjan.} exd5 {Lyö sotilas ja pidä paine.} Na5 {Oikea vastaus: musta uhkaa lähettiäsi.} Bb5+ {Väistä shakilla.} c6 dxc6 {Lyö sotilas.} bxc6 Be2 {Lähetti turvaan.} h6 Nf3 {Ratsu takaisin.} e4 {Musta jahtaa ratsua.} Ne5 {Hyppää eteenpäin keskustaan.} Bd6 d4 {Tue ratsua sotilaalla.} exd3 Nxd3 {Lyö ratsulla: se jää hyvään ruutuun d3.} Qc7 {Musta tähtää h2:een.} b3 {Valmistele lähetille paikka b2:ssa.} O-O Bb2 {Lähetti pitkälle lävistäjälle. | Sotilas plussalla. Linnoita ja vaihda nappuloita, niin lisäsotilas alkaa painaa.}',
      },
      {
        id: 'paistettu-maksa',
        name: 'Paistettu maksa (Fried Liver)',
        pgn: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 {Luonnollinen lyönti, mutta virhe!} Nxf7 {Uhraa ratsu! Kuningas joutuu esiin.} Kxf7 Qf3+ {Shakki, ja samalla uhkaat d5-ratsua.} Ke6 {Kuningas jää suojaamaan ratsua.} Nc3 {Lisää painetta kiinnitettyyn d5-ratsuun.} Nb4 {Musta suojaa d5-ratsua.} O-O {Torni mukaan. Nopeus on tärkeämpää kuin c2-sotilas.} c6 d4 {Avaa keskusta kuninkaan ympäriltä. | Mustan kuningas on keskellä lautaa. Tuo kaikki nappulat hyökkäykseen!}',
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
        pgn: 'e4 e5 Nf3 Nc6 Bb5 {Paina ratsua, joka suojaa e5-sotilasta.} a6 {Musta kysyy: lyötkö vai väistätkö?} Ba4 {Väistä ja pidä paine ratsuun.} Nf6 O-O {Linnoita. Jos musta lyö e4:n, saat sotilaan takaisin.} Be7 Re1 {Suojaa e4 tornilla.} b5 Bb3 {Lähetti uudelle linjalle, kohti f7:ää.} d6 c3 {Valmistele d4 ja anna lähetille ruutu c2.} O-O h3 {Estä ...Bg4 ennen kuin pelaat d4.} Na5 {Musta ajaa lähettiä pois.} Bc2 {Säästä lähetti, se on tärkeä hyökkääjä.} c5 d4 {Nyt keskustaan!} Qc7 Nbd2 {Viimeinen ratsu peliin, kohti f1:tä ja g3:a.} cxd4 cxd4 {Lyö takaisin ja pidä keskusta. | Klassinen espanjalainen: sinulla on tilaa. Jatka Nf1–g3 tai d5.}',
      },
      {
        id: 'berliini',
        name: 'Berliinin puolustus',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 Nf6 {Berliinin puolustus, todella vankka.} O-O {Linnoita, vaikka e4 jää hetkeksi ilman suojaa.} Nxe4 d4 {Avaa keskusta, kun mustan kuningas on vielä siellä.} Nd6 {Musta uhkaa lähettiäsi.} Bxc6 {Vaihda lähetti, ennen kuin se lyödään.} dxc6 dxe5 {Ota sotilas takaisin ja uhkaa ratsua.} Nf5 Qxd8+ {Vaihda kuningattaret: musta ei voi enää linnoittaa.} Kxd8 {Mustalla on vastineeksi lähettipari.} Nc3 {Kehitä ratsu.} Ke8 h3 {Valmistele g4.} h6 Rd1 {Torni avoimelle d-linjalle.} Be6 g4 {Aja ratsu pois hyvästä ruudusta.} Ne7 Nd4 {Ratsu keskelle, ja e6-lähetti on uhattuna.} Bd7 Bf4 {Lähetti tukee e5-sotilasta. | Kuningassivustalla sinulla on neljä sotilasta kolmea vastaan. Etene f-sotilaalla.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {Lyö ratsu ja riko mustan sotilasrakenne.} dxc6 O-O {Linnoita. d4 tulee seuraavaksi.} f6 {Musta suojaa e5:n.} d4 {Avaa keskusta.} exd4 Nxd4 {Lyö takaisin: ratsu keskustaan.} c5 Nb3 {Väistä ja katso c5-sotilasta.} Qxd1 Rxd1 {Lyö tornilla, niin saat avoimen d-linjan.} Bg4 f3 {Aja lähetti pois ja tue e4:ää.} Be6 Nc3 {Kehitä ratsu.} Bd6 Be3 {Kehitä ja uhkaa c5-sotilasta.} b6 a4 {Etene: a5 hajottaa mustan sotilaat. | Näin pelasi Fischer. Kuningassivustalla sinulla on neljä sotilasta kolmea vastaan.}',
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
        pgn: 'd4 {Sotilas keskustaan. Kuningatar suojaa sitä valmiiksi.} d5 Bf4 {Lähetti ulos heti, ennen kuin e3 sulkee sen tien.} Nf6 e3 {Tue d4 ja avaa tie toiselle lähetille.} e6 Nf3 {Ratsu luonnolliselle paikalleen.} c5 {Musta haastaa d4-sotilaan.} c3 {Tue d4. Tämä kolmio on Lontoon perusta.} Nc6 Nbd2 {Toinenkin ratsu peliin. Se tukee e4:ää.} Bd6 {Musta tarjoaa lähettien vaihtoa.} Bg3 {Väistä. Jos musta lyö, h-linja avautuu tornillesi.} O-O Bd3 {Lähetti tähtää kohti h7:ää ja kuningasta.} b6 Ne5 {Ratsu keskelle lautaa.} Bb7 f4 {Lukitse ratsu paikalleen.} Ne7 Qf3 {Kuningatar mukaan hyökkäykseen.} Nf5 {Musta jahtaa lähettiä.} Bf2 {Säilytä lähetti: se tukee d4:ää.} Be7 g4 {Aja ratsu pois ja etene kohti kuningasta. | Ratsu e5:ssä on vahva. Linnoita pitkälle ja tuo tornit g- ja h-linjalle.}',
      },
      {
        id: 'vs-kid',
        name: 'Kuninkaan-intialaista asetelmaa vastaan',
        pgn: 'd4 Nf6 Bf4 {Sama siirto kuin aina: lähetti ulos ensin.} g6 e3 {Tue d4 ja avaa tie toiselle lähetille.} Bg7 Nf3 {Ratsu peliin. Se valvoo e5-ruutua.} O-O Be2 {Tukeva paikka lähetille, ja linnoitus on valmis.} d6 h3 {Tee lähetille pakoruutu h2. Musta voi pelata ...Nh5.} c5 c3 {Tue d4:ää tutulla kolmiolla.} b6 O-O {Kuningas turvaan.} Bb7 a4 {Ota tilaa ja valmistele a5.} Nbd7 Nbd2 {Kehitä viimeinen ratsu.} a6 Bh2 {Lähetti turvaan ...Nh5:ltä.} Rc8 Re1 {Torni e-linjalle, e4 seuraavaksi. | Vankka asema. Iske e4, kun nappulasi ovat valmiina.}',
      },
      {
        id: 'vs-qb6',
        name: 'Varhainen ...c5 ja ...Qb6',
        pgn: 'd4 d5 Bf4 c5 {Musta iskee heti keskustaan.} e3 {Tue d4 rauhassa.} Nc6 c3 {Vielä yksi tuki d4:lle.} Qb6 {Musta uhkaa b2-sotilasta.} Qb3 {Suojaa b2 ja tarjoa kuningattarien vaihtoa.} c4 {Musta ei vaihda vaan ottaa tilaa.} Qc2 {Väistä, mutta pidä b2 suojattuna.} Nf6 Nd2 {Ratsu peliin. Se valmistelee e4:ää.} g6 h3 {Tee f4-lähetille pakoruutu h2.} Bf5 {Musta uhkaa kuningatarta.} Qc1 {Väistä niin, että b2 pysyy suojassa.} Bg7 Ngf3 {Toinenkin ratsu peliin.} O-O Be2 {Valmistele linnoitus.} Nd7 {Musta valmistelee ...e5.} a4 {Ota tilaa ja estä ...b5.} Rfe8 O-O {Kuningas turvaan.} e5 dxe5 {Lyö ennen kuin musta etenee e4:ään.} Ndxe5 Nxe5 {Vaihda ratsut.} Nxe5 Rd1 {Torni d5-sotilasta vastaan. | Mustan d5-sotilas jäi ilman sotilastukea. Paina sitä.}',
      },
    ],
  },
  {
    id: 'jobava',
    name: 'Jobava-Lontoo',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Jobava-Lontoo (1.d4 d5 2.Nc3 Nf6 3.Bf4) on Lontoon terävämpi veli. Ratsu c3:ssa uhkaa Nb5-hyppyä c7:ään, ja valkea voi linnoittaa pitkälle ja hyökätä sotilailla.',
    ideas: [
      'Nb5 uhkaa c7:ää: musta joutuu puolustamaan.',
      'Lähetti f4:ään ennen e3-siirtoa, kuten Lontoossa.',
      'f3 ja e4 avaavat keskustan, g4 ja h4 hyökkäävät.',
      'Ratsu c3:ssa estää c3-sotilaan: d4 tarvitsee e3:n tuen.',
    ],
    lines: [
      {
        id: 'e6',
        name: '3...e6',
        pgn: 'd4 {Sotilas keskustaan.} d5 Nc3 {Ratsu ennen c-sotilasta: Jobava.} Nf6 Bf4 {Lähetti ulos.} e6 Nb5 {Uhkaa Nxc7+.} Na6 {Musta suojaa c7:n.} e3 {Tue d4 ja avaa lähetin tie.} Be7 Nf3 {Kehitä.} O-O Bd3 {Lähetti kohti h7:ää.} c5 c3 {Tue d4, ratsu b5:ssä on hyvin.} Nh5 {Musta jahtaa lähettiä.} Be5 {Väistä keskelle: lähetti seisoo hyvin.} cxd4 exd4 {Lyö e-sotilaalla: e-linja aukeaa.} f6 Bg3 {Peräänny. Mustan e6-sotilas heikkeni.} Nxg3 hxg3 {Lyö h-sotilaalla: torni saa avoimen h-linjan! | Lähettisi ja tornisi tähtäävät h7:ään. Qe2 tulee seuraavaksi.}',
      },
      {
        id: 'c5',
        name: '3...c5',
        pgn: 'd4 d5 Nc3 Nf6 Bf4 c5 {Musta iskee keskustaan.} e3 {Tue d4.} cxd4 exd4 {Lyö takaisin: e-linja aukeaa.} a6 {Estää Nb5:n.} Nf3 {Kehitä.} Nc6 Be2 {Rauhallinen lähetti: d4 pysyy suojattuna.} Bg4 O-O {Linnoita.} e6 Re1 {Torni avoimelle linjalle.} Be7 h3 {Kysy lähetiltä.} Bxf3 Bxf3 {Lyö lähetillä: sinulla on nyt lähettipari.} O-O Ne2 {Tee tilaa c-sotilaalle ja tue d4:ää.} Rc8 c3 {Vankka ketju d4:n tueksi. | Tasainen asema, mutta lähettipari on sinun. Ratsu voi jatkaa g3:een.}',
      },
      {
        id: 'bf5',
        name: '3...Bf5',
        pgn: 'd4 d5 Nc3 Nf6 Bf4 Bf5 {Musta peilaa.} f3 {Valmistele e4 ja g4.} e6 g4 {Aja lähetti.} Bg6 h4 {Uhkaa h5:tä.} h5 g5 {Aja ratsu pois.} Nfd7 e4 {Avaa keskusta: kaikki nappulat aktiivisina.} Bb4 exd5 {Vaihda sotilaat keskustassa.} O-O Ne2 {Kehitä ja tue c3-ratsua.} exd5 a3 {Kysy lähetiltä.} Bxc3+ Nxc3 {Lyö ratsulla: d5 on uhattuna. | Terävä asema: sinulla on tilaa ja lähettipari.}',
      },
      {
        id: 'g6',
        name: '3...g6',
        pgn: 'd4 d5 Nc3 Nf6 Bf4 g6 {Musta fianketoi.} Nb5 {Uhkaa c7:ää.} Na6 e3 {Tue d4.} Bg7 h4 {Hyökkää: h-sotilas kohti kuningasta.} O-O h5 {Avaa h-linja.} c6 Nc3 {Peräänny. Mustan ratsu jäi laidalle.} Nc7 hxg6 {Avaa h-linja tornille.} hxg6 Qd2 {Valmistele Bh6 ja pitkä linnoitus.} Ne6 Be5 {Säilytä lähetti ja haasta g7-lähetti. | Selvä suunnitelma: linnoita pitkälle ja hyökkää h-linjaa pitkin.}',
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
        pgn: 'd4 d5 c4 {Haasta d5. Jos musta lyö, saat sotilaan takaisin.} e6 {Musta tukee keskustaa: hylätty gambiitti.} Nc3 {Lisää painetta d5:een.} Nf6 Bg5 {Kiinnitä ratsu, joka suojaa d5:tä.} Be7 e3 {Tue d4 ja avaa tie toiselle lähetille.} O-O Nf3 {Toinenkin ratsu peliin.} h6 Bh4 {Väistä ja säilytä paine ratsuun.} b6 {Musta aikoo lähetin b7:ään.} cxd5 {Vaihda nyt, ennen kuin lähetti ehtii b7:ään.} Nxd5 Bxe7 {Vaihda lähetit.} Qxe7 Nxd5 {Vaihda ratsut: musta joutuu lyömään sotilaalla.} exd5 Rc1 {Torni c-linjalle kohti c7-sotilasta.} Be6 Qa4 {Paina a7:ää ja tee tilaa.} c5 Qa3 {Kiinnitä c5-sotilas: sen takana on kuningatar.} Rc8 Be2 {Kehitä lähetti ja valmistele linnoitus.} Nd7 O-O {Kuningas turvaan. | Kiinnitys jatkuu. Paina c5:tä ja d5:tä torneilla.}',
      },
      {
        id: 'qga',
        name: 'Vastaanotettu gambiitti',
        pgn: 'd4 d5 c4 dxc4 {Musta ottaa sotilaan.} Nf3 {Kehitä ensin ja estä ...e5. Sotilas ei karkaa.} Nf6 e3 {Avaa lähetille tie c4-sotilaaseen.} e6 Bxc4 {Ota sotilas takaisin.} c5 O-O {Kuningas turvaan.} a6 dxc5 {Avaa d-linja. Kuningattaret saavat vaihtua.} Qxd1 Rxd1 {Lyö tornilla avoimelle linjalle.} Bxc5 Nbd2 {Kehitä ratsu: se jatkaa b3:een.} O-O Be2 {Väistä ajoissa ...b5:tä.} Nbd7 Nb3 {Kysy lähetiltä.} Be7 Nfd4 {Ratsu keskelle, ja e2-lähetti pääsee f3:een. | Tasainen mutta mukava asema: tornisi hallitsee d-linjaa.}',
      },
      {
        id: 'slaavi',
        name: 'Slaavilainen pääjatko',
        pgn: 'd4 d5 c4 c6 {Slaavilainen: c-sotilas tukee keskustaa.} Nf3 {Ratsu peliin. Se valvoo e5-ruutua.} Nf6 Nc3 {Toinenkin ratsu painamaan keskustaa.} dxc4 a4 {Estä ...b5, jolla musta pitäisi sotilaan.} Bf5 e3 {Avaa lähetille tie c4:ään.} e6 Bxc4 {Ota sotilas takaisin.} Bb4 O-O {Linnoita, niin ratsun kiinnitys päättyy.} O-O Qe2 {Valmistele e4.} Nbd7 e4 {Nyt koko keskusta!} Bg6 Bd3 {Suojaa e4.} Bh5 e5 {Aja f6-ratsu pois.} Nd5 Nxd5 {Vaihda ratsut.} cxd5 Qe3 {Astu pois kiinnityksestä, Ng5 seuraavaksi. | Sinulla on tilaa ja lähettisi tähtää h7:ään.}',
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
        pgn: 'e4 c5 {Taistele d4-ruudusta sivusta käsin.} Nf3 d6 {Valvo e5:tä ja avaa tie lähetille.} d4 cxd4 {Vaihda sivusotilas keskussotilaaseen.} Nxd4 Nf6 {Kehitä ratsu ja uhkaa e4-sotilasta.} Nc3 a6 {Najdorf! Pidä valkea poissa b5-ruudusta.} Be3 e5 {Häädä ratsu keskustasta.} Nb3 Be6 {Lähetti vartioimaan d5-ruutua.} f3 Be7 {Kehitä lähetti ja valmistele linnoitus.} Qd2 O-O {Kuningas turvaan.} O-O-O {Linnoitukset eri puolilla: molemmat hyökkäävät!} Nbd7 {Viimeinen ratsu peliin.} g4 b5 {Hyökkää kohti kuningasta!} g5 b4 {Vastaa hyökkäyksellä: c3-ratsu on uhattuna.} Ne2 Ne8 {Väistä g5-sotilasta.} f4 a5 {Eteenpäin: ...a4 ajaa b3-ratsun pois. | Kilpajuoksu: kumman hyökkäys ehtii ensin?}',
      },
      {
        id: 'najdorf-bg5',
        name: 'Najdorf: 6.Bg5',
        pgn: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 {Valkea painaa ratsuasi.} e6 {Avaa tie lähetille, niin se pääsee e7:ään.} f4 Be7 {Vapauta ratsu kiinnityksestä.} Qf3 Qc7 {Kuningatar c-linjalle. Se vartioi myös e5:tä.} O-O-O Nbd7 {Tue f6-ratsua.} g4 b5 {Aloita hyökkäys kuningatarsivustalla.} Bxf6 Nxf6 {Lyö ratsulla, niin asema pysyy ehjänä.} g5 Nd7 {Väistä kohti c5:tä ja e5:tä.} f5 Bxg5+ {Nappaa sotilas shakilla.} Kb1 Ne5 {Ratsu keskelle, kuningatar on uhattuna. | Terävä asema: sotilas plussalla, mutta kuninkaasi on keskellä.}',
      },
      {
        id: 'lohikaarme',
        name: 'Lohikäärme: Jugoslavialainen hyökkäys',
        pgn: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 {Lohikäärme! Tee lähetille paikka g7:ään.} Be3 Bg7 {Lähetti pitkälle linjalle.} f3 O-O {Kuningas turvaan lähetin taakse.} Qd2 Nc6 {Paina d4-ratsua.} Bc4 {Lähetti tähtää kohti kuningastasi.} Bd7 {Tee tilaa tornille c8:aan.} O-O-O Rc8 {Torni c-linjalle, kuningasta vastapäätä.} Bb3 Ne5 {Ratsu kohti c4:ää.} Kb1 Nc4 {Pakota vaihto c4:ssä.} Bxc4 Rxc4 {Torni c-linjalle, suoraan peliin.} g4 b5 {Sotilas eteenpäin: ...b4 ajaa c3-ratsun pois. | Hyökkäät kuningatarsivustalla, valkea h-linjalla. Nopeus ratkaisee!}',
      },
      {
        id: 'alapin',
        name: 'Alapin: 2.c3',
        pgn: 'e4 c5 c3 {Valkea haluaa d4:n ja koko keskustan.} Nf6 {Uhkaa e4:ää. Valkea ei voi suojata sitä Nc3:lla.} e5 Nd5 {Ratsu turvaan keskelle lautaa.} d4 cxd4 {Vaihda sotilas.} Nf3 Nc6 {Kehitä ratsu ja paina keskustaa.} cxd4 d6 {Haasta e5-sotilas.} Bc4 Nb6 {Väistä ja uhkaa lähettiä.} Bb5 dxe5 {Riko valkean keskusta.} Nxe5 Bd7 {Vapauta c6-ratsu kiinnityksestä.} Nxd7 Qxd7 {Lyö takaisin ja kehity.} Nc3 e6 {Avaa tie f8-lähetille.} O-O Be7 {Kehitä ja valmistele linnoitus.} Be3 O-O {Kuningas turvaan. | Valkean d4-sotilas on yksin. Pidä ratsu d5:ssä ja paina d4:ää.}',
      },
      {
        id: 'moskova',
        name: 'Moskovan muunnelma: 3.Bb5+',
        pgn: 'e4 c5 Nf3 d6 Bb5+ {Shakki! Valkea välttää pitkän teorian.} Bd7 {Torju shakki ja tarjoa vaihtoa.} Bxd7+ Qxd7 {Lyö kuningattarella, niin ratsu pääsee c6:een.} O-O Nc6 {Ratsu valvomaan d4:ää.} c3 Nf6 {Uhkaa e4:ää.} Re1 e6 {Avaa tie lähetille ja valmistele ...d5.} d4 cxd4 {Vaihda keskustassa.} cxd4 d5 {Iske keskustaan!} e5 Ne4 {Hyppää eteenpäin vahvaan ruutuun.} Nbd2 Nxd2 {Vaihda ratsut.} Bxd2 Be7 {Kehitä ja valmistele linnoitus.} Rc1 O-O {Kuningas turvaan. | Tasainen asema. Vie tornit c-linjalle.}',
      },
      {
        id: 'suljettu',
        name: 'Suljettu sisilialainen',
        pgn: 'e4 c5 Nc3 {Suljettu sisilialainen: valkea ei kiirehdi.} Nc6 {Ota ote d4-ruudusta.} g3 g6 {Tee lähetille paikka g7:ään.} Bg2 Bg7 {Lähetti pitkälle linjalle. Sekin valvoo d4:ää.} d3 d6 {Avaa tie toiselle lähetille.} f4 {Valkea valmistelee hyökkäystä.} e6 {Hidasta f5-etenemistä.} Nf3 Nge7 {Ratsu e7:ään, niin f-sotilas pääsee liikkumaan.} O-O O-O {Kuningas turvaan.} Be3 Nd4 {Ratsu vahvaan ruutuun: c5-sotilas tukee sitä.} Qd2 Rb8 {Valmistele ...b5.} Rae1 b5 {Etene: ...b4 ajaa c3-ratsun pois. | Sinä hyökkäät kuningatarsivustalla, valkea kuninkaan puolella.}',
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
        pgn: 'e4 c6 {Valmistele ...d5: c-sotilas tukee sitä.} d4 d5 {Haasta keskusta heti.} Nc3 dxe4 {Vaihda sotilaat.} Nxe4 Bf5 {Lähetti ulos ja ratsun kimppuun. Tämä on Caro-Kannin idea!} Ng3 Bg6 {Väistä ja pidä hyvä linja.} h4 {Valkea uhkaa vangita lähetin h5:llä.} h6 {Tee lähetille pakoruutu h7.} Nf3 Nd7 {Estä ratsun hyppy e5:een.} h5 Bh7 {Lähetti on turvassa.} Bd3 Bxd3 {Vaihda lähetit.} Qxd3 e6 {Avaa tie toiselle lähetille.} Bd2 Ngf6 {Toinenkin ratsu peliin.} O-O-O Be7 {Valmistele linnoitus.} Kb1 O-O {Kuningas turvaan.} Ne4 c5 {Iske keskustaan juuri nyt. | Vankka asema. Vaihdot keskustassa sopivat sinulle.}',
      },
      {
        id: 'edistys',
        name: 'Edistysmuunnelma',
        pgn: 'e4 c6 d4 d5 e5 {Valkea ottaa tilaa.} Bf5 {Lähetti ulos ennen kuin ...e6 sulkee tien.} Nf3 e6 {Tue d5. Lähetti on jo ulkona.} Be2 c5 {Iske sotilasketjun tyveen!} Be3 cxd4 {Vaihda ja avaa c-linja.} Nxd4 Ne7 {Ratsu peliin, kohti c6:ta tai g6:ta.} O-O Nbc6 {Paina d4-ratsua ja e5-sotilasta.} Bb5 a6 {Kysy lähetiltä.} Bxc6+ bxc6 {Lyö sotilaalla: d5 saa tukea.} c4 Qd7 {Tue c6:ta ja pidä asema koossa.} Nc3 dxc4 {Nappaa sotilas ja vapauta d5 ratsulle. | Sinulla on lähettipari ja vahva d5-ruutu.}',
      },
      {
        id: 'edistys-g4',
        name: 'Edistys: terävä 4.Nc3 ja g4',
        pgn: 'e4 c6 d4 d5 e5 Bf5 Nc3 e6 {Tue d5. Lähetti on jo ulkona.} g4 {Valkea jahtaa lähettiä.} Bg6 {Väistä rauhassa.} Nge2 c5 {Vastaa keskustassa, kun valkea hyökkää laidalla.} h4 {Valkea uhkaa h5:tä.} h6 {Tee lähetille pakoruutu h7.} Be3 Nc6 {Lisää painetta d4:ään.} h5 Bh7 {Lähetti pysyy pitkällä lävistäjällä.} Qd2 cxd4 {Avaa keskusta: valkean kuningas on siellä.} Nxd4 Nge7 {Kehitä ratsu ja tue c6:ta. | Terävä asema: valkean sotilaat ovat edenneet ja jättäneet heikkouksia.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 c6 d4 d5 exd5 cxd5 {Lyö takaisin kohti keskustaa.} Bd3 Nc6 {Kehitä ratsu ja paina d4:ää.} c3 Nf6 {Toinenkin ratsu peliin.} Bf4 Bg4 {Lähetti ulos ennen ...e6:ta.} Qb3 {Valkea uhkaa b7-sotilasta.} Qd7 {Suojaa b7.} Nd2 e6 {Tue d5 ja avaa tie lähetille.} Ngf3 Bd6 {Tarjoa lähettien vaihtoa.} Bxd6 Qxd6 {Lyö takaisin.} O-O O-O {Kuningas turvaan.} Rfe1 Rab8 {Torni tukemaan ...b5:tä.} h3 Bh5 {Säilytä lähetti: se voi mennä g6:een.} Ne5 Rfc8 {Toinenkin torni kuningatarsivustalle. | Tasainen asema. Suunnitelmasi on ...b5–b4, joka heikentää c3:n.}',
      },
      {
        id: 'panov',
        name: 'Panovin hyökkäys',
        pgn: 'e4 c6 d4 d5 exd5 cxd5 c4 {Panovin hyökkäys: valkea painaa d5:tä.} Nf6 {Suojaa d5 ratsulla.} Nc3 e6 {Lisää tukea d5:lle.} Nf3 Be7 {Valmistele linnoitus.} cxd5 Nxd5 {Lyö ratsulla: se seisoo d5:ssä vahvasti.} Bd3 Nc6 {Paina yksinäistä d4-sotilasta.} O-O O-O {Kuningas turvaan.} Re1 Bf6 {Paina d4-sotilasta.} Be4 Nce7 {Vahvista d5-ruutua.} Ne5 Bd7 {Kehitä viimeinen lähetti. | Ruutu d5 on sinun ja d4-sotilas jää heikoksi. Jatka ...Bc6.}',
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
        pgn: 'e4 e6 {Valmistele ...d5: e-sotilas tukee sitä.} d4 d5 {Haasta e4-sotilas.} e5 {Valkea sulkee keskustan.} c5 {Iske sotilasketjun tyveen!} c3 Nc6 {Lisää painetta d4:ään.} Nf3 Qb6 {Kolmas hyökkääjä d4:n kimppuun. Samalla uhkaat b2:ta.} a3 {Valkea aikoo b4:n.} c4 {Lukitse kuningatarsivusta.} Nbd2 Na5 {Ratsu kohti b3-ruutua.} Be2 Bd7 {Kehitä lähetti.} O-O Ne7 {Ratsu peliin kohti kuningassivustaa.} Re1 h6 {Estä Ng5.} Nf1 O-O-O {Linnoita puolelle, joka on suljettu. | Valkea on ahtaalla vasemmalla. Hyökkää itse ...g5:llä.}',
      },
      {
        id: 'winawer',
        name: 'Winawer: myrkytetty sotilas',
        pgn: 'e4 e6 d4 d5 Nc3 Bb4 {Kiinnitä ratsu, joka suojaa e4:ää.} e5 c5 {Iske d4:ään.} a3 Bxc3+ {Vaihda ja riko valkean sotilaat.} bxc3 Ne7 {Ratsu peliin. Se vartioi f5:tä ja g6:ta.} Qg4 {Valkea uhkaa g7-sotilasta.} Qc7 {Anna sotilaat! Saat vastapelin keskustassa.} Qxg7 Rg8 {Torni uhkaa kuningatarta.} Qxh7 cxd4 {Avaa keskusta.} Ne2 Nbc6 {Paina e5:tä ja tue d4:ää.} f4 Bd7 {Lähetti peliin, niin voit linnoittaa pitkälle.} Qd3 dxc3 {Nappaa sotilas ja avaa c-linja.} Qxc3 O-O-O {Kuningas turvaan ja torni peliin.} Rb1 d4 {Eteenpäin! Lähettisi saa tilaa. | Erittäin terävä: valkean kuningas on keskellä ja nappulasi ovat pelissä.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'e4 e6 d4 d5 exd5 exd5 {Lyö takaisin: c8-lähetti on nyt vapaa!} Nf3 Nf6 {Kehitä ratsu.} Bd3 Bd6 {Lähetti hyvälle linjalle.} O-O O-O {Kuningas turvaan.} Bg5 {Valkea kiinnittää ratsusi.} Bg4 {Tee sama takaisin!} Nbd2 Nbd7 {Tue f6-ratsua, niin kiinnitys ei haittaa.} c3 c6 {Tue d5-sotilasta.} Qc2 Qc7 {Kuningatar pois kiinnityksestä.} Rfe1 Rfe8 {Torni avoimelle e-linjalle. | Täysin tasainen asema. Tornien vaihto johtaa rauhalliseen loppupeliin.}',
      },
      {
        id: 'tarrasch',
        name: 'Tarrasch: 3.Nd2 c5',
        pgn: 'e4 e6 d4 d5 Nd2 {Tässä ratsua ei voi kiinnittää.} c5 {Iske heti keskustaan.} exd5 Qxd5 {Lyö kuningattarella. Nc3 ei nyt uhkaa sitä.} Ngf3 cxd4 {Ota sotilas.} Bc4 Qd6 {Väistä lähettiä.} O-O Nf6 {Kehitä ratsu.} Nb3 Nc6 {Suojaa d4-sotilasta ja kehitä ratsu.} Nbxd4 Nxd4 {Vaihda ratsut.} Nxd4 a6 {Pidä valkea poissa b5:stä.} Re1 Bd7 {Kehitä lähetti.} c3 Qc7 {Kuningatar c-linjalle: c4-lähetti on uhattuna.} Bb3 Bd6 {Lähetti peliin ja h2 on uhattuna.} h3 O-O {Kuningas turvaan. | Kaikki nappulat ovat pelissä. Iske ...e5, kun se onnistuu.}',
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
        pgn: 'e4 d5 {Haasta e4-sotilas heti.} exd5 Qxd5 {Lyö takaisin.} Nc3 Qa5 {Väistä a5:een. Siellä kuningatar on turvassa.} d4 Nf6 {Kehitä ratsu.} Nf3 c6 {Tee kuningattarelle paluutie ja vartioi b5:tä.} Bc4 Bf5 {Lähetti ulos ennen ...e6:ta.} Bd2 {Varo: ratsun siirto avaisi hyökkäyksen kuningattareesi.} e6 {Avaa tie toiselle lähetille.} Qe2 Bb4 {Paina c3-ratsua.} a3 Nbd7 {Kehity rauhassa: axb4 menettäisi a1-tornin.} O-O-O Bxc3 {Nyt lähetti on oikeasti uhattuna: vaihda.} Bxc3 Qc7 {Väistä c3-lähettiä.} Ne5 O-O {Kuningas turvaan. | Vankka asema. Jatka ...b5 kohti valkean kuningasta.}',
      },
      {
        id: 'qd6',
        name: 'Moderni 3...Qd6',
        pgn: 'e4 d5 exd5 Qxd5 Nc3 Qd6 {Väistä d6:een: keskellä, mutta turvassa.} d4 Nf6 {Kehitä ratsu.} Nf3 a6 {Pidä ratsu ja lähetti poissa b5:stä.} g3 b5 {Ota tilaa ja tee paikka lähetille.} Bg2 Bb7 {Lähetti vastakkain valkean lähetin kanssa.} O-O e6 {Avaa tie viimeiselle lähetille.} a3 Be7 {Kehitä ja valmistele linnoitus.} Ne5 Bxg2 {Vaihda valkokenttäiset lähetit.} Kxg2 O-O {Kuningas turvaan.} Qf3 c6 {Sulje lävistäjä: a8-torni oli uhattuna. | Vankka asema. Haasta e5-ratsu ...Nbd7:llä.}',
      },
      {
        id: 'bg4',
        name: 'Terävä 3.Nf3 Bg4',
        pgn: 'e4 d5 exd5 Qxd5 Nf3 Bg4 {Kiinnitä ratsu.} Be2 Nc6 {Kehitä ratsu ja valmistele pitkä linnoitus.} d4 O-O-O {Linnoita pitkälle: torni painaa heti d-linjaa.} c4 Qf5 {Väistä ja pidä kuningatar aktiivisena.} Be3 Bxf3 {Poista d4-sotilaan puolustaja.} Bxf3 Nxd4 {Isku! d-linja on sinun.} Bxd4 Qe6+ {Shakki antaa sinulle ajan.} Be2 Qe4 {Uhkaa d4-lähettiä ja g2-sotilasta. | Saat nappulan takaisin ja jäät aktiiviseksi.}',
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
        pgn: 'd4 Nf6 {Kehitä ratsu ja estä e4.} c4 g6 {Tee lähetille paikka g7:ään.} Nc3 Bg7 {Lähetti pitkälle linjalle.} e4 d6 {Anna valkean rakentaa, mutta pidä e5 hallussa.} Nf3 O-O {Kuningas turvaan.} Be2 e5 {Nyt isku keskustaan!} O-O Nc6 {Lisää painetta d4:ään.} d5 Ne7 {Ratsu kuningassivustalle, jonne hyökkäät.} Ne1 {Valkea etenee pian kuningatarsivustalla.} Nd7 {Tee tilaa f-sotilaalle.} Nd3 f5 {Hyökkäys alkaa!} Bd2 Nf6 {Ratsu takaisin painamaan e4:ää.} f3 f4 {Lukitse ja valmistele ...g5–g4. | Klassinen kilpajuoksu: sinä hyökkäät kohti kuningasta.}',
      },
      {
        id: 'samisch',
        name: 'Sämisch',
        pgn: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 {Valkea tukee keskustaa ja vartioi g4:ää.} O-O {Kuningas turvaan.} Be3 e5 {Iske keskustaan.} d5 Nh5 {Tee tilaa f-sotilaalle.} Qd2 f5 {Haasta valkean keskusta.} O-O-O Nd7 {Toinenkin ratsu peliin.} Bd3 Nc5 {Ratsu hyvään ruutuun, d3-lähetti on uhattuna.} Bc2 a5 {Varmista ratsun paikka: b4 vaikeutuu.} Nge2 b6 {Tue c5-ratsua. | Ratsusi pysyy c5:ssä. Hyökkää ...fxe4:llä tai a-sotilaalla.}',
      },
      {
        id: 'fianketto',
        name: 'Fiankettomuunnelma',
        pgn: 'd4 Nf6 c4 g6 Nf3 Bg7 {Lähetti pitkälle linjalle.} g3 {Valkea tekee saman lähetilleen.} O-O {Kuningas turvaan.} Bg2 d6 {Valvo e5-ruutua.} O-O Nbd7 {Valmistele ...e5.} Nc3 e5 {Iske keskustaan.} e4 c6 {Vartioi d5:tä ja avaa tie kuningattarelle.} h3 Qb6 {Paina d4- ja b2-sotilaita.} Re1 exd4 {Avaa g7-lähetin lävistäjä.} Nxd4 Ng4 {Avaus d4:ään! Jos hxg4, niin ...Qxd4.} Nce2 Nge5 {Ratsu keskelle, c4 on uhattuna.} b3 Nc5 {Toinenkin ratsu kohti d3:a. | Nappulasi ovat aktiivisia ja d3-ruutu on valkean heikko kohta.}',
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
        pgn: 'd4 d5 {Ota oma osasi keskustasta.} c4 c6 {Tue d5 niin, että c8-lähetti jää vapaaksi.} Nf3 Nf6 {Kehitä ratsu ja tue d5:tä.} Nc3 dxc4 {Ota sotilas. ...b5 uhkaa pitää sen.} a4 {Valkea estää ...b5:n.} Bf5 {Lähetti ulos ennen ...e6:ta.} e3 e6 {Avaa tie toiselle lähetille.} Bxc4 Bb4 {Kiinnitä ratsu, niin e4 viivästyy.} O-O O-O {Kuningas turvaan.} Qe2 Nbd7 {Viimeinen ratsu peliin.} e4 Bg6 {Väistä sotilaan uhkaa.} Bd3 Bh5 {Kiinnitä f3-ratsu.} e5 Nd5 {Ratsu vahvaan ruutuun keskelle.} Nxd5 cxd5 {Lyö c-sotilaalla: c-linja aukeaa.} Qe3 Bg6 {Haasta vaarallinen d3-lähetti.} Ng5 Be7 {Haasta myös ratsu. | Keskusta on suljettu ja asemasi vankka. Pelaa c-linjalla.}',
      },
      {
        id: 'vaihto',
        name: 'Vaihtomuunnelma',
        pgn: 'd4 d5 c4 c6 cxd5 cxd5 {Lyö takaisin.} Nc3 Nf6 {Kehitä ratsu.} Bf4 Nc6 {Toinenkin ratsu peliin.} e3 Bf5 {Lähetti ulos ennen ...e6:ta.} Nf3 e6 {Tue d5 ja avaa tie toiselle lähetille.} Qb3 {Valkea uhkaa b7-sotilasta.} Bb4 {Katkaise kuningattaren linja ja kiinnitä ratsu.} Bb5 O-O {Kuningas turvaan.} Bxc6 Bxc3+ {Lyö ensin shakilla.} Qxc3 Rc8 {Kiinnitä c6-lähetti: se ei pääse karkuun.} Ne5 Ng4 {Haasta valkean vahva ratsu.} Nxg4 Bxg4 {Lyö takaisin. | Saat c6-lähetin takaisin. Erivärisillä läheteillä asema on tasainen.}',
      },
      {
        id: 'e3',
        name: 'Rauhallinen 3.e3',
        pgn: 'd4 d5 c4 c6 e3 {Valkea sulki oman lähettinsä.} Bf5 {Vie omasi ulos heti.} Nc3 e6 {Avaa tie toiselle lähetille.} Nf3 Nd7 {Kehitä ratsu ja valvo e5:tä.} Bd3 Bxd3 {Vaihda lähetit.} Qxd3 Ngf6 {Toinenkin ratsu peliin.} O-O Bd6 {Lähetti tähtää h2:een.} e4 dxe4 {Avaa keskusta.} Nxe4 Nxe4 {Vaihda ratsut: ahtaus helpottaa.} Qxe4 O-O {Kuningas turvaan.} Re1 Nf6 {Kehitä ja uhkaa kuningatarta.} Qe2 c5 {Iske d4:ään. | Vapautit asemasi. Peli on tasaista.}',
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
        pgn: 'e4 e5 {Sotilas keskustaan.} Qh5 {Valkea uhkaa e5-sotilasta.} Nc6 {Suojaa e5 ja kehitä ratsu.} Bc4 {Nyt uhkana on matti f7:ssä!} g6 {Torju matti ja häädä kuningatar.} Qf3 {Uusi mattiuhka f7:ssä.} Nf6 {Sulje f-linja ratsulla.} g4 {Valkea aikoo häätää ratsusi g5:llä.} Nd4 {Vastahyökkäys! Uhkaat kuningatarta ja c2-sotilasta.} Qd1 d5 {Avaa keskusta, kun valkea on kehittymättä. | Matti torjuttu, ja nyt sinä hyökkäät. Valkean kuningatar palasi lähtöruutuunsa.}',
      },
      {
        id: 'blackburne',
        name: 'Blackburnen ansa (Kostić)',
        side: 'b',
        pgn: 'e4 e5 Nf3 Nc6 {Suojaa e5 ja kehitä ratsu.} Bc4 Nd4 {Syötti: e5 näyttää olevan ilmainen.} Nxe5 {Ahne lyönti!} Qg5 {Uhkaa ratsua ja g2-sotilasta yhtä aikaa.} Nxf7 {Valkea ahnehtii lisää.} Qxg2 {Lyö g2 ja uhkaa tornia.} Rf1 Qxe4+ {Shakki!} Be2 Nf3# {Tukahdutusmatti ratsulla! | Matti! Ansa on kuitenkin riski: jos valkea ei lyö e5:tä, olet hieman huonommalla.}',
      },
      {
        id: 'legal',
        name: 'Légalin matti',
        side: 'w',
        pgn: 'e4 e5 Nf3 d6 Bc4 {Lähetti kohti f7:ää.} Bg4 {Musta kiinnittää ratsusi kuningattareen.} Nc3 {Kehitä rauhassa lisää.} g6 {Musta hukkaa siirron.} Nxe5 {Lyö silti! Kiinnitys ei pidä.} Bxd1 {Musta ottaa kuningattaren...} Bxf7+ {Shakki! Kuninkaalla on vain yksi ruutu.} Ke7 Nd5# {Toinen ratsu tekee matin. | Matti kolmella kevyellä upseerilla! Kuningatar oli vain syötti.}',
      },
      {
        id: 'elefantti',
        name: 'Elefanttiansa',
        side: 'b',
        pgn: 'd4 d5 c4 e6 {Tue d5.} Nc3 Nf6 {Kehitä ratsu.} Bg5 {Valkea kiinnittää ratsusi.} Nbd7 {Viritä ansa: d5 näyttää olevan ilmainen.} cxd5 exd5 {Lyö takaisin.} Nxd5 {Valkea luulee, ettei f6-ratsu voi liikkua.} Nxd5 {Lyö! Saat kuningattaren takaisin.} Bxd8 Bb4+ {Shakki! Valkean on pakko antaa kuningatar.} Qd2 Bxd2+ {Ota kuningatar.} Kxd2 Kxd8 {Ota vielä lähetti. | Voitit ratsun yhdestä sotilaasta.}',
      },
      {
        id: 'nooan-arkki',
        name: 'Nooan arkin ansa',
        side: 'b',
        pgn: 'e4 e5 Nf3 Nc6 Bb5 a6 {Kysy lähetiltä: lyötkö vai väistätkö?} Ba4 d6 {Suojaa e5 ja viritä ansa.} d4 b5 {Aja lähetti b3:een.} Bb3 Nxd4 {Lyö ja vaihda ratsut.} Nxd4 exd4 {Lyö takaisin. Sotilas on syötti.} Qxd4 {Virhe! Valkea tarttui syöttiin.} c5 {Häädä kuningatar.} Qd5 {Valkea uhkaa mattia ja tornia.} Be6 {Torju matti ja uhkaa kuningatarta.} Qc6+ Bd7 {Torju shakki ja uhkaa taas kuningatarta.} Qd5 c4 {Sulje ansa! | b3-lähetti jäi sotilaiden väliin. Voitat sen.}',
      },
      {
        id: 'lasker',
        name: 'Laskerin ansa (Albinin vastagambiitti)',
        side: 'b',
        pgn: 'd4 d5 c4 e5 {Vastagambiitti: tarjoa sotilas.} dxe5 d4 {Työnnä sotilas valkean alueelle.} e3 {Virhe! Nf3 olisi ollut oikein.} Bb4+ {Ensin shakki, sitten lyönti.} Bd2 dxe3 {Lyö! Lähetti on syötti.} Bxb4 {Valkea ottaa lähetin.} exf2+ {Shakki!} Ke2 fxg1=N+ {Korota ratsuksi, niin se antaa shakin!} Ke1 Qh4+ {Kuningatar hyökkäykseen shakilla.} Kd2 Nc6 {Kehitä ratsu ja uhkaa b4-lähettiä. | Olet voitolla, ja valkean kuningas on pulassa.}',
      },
    ],
  },
  {
    id: 'skotlantilainen',
    name: 'Skotlantilainen peli',
    side: 'w',
    level: 'Aloittelija',
    intro: 'Skotlantilaisessa pelissä (1.e4 e5 2.Nf3 Nc6 3.d4) valkea avaa keskustan heti. Asemat ovat selkeitä ja nappulat pääsevät nopeasti peliin.',
    ideas: [
      'd4 avaa keskustan ennen kuin musta ehtii rakentaa sitä.',
      'Ratsu d4:ssä on vahva, mutta sitä vastaan hyökätään helposti.',
      'Vaihto c6:ssa rikkoo mustan sotilasrakenteen.',
      'Sotilas e5:ssä vie tilaa mustan nappuloilta.',
    ],
    lines: [
      {
        id: 'mieses',
        name: 'Pääjatko 4...Nf6',
        pgn: 'e4 {Sotilas keskustaan.} e5 Nf3 {Kehitä ja uhkaa e5:tä.} Nc6 d4 {Avaa keskusta heti.} exd4 Nxd4 {Ratsu keskelle lautaa.} Nf6 {Musta painaa e4:ää.} Nxc6 {Vaihda ratsut ennen ...Bb4-kiinnitystä.} bxc6 e5 {Aja ratsu pois.} Qe7 Qe2 {Suojaa e5 ja torju kiinnitys.} Nd5 c4 {Aja ratsu taas liikkeelle.} Ba6 b3 {Suojaa c4.} g6 f4 {Tue e5-sotilasta.} d6 Qf2 {Pois e-linjalta, f1-lähetti vapautuu.} Nf6 {Mahdollista: e5 on kiinnitetty.} Be2 {Katkaise e-linja: nyt e5 voi lyödä. | Sinulla on tilaa ja mustan sotilaat ovat hajallaan.}',
      },
      {
        id: 'bc5',
        name: 'Klassinen 4...Bc5',
        pgn: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 {Musta hyökkää ratsuun.} Nxc6 {Vaihda ja vie lähetiltä kohde.} Qf6 {Musta uhkaa mattia f2:ssa.} Qd2 {Torju uhka: kuningatar suojaa f2:n rivillä.} dxc6 Nc3 {Kehitä ratsu.} Be6 Na4 {Aja c5-lähetti liikkeelle.} Rd8 Bd3 {Kehitä ja peitä d-linja.} Bd4 O-O {Kuningas turvaan.} a6 Nc3 {Palaa ajoissa: ...b5 oli tulossa.} Ne7 Ne2 {Haasta d4-lähetti. | Neljä sotilasta kolmea vastaan kuningassivustalla: tavoite on f4.}',
      },
    ],
  },
  {
    id: 'wienilainen',
    name: 'Wieniläinen peli',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Wieniläinen peli (1.e4 e5 2.Nc3) valmistelee f4-iskua. Valkea saa avoimen f-linjan ja hyökkäyksen, mutta välttää paljon espanjalaisen ja italialaisen teoriaa.',
    ideas: [
      'Nc3 tukee e4:ää ja valmistelee f4:ää.',
      'f4 avaa f-linjan tornille ja hyökkäykselle.',
      'Lähetti c4:ssä painaa f7:ää.',
      'Varo ...d5-vastaiskua keskustaan.',
    ],
    lines: [
      {
        id: 'gambiitti',
        name: 'Wieniläinen gambiitti',
        pgn: 'e4 {Sotilas keskustaan.} e5 Nc3 {Ratsu tukee e4:ää ja valmistelee f4:ää.} Nf6 {Musta kehittää ja painaa e4:ää.} f4 {Isku keskustaan: f-linja aukeaa.} d5 {Musta vastaa keskustaiskulla.} fxe5 {Lyö: sotilas työntää ratsua.} Nxe4 Nf3 {Kehitä ja suojaa e5.} Be7 d3 {Aja ratsu pois keskustasta.} Nxc3 bxc3 {Lyö takaisin kohti keskustaa.} O-O d4 {Rakenna vahva keskusta.} c5 Bd3 {Lähetti tähtää h7:ään.} Nc6 O-O {Kuningas turvaan ja torni f-linjalle.} Bg4 Be3 {Tue d4:ää. | Avoin f-linja ja lähetti d3:ssa: hyökkää kuningassivustalla.}',
      },
      {
        id: 'nc6',
        name: 'Rauhallinen 2...Nc6',
        pgn: 'e4 e5 Nc3 Nc6 {Musta kehittää symmetrisesti.} Bc4 {Lähetti kohti f7:ää.} Nf6 d3 {Tue e4 ja avaa tie lähetille.} Bc5 f4 {Avaa f-linja hyökkäystä varten.} d6 Nf3 {Kehitä ja paina e5:tä.} Bg4 h3 {Kysy lähetiltä heti.} Bxf3 Qxf3 {Kuningatar peliin, f-linja aukeaa pian.} exf4 Bb5 {Kiinnitä c6-ratsu: ...Nd4 ei enää onnistu.} O-O Bxc6 {Vaihda ja riko mustan sotilaat.} bxc6 Bxf4 {Sotilas takaisin ja lähetti peliin.} Rb8 O-O-O {Kuningas turvaan ja torni keskelle. | Mustan sotilaat ovat hajallaan. Hyökkää g4:llä.}',
      },
      {
        id: 'exf4',
        name: 'Gambiitti 3...exf4',
        pgn: 'e4 e5 Nc3 Nf6 f4 exf4 {Musta ottaa sotilaan.} e5 {Aja ratsu pois.} Ng8 Nf3 {Kehitä ja estä ...Qh4+.} d6 d4 {Ota keskusta.} dxe5 Qe2 {Hyökkää e5:een kuningattarella.} Be7 Qxe5 {Lyö takaisin ja uhkaa g7:ää.} Nf6 Bxf4 {Sotilas takaisin ja lähetti peliin.} c6 O-O-O {Kuningas turvaan ja torni d-linjalle.} O-O Bd3 {Lähetti tähtää h7:ään. | Kehitys on edellä. Hyökkää kuningassivustalla.}',
      },
      {
        id: 'ansa',
        name: 'Ansa 6...Be7?',
        pgn: 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Bg4 {Musta kiinnittää ratsun.} Qe2 {Hyökkää e4-ratsuun!} Be7 {Virhe: Nxc3 oli pakko.} Nxe4 {Lyö ratsu.} dxe4 Qxe4 {Lyö ja uhkaa g4:ää ja b7:ää.} Be6 d4 {Ota keskusta ja avaa tie lähetille.} c5 Bb5+ {Kehitä shakilla.} Nc6 Bxc6+ {Vaihda ja riko mustan sotilaat.} bxc6 Qxc6+ {Toinen sotilas shakilla.} Bd7 Qe4 {Palaa turvaan keskelle. | Kaksi sotilasta plussalla. Linnoita ja vaihda nappuloita.}',
      },
    ],
  },
  {
    id: 'kuninkaan-gambiitti',
    name: 'Kuninkaan gambiitti',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Kuninkaan gambiitti (1.e4 e5 2.f4) on romanttisen shakin klassikko. Valkea uhraa sotilaan saadakseen keskustan ja avoimen f-linjan. Peli on terävää alusta asti.',
    ideas: [
      'f4 houkuttelee e5-sotilaan pois keskustasta.',
      'Nf3 estää ...Qh4+-shakin.',
      'Avoin f-linja ja lähetti c4:ssä painavat f7:ää.',
      'Kehitys ratkaisee: sotilas on sivuseikka.',
    ],
    lines: [
      {
        id: 'hyvaksytty',
        name: 'Hyväksytty gambiitti',
        pgn: 'e4 {Sotilas keskustaan.} e5 f4 {Uhraa sotilas avoimen f-linjan vuoksi.} exf4 {Musta ottaa sotilaan.} Nf3 {Kehitä ja estä ...Qh4+.} g5 {Musta pitää kiinni sotilaasta.} h4 {Iske sotilasketjuun heti.} g4 Ne5 {Ratsu keskelle: Kieseritzkyn gambiitti.} Nf6 Bc4 {Lähetti kohti f7:ää.} d5 exd5 {Lyö: linjat aukeavat.} Bd6 d4 {Tue ratsua ja keskustaa.} Nh5 O-O {Kuningas turvaan ja torni f-linjalle.} Qxh4 Qe1 {Tarjoa kuningattarien vaihtoa: hyökkäys laantuu.} Qxe1 Rxe1 {Lyö takaisin, torni e-linjalle. | Musta on sotilaan edellä, mutta e5-ratsusi ja keskustasi ovat vahvoja.}',
      },
      {
        id: 'hylatty',
        name: 'Hylätty gambiitti',
        pgn: 'e4 e5 f4 Bc5 {Musta torjuu: lähetti estää linnoituksen.} Nf3 {Kehitä ratsu ja paina e5:tä.} d6 c3 {Valmistele d4 ja aja lähetti pois.} Nf6 fxe5 {Avaa f-linja.} dxe5 d4 {Ota keskusta.} exd4 cxd4 {Lyö takaisin kohti keskustaa.} Bb4+ Bd2 {Torju shakki kehittäen.} Bxd2+ Nbxd2 {Lyö ratsulla ja kehity.} O-O Bd3 {Kehitä ja tue e4:ää.} Bg4 O-O {Kuningas turvaan ja torni f-linjalle.} Nc6 e5 {Aja f6-ratsu pois kuninkaansa suojasta. | Iso keskusta ja lähetti, joka tähtää h7:ään.}',
      },
      {
        id: 'fischer',
        name: 'Fischer 3...d6',
        pgn: 'e4 e5 f4 exf4 Nf3 d6 {Fischerin puolustus: estää Ne5:n.} d4 {Ota keskusta.} g5 h4 {Iske sotilasketjuun.} g4 Ng1 {Ratsu takaisin: e5 ja g5 eivät ole turvassa.} Bh6 Nc3 {Kehitä.} c6 Nge2 {Ratsu f4:n kimppuun.} Qf6 g3 {Iske f4:ään ja avaa linjat.} f3 Nf4 {Ratsu vahvaan ruutuun.} Qe7 Kf2 {Kuningas on täällä suojassa sotilaiden takana.} Nd7 Bd3 {Lähetti peliin ja e4 saa tukea. | Sotilas takana, mutta keskusta on sinun.}',
      },
      {
        id: 'moderni',
        name: 'Moderni 3...d5',
        pgn: 'e4 e5 f4 exf4 Nf3 d5 {Moderni: musta palauttaa sotilaan.} exd5 {Lyö.} Nf6 Bb5+ {Shakki kehittäen.} c6 dxc6 {Lyö.} bxc6 Bc4 {Lähetti kohti f7:ää.} Nd5 O-O {Linnoita.} Bd6 Nc3 {Haasta ratsu.} Be6 Ne4 {Ratsu keskelle, d6-lähetti on uhattuna.} O-O b3 {Tee lähetille paikka b2:een.} Bc7 Bb2 {Lähetti tähtää g7:ään.} Bg4 Qe2 {Kehitä ja yhdistä tornit. | Nappulasi ovat aktiivisempia ja f4-sotilas on heikko.}',
      },
      {
        id: 'cunningham',
        name: 'Cunningham 3...Be7',
        pgn: 'e4 e5 f4 exf4 Nf3 Be7 {Cunningham: musta uhkaa ...Bh4+.} Bc4 {Lähetti kohti f7:ää.} Nf6 e5 {Aja ratsu pois.} Ng4 O-O {Linnoita: ...Bh4+ ei enää haittaa.} d5 exd6 {Lyö ohestalyönnillä.} Qxd6 d4 {Ota keskusta.} O-O Nc3 {Kehitä ratsu.} Be6 Ne4 {Uhkaa kuningatarta ja vie ratsu keskelle.} Qb6 Qd3 {Suojaa c4-lähetti ja valmistele Bxf4. | Tasainen peli: keskusta on sinun ja f4-sotilas on heikko.}',
      },
    ],
  },
  {
    id: 'englantilainen',
    name: 'Englantilainen avaus',
    side: 'w',
    level: 'Keskitaso',
    intro: 'Englantilainen avaus (1.c4) hallitsee keskustaa sivulta. Valkea kehittää lähetin pitkälle lävistäjälle ja pelaa joustavasti. Hyvä valinta, jos pidät asemapelistä.',
    ideas: [
      'c4 hallitsee d5-ruutua.',
      'Lähetti g2:ssa painaa pitkää lävistäjää.',
      'Ratsu c3:ssa tukee d5:tä.',
      'Keskusta avataan vasta, kun nappulat ovat valmiina.',
    ],
    lines: [
      {
        id: 'kaanteinen',
        name: 'Käänteinen sisilialainen',
        pgn: 'c4 {Englantilainen: hallitse d5 sivulta.} e5 {Musta valtaa keskustaa.} Nc3 {Ratsu tukee d5:tä.} Nf6 g3 {Valmistele lähetti pitkälle lävistäjälle.} d5 cxd5 {Lyö sotilas pois keskustasta.} Nxd5 Bg2 {Lähetti painaa d5-ratsua.} Nb6 Nf3 {Kehitä ja paina e5:tä.} Nc6 O-O {Linnoita.} Be7 a3 {Valmistele b4.} O-O b4 {Ota tilaa kuningatarsivustalta.} Be6 Rb1 {Torni tukemaan b-sotilasta.} f6 d3 {Avaa tie c1-lähetille. | Pitkä lävistäjä on sinun. Jatka Ne4 ja Nc5.}',
      },
      {
        id: 'symmetrinen',
        name: 'Symmetrinen 1...c5',
        pgn: 'c4 c5 {Musta peilaa.} Nc3 {Kehitä ratsu kohti d5:tä.} Nc6 g3 {Tee lähetille paikka.} g6 Bg2 {Lähetti pitkälle lävistäjälle.} Bg7 Nf3 {Kehitä ja valmistele linnoitus.} Nf6 O-O {Linnoita.} O-O d4 {Avaa keskusta, kun linnoitus on valmis.} cxd4 Nxd4 {Lyö takaisin.} Nxd4 Qxd4 {Lyö kuningattarella.} d6 Qd3 {Väistä ajoissa g7-lähetin linjalta.} a6 Bd2 {Kehitä ja suojaa c3-ratsu.} Rb8 Rac1 {Torni c-linjalle. | Sinulla on enemmän tilaa. Musta tavoittelee ...b5:tä, joten vartioi sitä.}',
      },
    ],
  },
  {
    id: 'petrov',
    name: 'Petrovin puolustus',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Petrovin puolustus (1.e4 e5 2.Nf3 Nf6) on yksi vankimmista vastauksista 1.e4:ään. Musta vastahyökkää heti e4:ään ja saa tasaisen, turvallisen aseman.',
    ideas: [
      'Vastahyökkäys e4:ään ...Nf6:lla.',
      'Älä lyö e4:ää heti, jos valkea on lyönyt e5:n – aja ratsu ensin pois.',
      'Ratsu e4:ssä on vahva, kun sitä tukee ...d5.',
      'Kehitys ja linnoitus ennen seikkailuja.',
    ],
    lines: [
      {
        id: 'paajatko',
        name: 'Pääjatko 3.Nxe5',
        pgn: 'e4 e5 {Vastaa keskustaan.} Nf3 Nf6 {Vastahyökkäys e4:ään.} Nxe5 d6 {Aja ratsu ensin pois – älä lyö heti.} Nf3 Nxe4 {Nyt voit lyödä sotilaan takaisin.} d4 d5 {Tue ratsua keskustassa.} Bd3 Be7 {Kehitä ja valmistele linnoitus.} O-O O-O {Linnoita.} c4 Nf6 {Palaa ja suojaa d5.} Nc3 Nc6 {Kehitä ja paina d4:ää.} h3 Nb4 {Uhkaa vaihtaa vahva d3-lähetti.} Be2 dxc4 {Vaihda: d4-sotilas jää yksin.} Bxc4 Nbd5 {Ratsu eristetyn sotilaan eteen. | Tasainen asema. Paina d4-sotilasta ja vaihda nappuloita.}',
      },
      {
        id: 'nelja-ratsua',
        name: 'Neljän ratsun peli',
        pgn: 'e4 e5 Nf3 Nf6 Nc3 {Valkea puolustaa e4:ää.} Nc6 {Kehitä: neljän ratsun peli.} Bb5 Bb4 {Peilaa lähetti.} O-O O-O {Linnoita.} d3 d6 {Avaa tie c8-lähetille.} Bg5 Bxc3 {Vaihda ennen kuin ratsu hyppää d5:een.} bxc3 Qe7 {Pura kiinnitys.} Re1 Nd8 {Ratsu matkalle kohti e6:ta.} d4 Ne6 {Kysy g5-lähetiltä.} Bc1 a6 {Kysy myös b5-lähetiltä. | Vankka asema. Jatka ...Rd8 ja ...b5.}',
      },
    ],
  },
  {
    id: 'pirc',
    name: 'Pircin puolustus',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Pircin puolustuksessa (1.e4 d6 2.d4 Nf6 3.Nc3 g6) musta antaa valkean rakentaa keskustan ja iskee siihen myöhemmin. Lähetti g7:ssä on mustan tärkein nappula.',
    ideas: [
      'Anna valkean ottaa keskusta – iske siihen ...e5:llä tai ...c5:llä.',
      'Lähetti g7:ssä painaa pitkää lävistäjää.',
      'Vastapeli kuningatarsivustalla ...c6 ja ...b5.',
      'Linnoita ajoissa.',
    ],
    lines: [
      {
        id: 'klassinen',
        name: 'Klassinen 4.Nf3',
        pgn: 'e4 d6 {Pirc: anna valkean rakentaa, iske myöhemmin.} d4 Nf6 {Paina e4:ää.} Nc3 g6 {Valmistele lähetti g7:ään.} Nf3 Bg7 {Lähetti pitkälle lävistäjälle.} Be2 O-O {Linnoita.} O-O c6 {Valmistele ...b5 tai ...d5.} a4 Nbd7 {Valmistele ...e5-isku.} Be3 e5 {Iske keskustaan.} dxe5 dxe5 {Lyö takaisin: asema vapautuu.} h3 Qe7 {Kuningatar tukee e5:tä.} Qd3 a5 {Varmista ratsulle c5-ruutu. | Vankka asema. Ratsu menee seuraavaksi c5:een.}',
      },
      {
        id: 'hyokkays',
        name: 'Valkean hyökkäys Be3 ja Qd2',
        pgn: 'e4 d6 d4 Nf6 Nc3 g6 Be3 {Valkea valmistelee Qd2:ta ja Bh6:ta.} c6 {Valmistele ...b5-vastahyökkäys.} Qd2 b5 {Iske kuningatarsivustalla.} f3 Nbd7 {Kehitä ja tue ...e5:tä.} g4 Nb6 {Ratsu kohti c4:ää.} h4 h5 {Pysäytä h-sotilas.} g5 b4 {Vastaisku: nyt molempien ratsu on uhattuna!} gxf6 bxc3 {Lyö: uhkaat vuorostasi kuningatarta.} Qxc3 exf6 {Lyö takaisin: nappulat ovat tasan. | Terävä asema. Valkea johtaa kehityksessä, joten tuo kuningas turvaan pian.}',
      },
    ],
  },
  {
    id: 'nimzo-intialainen',
    name: 'Nimzo-intialainen puolustus',
    side: 'b',
    level: 'Edistynyt',
    intro: 'Nimzo-intialainen (1.d4 Nf6 2.c4 e6 3.Nc3 Bb4) on huippushakin arvostetuimpia puolustuksia. Musta kiinnittää ratsun ja taistelee e4-ruudusta nappuloilla eikä sotilailla.',
    ideas: [
      'Bb4 kiinnittää ratsun ja estää e4:n.',
      'Musta luopuu usein lähetistä ja rikkoo valkean sotilaat.',
      'Valkeat ruudut ja e4 ovat mustan tärkeimmät kohteet.',
      'Isku ...c5 tai ...d5 keskustaan.',
    ],
    lines: [
      {
        id: 'e3',
        name: 'Rubinstein 4.e3',
        pgn: 'd4 Nf6 {Ratsu peliin: hallitse e4:ää.} c4 e6 {Avaa tie lähetille.} Nc3 Bb4 {Kiinnitä ratsu, niin e4 jää sinulle.} e3 O-O {Linnoita ensin.} Bd3 d5 {Ota keskustaa.} Nf3 c5 {Iske keskustaan sivulta.} O-O Nc6 {Kehitä ja paina d4:ää.} a3 Bxc3 {Vaihda ja riko valkean sotilaat.} bxc3 dxc4 {Lyö, niin d3-lähetti joutuu liikkeelle.} Bxc4 Qc7 {Kuningatar c-linjalle, ...e5 seuraavaksi. | Avauksen päälinja. Valkealla on lähettipari, sinulla kohteet c-linjalla.}',
      },
      {
        id: 'qc2',
        name: 'Klassinen 4.Qc2',
        pgn: 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 {Valkea välttää kaksoissotilaat.} O-O {Linnoita.} a3 Bxc3+ {Lyö ratsu: vetäytyminen tuhlaisi aikaa.} Qxc3 b6 {Valmistele lähetti b7:ään.} Bg5 Bb7 {Lähetti hallitsee e4:ää.} f3 h6 {Kysy lähetiltä.} Bh4 d5 {Ota osuus keskustasta.} e3 Nbd7 {Tue f6-ratsua.} cxd5 Nxd5 {Taktiikka: molempien kuningatar on nyt uhattuna!} Bxd8 Nxc3 {Lyö kuningatar takaisin.} Bh4 Nd5 {Ratsu turvaan, ja e3 on uhattuna. | Tasainen loppupeli, jossa nappulasi ovat hyvillä paikoilla.}',
      },
    ],
  },
  {
    id: 'hollantilainen',
    name: 'Hollantilainen puolustus',
    side: 'b',
    level: 'Keskitaso',
    intro: 'Hollantilaisessa puolustuksessa (1.d4 f5) musta ottaa e4-ruudun hallintaansa heti ja valmistelee hyökkäystä kuningassivustalla. Epätasapainoinen ja taisteleva avaus.',
    ideas: [
      'f5 hallitsee e4:ää.',
      'Stonewall: sotilaat c6, d5, e6 ja f5 muodostavat muurin.',
      'Leningrad: lähetti g7:ään ja isku ...e5.',
      'Kuninkaan turvallisuudesta on pidettävä huolta.',
    ],
    lines: [
      {
        id: 'stonewall',
        name: 'Stonewall',
        pgn: 'd4 f5 {Hollantilainen: hallitse e4:ää heti.} c4 Nf6 {Kehitä ratsu.} g3 e6 {Avaa tie lähetille.} Bg2 d5 {Sotilasmuuri e4:n ympärille.} Nf3 c6 {Viimeistele muuri.} O-O Bd6 {Lähetti hyvälle lävistäjälle.} b3 Qe7 {Valmistele ...Ne4 ja hyökkäys.} Ne5 O-O {Kuningas turvaan.} Nd2 b6 {Tee tilaa huonolle lähetille.} Bb2 Bb7 {Lähetti pitkälle lävistäjälle.} Rc1 a5 {Ota tilaa kuningatarsivustalta. | Vankka muuri. Jatka ...Na6 ja vie ratsu e4:ään.}',
      },
      {
        id: 'leningrad',
        name: 'Leningrad',
        pgn: 'd4 f5 c4 Nf6 g3 g6 {Lähetti pitkälle lävistäjälle.} Bg2 Bg7 {Lähetti g7:ään.} Nf3 O-O {Linnoita.} O-O d6 {Valmistele ...e5.} Nc3 Qe8 {Kuningatar tukee ...e5-iskua.} d5 a5 {Varmista ratsulle c5-ruutu.} Rb1 Na6 {Ratsu kohti c5:tä.} b3 Nc5 {Ratsu hyvällä paikalla. | Dynaaminen asema. Jatka ...Bd7 ja paina e4-ruutua.}',
      },
    ],
  },
];

export const COURSES: Course[] = [...BASE, ...GAMBIT_COURSES];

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
export const sideOf = (c: Course, l: CourseLine): Side => l.side ?? c.side;
const mover = (i: number): Side => (i % 2 ? 'b' : 'w');

/** Course id → "moves so far + move" → the sentence shown before that move. '' holds all courses. */
let prompts: Map<string, Map<string, string>> | null = null;
function allPrompts() {
  if (prompts) return prompts;
  prompts = new Map([['', new Map()]]);
  for (const c of COURSES) {
    const own = new Map<string, string>();
    prompts.set(c.id, own);
    for (const l of c.lines) {
      const { moves, comments } = parseLine(l.pgn);
      moves.forEach((_, i) => {
        const text = comments[i]?.split('|')[0].trim();
        if (mover(i) !== sideOf(c, l) || !text) return;
        const k = moves.slice(0, i + 1).join(' ');
        if (!own.has(k)) own.set(k, text);
        if (!prompts!.get('')!.has(k)) prompts!.get('')!.set(k, text);
      });
    }
  }
  return prompts;
}

/** The "why" of the trained side's move `i`, written in this line or in another one that starts the same way. */
export function promptFor(c: Course, moves: string[], i: number): string | undefined {
  const k = moves.slice(0, i + 1).join(' ');
  return allPrompts().get(c.id)?.get(k) ?? allPrompts().get('')?.get(k);
}

/** Closing words of a line. */
export function summaryOf(p: ParsedLine): string | undefined {
  const last = p.comments[p.moves.length - 1];
  return last?.split('|').pop()?.trim();
}
