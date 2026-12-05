// Tactic lessons. Examples and exercises are drawn from the (CC0) Lichess puzzle database by theme.

export interface TacticLesson {
  id: string;
  title: string;
  themes: string[]; // puzzle themes used for examples & practice
  level: 'Perusteet' | 'Keskitaso' | 'Edistynyt';
  intro: string;
  points: string[];
  spot: string; // how to spot it in your games
}

export const LESSONS: TacticLesson[] = [
  {
    id: 'suojattomat',
    title: 'Suojattomat nappulat',
    themes: ['hangingPiece'],
    level: 'Perusteet',
    intro: 'Suurin osa amatööripelien ratkaisevista virheistä on yksinkertaisia: nappula jää suojatta ja vastustaja lyö sen. Taktinen näkemys alkaa siitä, että huomaat jokaisen suojattoman nappulan – omasi ja vastustajan.',
    points: [
      'Suojaton nappula on nappula, jota mikään oma nappula ei puolusta.',
      'Nappula voi olla "riippuva" myös suojattuna, jos sitä hyökkää halvempi nappula (esim. sotilas hyökkää ratsuun).',
      'Laske hyökkääjät ja puolustajat: jos hyökkääjiä on enemmän, lyönti yleensä kannattaa.',
      'Muista lyöntiketjuissa nappuloiden arvot: sotilas 1, ratsu ja lähetti 3, torni 5, kuningatar 9.',
    ],
    spot: 'Tee jokaisen vastustajan siirron jälkeen kaksi kysymystä: "Mitä vastustaja uhkaa?" ja "Mitä voin nyt lyödä?"',
  },
  {
    id: 'haarukka',
    title: 'Haarukka',
    themes: ['fork'],
    level: 'Perusteet',
    intro: 'Haarukassa yksi nappula hyökkää kahteen tai useampaan kohteeseen samanaikaisesti. Vastustaja voi pelastaa vain yhden. Ratsu on tunnetuin haarukoija, mutta myös sotilas, kuningatar ja jopa kuningas voivat haarukoida.',
    points: [
      'Paras haarukka hyökkää kuninkaaseen (shakki) ja johonkin toiseen – vastustajan on pakko väistää shakki.',
      'Ratsuhaarukka on vaikea huomata, koska ratsu liikkuu eri tavalla kuin muut nappulat.',
      'Sotilashaarukka kahta upseeria vastaan voittaa lähes aina materiaalia.',
      'Joskus haarukkaa valmistellaan uhrauksella, joka houkuttelee kuninkaan tai kuningattaren oikeaan ruutuun.',
    ],
    spot: 'Etsi ruutuja, joista nappulasi hyökkäisi kahteen kohteeseen. Kuningas ja kuningatar samalla ratsun "etäisyydellä" ovat hälytysmerkki.',
  },
  {
    id: 'kiinnitys',
    title: 'Kiinnitys',
    themes: ['pin'],
    level: 'Perusteet',
    intro: 'Kiinnityksessä pitkän matkan nappula (lähetti, torni tai kuningatar) hyökkää nappulaan, jonka takana samalla linjalla on arvokkaampi nappula. Kiinnitetty nappula ei voi liikkua, tai sen liikkuminen maksaa paljon.',
    points: [
      'Absoluuttinen kiinnitys: takana on kuningas – kiinnitetty nappula ei voi laillisesti liikkua.',
      'Suhteellinen kiinnitys: takana on arvokas nappula, esim. kuningatar.',
      'Hyökkää kiinnitettyyn nappulaan lisää: se ei pääse pakoon!',
      'Kiinnitetty nappula ei oikeasti puolusta muita ruutuja.',
    ],
    spot: 'Katso, onko vastustajan kuningas tai kuningatar samalla linjalla tai diagonaalilla jonkin toisen nappulan kanssa.',
  },
  {
    id: 'vartaus',
    title: 'Vartaus',
    themes: ['skewer'],
    level: 'Keskitaso',
    intro: 'Vartaus on käänteinen kiinnitys: arvokkaampi nappula on edessä ja joutuu väistämään, jolloin sen takana oleva nappula jää lyötäväksi.',
    points: [
      'Tyypillisesti kuningas tai kuningatar on edessä ja torni takana.',
      'Shakki vartauksena on erityisen tehokas: kuninkaan on pakko väistää.',
      'Loppupeleissä tornivartaus kuninkaan läpi voittaa usein vastustajan tornin.',
    ],
    spot: 'Kun vastustajan kuningas ja toinen arvokas nappula ovat samalla linjalla ilman väliin jäävää nappulaa, etsi vartausta.',
  },
  {
    id: 'paljastus',
    title: 'Paljastushyökkäys',
    themes: ['discoveredAttack'],
    level: 'Keskitaso',
    intro: 'Paljastushyökkäyksessä nappula siirtyy pois toisen nappulan linjalta, jolloin takana oleva nappula hyökkää. Liikkuva nappula voi samalla tehdä oman uhkansa – kaksi uhkaa kerralla!',
    points: [
      'Paljastettu shakki on yksi shakin vahvimmista aseista: liikkuva nappula voi mennä melkein minne tahansa.',
      'Liikkuva nappula voi lyödä jotain tai uhata kuningatarta samaan aikaan.',
      'Varo omia nappuloitasi kuninkaan ja vastustajan tornin/lähetin välissä.',
    ],
    spot: 'Etsi asetelmia, joissa oma nappulasi seisoo oman pitkän matkan nappulasi ja vastustajan arvokkaan nappulan välissä.',
  },
  {
    id: 'kaksoisshakki',
    title: 'Kaksoisshakki',
    themes: ['doubleCheck'],
    level: 'Keskitaso',
    intro: 'Kaksoisshakissa kaksi nappulaa antaa shakin samanaikaisesti. Shakkia ei voi torjua lyömällä tai väliin asettamalla – kuninkaan on pakko liikkua.',
    points: [
      'Kaksoisshakki syntyy paljastetusta shakista, jossa myös liikkuva nappula antaa shakin.',
      'Koska kuninkaan on liikuttava, kaksoisshakki johtaa usein mattiin.',
      'Liikkuva nappula voi asettua lyötäväksi – vastustaja ei ehdi lyödä sitä.',
    ],
    spot: 'Kun sinulla on mahdollisuus paljastettuun shakkiin, tarkista voiko liikkuva nappula antaa myös shakin.',
  },
  {
    id: 'mattikuviot',
    title: 'Mattikuviot',
    themes: ['mateIn1', 'mateIn2', 'backRankMate', 'smotheredMate'],
    level: 'Perusteet',
    intro: 'Tunnetut mattikuviot toistuvat peleissä yhä uudelleen. Kun tunnistat kuvion, löydät matin nopeasti – ja huomaat, kun vastustaja uhkaa sellaista.',
    points: [
      'Takarivimatti: torni tai kuningatar antaa matin takarivillä, kun omat sotilaat estävät kuninkaan paon.',
      'Tukahdutusmatti: ratsu antaa matin kuninkaalle, jota sen omat nappulat ympäröivät.',
      'Kuningatar + toinen nappula: kuningatar antaa matin suojattuna kuninkaan vieressä.',
      'Pakottavat siirrot ensin: tutki aina kaikki shakit, lyönnit ja uhkaukset.',
    ],
    spot: 'Tarkista vastustajan kuninkaan pakoruudut. Jos niitä on vähän, etsi shakkeja, jotka vievät viimeisetkin.',
  },
  {
    id: 'takarivi',
    title: 'Takarivin heikkous',
    themes: ['backRankMate'],
    level: 'Perusteet',
    intro: 'Linnoittautunut kuningas omien sotilaidensa takana on turvassa – kunnes vastustajan torni tai kuningatar pääsee takariville. Takarivimatti on yksi yleisimmistä tavoista hävitä peli.',
    points: [
      'Anna kuninkaalle "luftiruutu" siirtämällä h- tai g-sotilasta, kun ehdit.',
      'Pidä torni tai kuningatar takarivin suojana, jos pakoruutua ei ole.',
      'Takarivin heikkous mahdollistaa myös muita taktiikoita: puolustaja ei voi lähteä takariviltä.',
    ],
    spot: 'Onko vastustajan kuninkaalla pakoruutua? Valvooko kukaan takariviä? Jos ei, etsi torni- tai kuningatarshakkia takarivillä.',
  },
  {
    id: 'poisveto',
    title: 'Poisveto (ylikuormitus)',
    themes: ['deflection'],
    level: 'Keskitaso',
    intro: 'Poisvedossa pakotetaan puolustava nappula pois tärkeästä tehtävästään. Kun nappulalla on liian monta tehtävää (ylikuormitus), se ei pysty hoitamaan niitä kaikkia.',
    points: [
      'Etsi nappula, joka puolustaa kahta asiaa – se on ylikuormitettu.',
      'Uhraus tai shakki voi pakottaa puolustajan lyömään ja jättämään toisen tehtävänsä.',
      'Takarivin puolustaja on usein poisvedon kohde.',
    ],
    spot: 'Kysy jokaisesta vastustajan puolustajasta: mitä se suojaa? Jos se suojaa kahta asiaa, hyökkää toiseen.',
  },
  {
    id: 'houkutus',
    title: 'Houkutus',
    themes: ['attraction'],
    level: 'Edistynyt',
    intro: 'Houkutuksessa pakotetaan vastustajan nappula (usein kuningas) ruutuun, jossa se joutuu taktiikan kohteeksi – haarukkaan, kiinnitykseen tai mattiverkkoon.',
    points: [
      'Tyypillisesti uhrataan nappula ruudussa, jonka kuningas joutuu lyömään.',
      'Houkutus yhdistetään usein haarukkaan: kuningas ja kuningatar houkutellaan ratsun etäisyydelle.',
    ],
    spot: 'Jos jokin taktiikka toimisi "kunhan kuningas olisi tuossa ruudussa", mieti voitko pakottaa sen sinne uhrauksella.',
  },
  {
    id: 'puolustajan-poisto',
    title: 'Puolustajan poisto',
    themes: ['capturingDefender'],
    level: 'Keskitaso',
    intro: 'Kun nappula on suojattu vain yhdellä puolustajalla, puolustajan poistaminen (lyömällä tai vaihtamalla) jättää sen lyötäväksi.',
    points: [
      'Vaihda tai lyö puolustaja – usein jopa arvokkaammalla nappulalla.',
      'Laske lyöntisarja loppuun: kuka lyö viimeisenä?',
    ],
    spot: 'Laske hyökkääjät ja puolustajat. Jos puolustajia on vain yksi, mieti voitko poistaa sen.',
  },
  {
    id: 'valisiirto',
    title: 'Välisiirto',
    themes: ['intermezzo'],
    level: 'Edistynyt',
    intro: 'Välisiirto (zwischenzug) on odottamaton siirto, joka tehdään "itsestäänselvän" siirron (kuten takaisinlyönnin) sijaan. Usein se on shakki tai uhka, johon vastustajan on vastattava ensin.',
    points: [
      'Ennen kuin lyöt automaattisesti takaisin, tarkista onko parempaa välisiirtoa.',
      'Välisiirto voi muuttaa lyöntisarjan tuloksen täysin.',
    ],
    spot: 'Kun tilanne näyttää pakotetulta, kysy: onko minulla shakkia tai isompaa uhkaa ensin?',
  },
  {
    id: 'ansa',
    title: 'Ansaan jäänyt nappula',
    themes: ['trappedPiece'],
    level: 'Keskitaso',
    intro: 'Nappula on ansassa, kun sillä ei ole turvallisia ruutuja. Silloin sitä voi hyökätä vastaan ja voittaa sen.',
    points: [
      'Laidalla ja vastustajan leirissä olevat nappulat jäävät helpoimmin ansaan.',
      'Lähetti, joka lyö sotilaan a7:ssä tai h7:ssä, voi jäädä ansaan sotilaiden taakse.',
      'Varo kuningattaren ahneutta: b2- tai b7-sotilaan lyöminen voi viedä kuningattaren ansaan.',
    ],
    spot: 'Laske vastustajan nappulan pakoruudut. Jos kaikki ovat valvottuja, hyökkää siihen.',
  },
  {
    id: 'korotus',
    title: 'Sotilaan korotus',
    themes: ['promotion', 'advancedPawn'],
    level: 'Keskitaso',
    intro: 'Pitkälle edennyt vapaasotilas on valtava voimavara. Korotus kuningattareksi ratkaisee pelin, ja jo korotusuhka sitoo vastustajan nappuloita.',
    points: [
      'Vapaasotilas pitää työntää – "vapaasotilaat on tehty liikkumaan".',
      'Uhraa materiaalia poistaaksesi korotusruudun valvojan.',
      'Alikorotus (ratsuksi) voi olla oikea valinta, jos se antaa shakin tai välttää pattitilanteen.',
    ],
    spot: 'Kun sotilaasi on 6. tai 7. rivillä, laske voitko pakottaa korotuksen uhrauksella.',
  },
  {
    id: 'siirtopakko',
    title: 'Siirtopakko ja hiljaiset siirrot',
    themes: ['zugzwang', 'quietMove'],
    level: 'Edistynyt',
    intro: 'Kaikki voittavat siirrot eivät ole shakkeja tai lyöntejä. Hiljainen siirto voi valmistella ratkaisevan uhan, ja siirtopakossa vastustaja häviää, koska joutuu siirtämään.',
    points: [
      'Siirtopakko on tavallisin loppupeleissä: jokainen siirto heikentää asemaa.',
      'Hiljainen siirto voi olla esim. kuninkaan siirto tai nappulan parempaan ruutuun vienti, joka luo torjumattoman uhan.',
    ],
    spot: 'Jos pakottavat siirrot eivät toimi, kysy: mitä vastustaja haluaisi tehdä, ja voinko estää sen?',
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
