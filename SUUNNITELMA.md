# Ratsu – kehityssuunnitelma (2026-12-10)

Tavoite: Ratsu on **paras paikka oppia shakkia itselle**, ei vain ilmainen Chess.com-korvike.
Chess.com ja Lichess ovat laajoja, mutta niiden harjoitukset eivät tunne sinua: tehtävät, kurssit ja
pelit ovat irrallaan toisistaan. Ratsun etu on, että **kaikki harjoittelu syntyy omista peleistäsi ja
palaa niihin**. Lisäksi se on ilmainen, mainokseton, suomenkielinen ja toimii ilman nettiä.

## Periaatteet (pätevät kaikkeen alla olevaan)

1. **Oppimissilmukka:** pelaa → analyysi löytää heikkoudet → Ratsu tekee niistä harjoituksia → harjoitukset kerrataan oikeaan aikaan → seuraavassa pelissä näkyy, auttoiko se.
2. **Kertaus muistikäyrän mukaan (SRS):** mikä on opittu, palaa juuri ennen kuin se unohtuu. Tämä on tärkein yksittäinen asia, joka Ratsusta puuttuu.
3. **Tee, älä lue:** jokaisesta aiheesta saa harjoituksen laudalla, ei pelkkää tekstiä.
4. **Hauskaa:** lyhyitä kierroksia, selvä edistyminen, palkinnot ja vaihtelu.
5. Säilyvät säännöt: nappi tekee täsmälleen sen, mitä siinä lukee, eikä paikka katoa koskaan. Tekstit ovat lyhyitä. AI-kutsut lähtevät vain napin painalluksesta. Data pysyy selaimessa. Aivopelejä ei tehdä. Ulkoasu noudattaa style.md:tä.

Prioriteetit: **P1** = suurin hyöty sinulle, tehdään ensin · **P2** = selvä parannus · **P3** = mukava lisä.

---

## Vaihe 0 – Pohja kuntoon (ennen uusia ominaisuuksia)

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 0.1 P1 | **Synkronointi Macin ja iPhonen välillä.** Data on nyt vain yhdessä selaimessa. **Kirjaudu Googlella** (sama tili kuin Chromessa): data tallentuu Google Driven piilotettuun sovelluskansioon (appDataFolder), jonka vain Ratsu näkee. AI-avaimet eivät siirry. Vaatii kerran ilmaisen Google Cloud -asiakastunnuksen. Varalla tiedostovienti/tuonti (on jo). | Harjoittelu jakautuu laitteille, ja kertaus (vaihe 1) toimii vain, jos historia on sama kaikkialla. | Puhelimella ratkaistu tehtävä näkyy Macilla painamalla "Synkronoi" (tai automaattisesti käynnistyksessä). Ristiriidat yhdistetään aikaleimojen mukaan. |
| 0.2 P1 | **Testit tärkeimmälle logiikalle** (vitest): analysis.ts-luokittelu, explain.ts-kielioppi, kurssien siirtojen laillisuus, tehtävien laillisuus, SRS-laskenta. | Monta uutta ominaisuutta tulossa, eikä mikään vanha saa hajota ("älä pilaa äppiä"). | `npm test` on vihreä ja ajetaan ennen jokaista julkaisua. |
| 0.3 P1 | **Kurssidatan validointiskripti:** jokainen 82 kurssin siirto on laillinen ja jokaisella rivillä on selitys. Moottori tarkistaa, ettei kurssissa opeteta selvää virhettä (> 80 cp). | Väärin opetettu avaus on pahempi kuin ei mitään. | Skripti ajetaan buildissa, ja virheet korjataan. |
| 0.4 P2 | **Nopeus:** puzzles.json (735 kt) ja openings.json (464 kt) ladataan paloina tai pakattuna, ja moottori + data esiladataan service workeriin. | iPhonella ensimmäinen avaus on hidas, ja verkotonta käyttöä pitää voida luottaa. | Toimii lentokonetilassa. Etusivu on interaktiivinen alle 1,5 s:ssa puhelimella. |
| 0.5 P2 | **Tumma tila** (jäi aiemmin tekemättä) style.md:n väreillä. | Iltapelaaminen. | Asetus + järjestelmän oletus. Lauta ja nuolet ovat luettavia. |
| 0.6 P3 | Virheloki (paikallinen): kaatumiset tallentuvat, ja Asetuksissa on "Kopioi virheraportti". | Bugien korjaus helpottuu, kun voit liittää raportin. | |

---

## Vaihe 1 – Oppimisen ydin: Kertaus ja virhepankki (P1, suurin hyöty)

### 1.1 Yhteinen kertausjono "Kertaus"
- Uusi `src/lib/srs.ts`: FSRS- tai SM-2-tyyppinen ajoitus. Jokaisella kortilla on `due`, `stability`, `lapses` ja `type`.
- **Korttityypit:** avausrivin siirto, oma virhe pelistä, väärin mennyt tehtävä, loppupelitekniikka, mattikuvio, gambiitin ydinidea.
- Etusivulle kortti: **"Kertaa nyt · 14 korttia · n. 6 min"**. Yksi nappi aloittaa ja käy läpi kaikki tyypit sekaisin (interleaving auttaa oppimaan).
- Arvio syntyy automaattisesti (oikein ekalla / vihjeellä / väärin + aika). Ei "kuinka hyvin muistit" -nappeja, koska ne hidastavat.
- Päivän katto (esim. 30 korttia), ettei jono kasva liian isoksi lomien jälkeen.
- **Valmis kun:** kurssin rivi, jonka opit tänään, tulee kertaukseen huomenna, 3 päivän päästä, viikon päästä jne. Väärä vastaus tuo sen pian takaisin.

### 1.2 Virhepankki omista peleistä
- Jokaisesta analysoidusta pelistä menevät **möhläykset, virheet ja ohitetut voitot** automaattisesti pankkiin korteiksi ("Löydä parempi siirto"). Mukaan tulevat myös **vastustajan virheet, joita et rankaissut**.
- Tämä on se, missä Ratsu voittaa Chess.comin: tehtävät ovat sinun omia tilanteitasi.
- Kortissa on linkki takaisin peliin ("Avaa pelissä" → samaan siirtoon, paluu jonoon).
- Suodatin: avaus / keskipeli / loppupeli, virhetyyppi (ks. 3.4).
- **Valmis kun:** analyysin jälkeen Review näyttää "+4 korttia virhepankkiin", ja ne näkyvät kertauksessa.

### 1.3 Viikkoraportti "Mitä opit"
- Joka maanantai etusivulla: kerratut kortit, opitut avausrivit, tehtäväluokitus ±, montako vanhaa virhetyyppiä toistui peleissä vs. edellinen viikko.
- **Tärkein mittari:** toistuuko sama virhetyyppi harjoittelun jälkeen harvemmin? Esimerkiksi "Jätit nappulan suojatta 9 → 4 kertaa".

### 1.4 Automaattinen harjoitussuunnitelma (parannus nykyiseen tavoitevalmentajaan)
- Goal.tsx + daily.ts käyttävät dataa vaiheista 1.2 ja 3.4. Päivän suunnitelma on kolme lohkoa: **kertaus (pakollinen) → heikoin aihe → yksi hauska asia**.
- Suunnitelman pituus valitaan: 10 / 20 / 45 min.
- **Valmis kun:** suunnitelma muuttuu peleissä näkyvien heikkouksien mukaan, eikä se ole sama joka päivä.

---

## Vaihe 2 – Avaukset ja gambiitit

### 2.1 Gambiittiosasto (P1, oma osio Harjoittele-sivulle)
Uusi data-tiedosto `src/data/gambits.ts`. Jokaisessa gambiitissa on:
1. **Idea yhdellä lauseella** (miksi sotilas uhrataan: kehitysetu, avoin linja, kuninkaan hyökkäys).
2. **Pääjatko + 3–6 tyypillistä vastausta**, myös ne, joita oikeat pelaajat oikeasti pelaavat (openings.json:n frekvenssit).
3. **Ansat**, joihin vastustaja usein kävelee. Nämä tekevät gambiiteista hauskoja.
4. **Kompensaatiomittari** laudan vieressä: kehitysero, kuninkaan turvallisuus, materiaali. Siitä näkee, miksi sotilasvajaus on ok.
5. **Molemmat puolet:** "Pelaa gambiittia" ja **"Kumoa gambiitti"** (miten sitä vastaan puolustetaan). Jälkimmäinen on hyödyllinen, koska vastustajat pelaavat gambiitteja sinua vastaan.

Gambiittilista (aloittelijasta vahvempaan):
- Valkealla: Evansin gambiitti, Tanskalainen gambiitti, Skotlantilainen gambiitti, Smith-Morra (vs. sisilialainen), Kuninkaan gambiitti (laajennus nykyiseen), Wieniläinen gambiitti (laajennus), Göring-gambiitti, **Alien-gambiitti** (vs. Caro-Kann: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7; moottorin mukaan epäkorrekti, mutta blitzissä vaarallinen, joten opetetaan myös kumoaminen mustalla), Blackmar–Diemer (P3), Jobava/Lontoo-hyökkäysideat (P3).
- Mustalla: Marshallin hyökkäys (espanjalainen), Benkon gambiitti, Budapestin gambiitti, Albinin vastagambiitti (laajennus ansasta kokonaiseksi kurssiksi), Schliemann/Jaenisch, Fromin gambiitti (vs. Birdin avaus), Stafford-gambiitti (ansat + miten se kumotaan), Englundin gambiitti (ansana ja kumottavana).
- **Gambiittisparri:** botti, joka hyväksyy gambiitin ja puolustaa ihmismäisesti (valitsee pääjatkosta yleisimmän siirron frekvenssien mukaan, sen jälkeen moottori sopivalla tasolla).
- **Gambiittitilastot omista peleistä:** "Pelasit Evansia 12 kertaa: 8–3–1, keskimäärin +1,2 siirron 15 jälkeen."
- **Valmis kun:** vähintään 12 gambiittia molemmilta puolilta, ja jokainen on kertauksessa (1.1).

### 2.2 Oma repertuaari oikeaksi työkaluksi (P1)
- Nykyinen Repertoire.tsx laajennetaan **repertuaarin rakentajaksi**: valitse siirrot puusta (Tree.tsx), ja Ratsu ehdottaa vastauksia vastustajan yleisimpiin siirtoihin (frekvenssit + moottori).
- **"Missä poistuit repertuaaristasi"** jokaisessa analysoidussa pelissä: Review näyttää siirron, jossa poikkesit opitusta, ja tekee siitä kertauskortin.
- **Aukot:** "Vastustajat pelaavat 3...Bc5 sinua vastaan 18 % ajasta, eikä sinulla ole siihen valmista vastausta."
- Repertuaarin harjoittelu käyttää SRS:ää ja **ihmismäistä vastustajaa** (yleiset siirrot useammin, ei aina pääjatkoa).
- PGN-tuonti/vienti (Lichess-studioista, ChessBase).

### 2.3 Avauskurssien parannukset (P2)
- **Mallipelit:** jokaiseen kurssiin 2–3 lyhyttä mestaripeliä, jotka näyttävät, mihin avaus johtaa keskipelissä (suunnitelmat, ei pelkät siirrot). Pelin aikana pysähdytään: "Mikä on valkean suunnitelma tässä?"
- **"Pelaa kurssin lopusta":** jokaisen rivin lopussa nappi, joka aloittaa pelin botin kanssa samasta asemasta (Play-sivu tukee jo FEN-parametria).
- **Selitys jokaiselle siirrolle, myös vääräksi arvatulle:** "Bc4 on hyvä, mutta tässä kurssissa opetellaan Bb5. Molemmat käyvät." Tällöin vaihtoehtoinen hyvä siirto ei ole "väärin" (nykyään turhauttaa).
- Kurssin edistyminen näkyy ympyränä (opittu / kertauksessa / uusi).
- Avausvisa (Quiz.tsx) saa vaikeustasot ja aikapaineen.

---

## Vaihe 3 – Taktiikka ja laskeminen

### 3.1 Tehtävät omista peleistä tehtäväkirjaksi (P1)
Vaiheen 1.2 virhepankki toimii myös erillisenä tehtävätilana "Omat tehtävät", jossa on luokitus.

### 3.2 Teemakohtainen tehtäväluokitus (P1)
- puzzles.ts:ssä on yksi rating. Lisätään **rating jokaiselle teemalle** (haarukka, kiinnitys, takarivi ...).
- SkillCard näyttää tutkakaavion, ja "Harjoittele heikointa" valitsee automaattisesti.
- Adaptiivinen vaikeus: tavoite on n. 70–80 % onnistumista (paras oppimisalue).

### 3.3 Laskentaharjoitukset (P1, tätä Chess.com ei kunnolla tarjoa)
- **Sokkotehtävät:** asema näytetään 5 s, sitten nappulat piilotetaan ja ratkaisu syötetään muistista. Vaikeustaso = kuinka monta siirtoa syvälle.
- **"Laske loppuun":** ratkaisun syöttämisen jälkeen pitää vielä vastata "mitä materiaalia on lopussa" tai "kumpi voittaa".
- **Ehdokassiirrot:** merkitse kaikki pakottavat siirrot (shakit, lyönnit, uhkaukset) ennen ratkaisua. Opettaa systemaattisen ajattelun.
- **Puolustustehtävät:** vastustaja uhkaa, ja sinun pitää löytää ainoa puolustus. Nyt lähes kaikki tehtävät ovat hyökkäystehtäviä.
- **"Ei taktiikkaa" -tehtävät:** joka 5. tehtävässä ei ole voittoa, ja oikea vastaus on rauhallinen siirto. Estää hätiköinnin, joka on tyypillinen syy möhläyksiin.

### 3.4 Virhetyyppien luokittelu (P1, syöttää kaikkea muuta)
- explain.ts/analysis.ts: jokainen virhe merkitään tyypillä: *jätti nappulan suojatta, ohitti vastustajan uhan, ohitti oman taktiikan, huono vaihto, kuninkaan turvallisuus, loppupelitekniikka, aikapula (TimeUse-datasta), avausvirhe (poistui teoriasta)*.
- Oivallukset-sivulle: "Kolme suurinta pistevuotoasi" ja suora nappi harjoitukseen jokaisesta.

### 3.5 Woodpecker-sykli (P2)
- Kiinteä 100 tehtävän sarja omalla tasolla, joka ratkaistaan yhä uudelleen nopeammin (1. kierros 2 vk, 2. kierros 1 vk ...). Tunnettu tapa saada kuviot selkärankaan.
- Kierrosten ajat näkyvät käyränä.

### 3.6 Nykyisten taktiikkatilojen parannukset (P2)
- Rush/sprint: valittavissa 3 / 5 min ja "3 virhettä ja peli päättyy". Haamu, eli oma paras kierros näkyy rinnalla.
- Väärän siirron jälkeen näytetään **miksi se ei toimi** (vastustajan paras vastaus animoituna) ennen oikeaa ratkaisua.
- Taktiikkatunnit (15 kpl tacticLessons.ts): jokaiseen 3 helppoa → 3 keskivaikeaa → 3 vaikeaa, ja suorittaminen avaa teemakortin kertaukseen.
- Uudet teemat: röntgen, tuhoutuva puolustus (deflection vs. decoy erikseen), sotilasmyrsky, ikuinen shakki / pattiansat (puolustajan pelastus), kuningatar ansassa.

---

## Vaihe 4 – Loppupelit ja strategia

### 4.1 Loppupelikurssi kokonaiseksi (P1, nyt vain 9 asemaa)
Järjestys de la Villan / Dvoretskyn "pakolliset loppupelit" -tyyliin:
1. Perusmatit: K+Q, K+R, K+2B, (P3: K+B+N).
2. Sotilasloppupelit: oppositio, avainruudut, neliösääntö, kolmiointi, kaukainen vapaasotilas, läpimurto.
3. Tornit: Lucena, Philidor, Vančura, torni vapaasotilaan takana, aktiivinen torni.
4. Kevyet upseerit: väärän värinen lähetti + reunasotilas, ratsu vs. sotilas.
5. Kuningatar vs. sotilas 7. rivillä.
- Jokaisessa: 1 selitysasema → pelaa botin kanssa voitto/tasapeli loppuun → kertauskortti.
- **Tablebase-tarkistus:** ≤7 nappulan asemat Lichessin tablebase-rajapinnasta, kun verkko on käytössä (tarkka "voitto 23 siirrossa"). Ilman verkkoa käytetään moottoria.
- **"Muunna voitto":** omista peleistä haetaan voitetut loppupelit, jotka jäivät tasapeliksi tai hävittiin, ja ne pelataan uudelleen botin kanssa.

### 4.2 Strategia ja keskipeli (P2, Chess.comin heikoin alue)
- **Sotilasrakennekurssi:** eristetty kuningattaren sotilas, Carlsbad, Maróczy, roikkuvat sotilaat, kaksoissotilaat, sisilialaisen rakenteet. Jokaisessa: tyypilliset suunnitelmat + 3 mallipeliä + "Kumpi on parempi ja miksi?" -visa.
- **"Mikä on suunnitelma?"** -harjoitus: asema ja 3–4 vaihtoehtoista suunnitelmaa (esim. "vähemmistöhyökkäys", "kuningassivun hyökkäys"). Moottori + kurssidata tarkistaa vastauksen.
- **Nappulan parannus:** "Mikä on huonoin nappulasi? Paranna se." Moottori arvioi.
- **Vaihto vai ei:** asema, jossa kysytään vain, kannattaako vaihtaa (yleinen virhe keskitasolla).
- Arvaa siirto (Guess.tsx) saa valmiit mestaripelikokoelmat teemoittain (hyökkäys, profylaksi, loppupeli).

---

## Vaihe 5 – Pelaaminen ja hauskuus

### 5.1 Parempia botteja (P1)
- **Ihmismäiset botit:** Stockfish MultiPV 5–8 ja siirron valinta Elo-tason mukaan painotetulla satunnaisuudella. Botti tekee **ihmisen tyypillisiä virheitä** (jättää nappulan suojatta, unohtaa takarivin), ei satunnaisia outoja siirtoja kuten UCI_LimitStrength. Avauksessa botti käyttää openings.json:n frekvenssejä.
- **Persoonat:** *Gambiitti-Gabriel* (pelaa aina gambiitteja), *Muuri* (puolustava, vaihtaa), *Hyökkääjä* (uhraa kuninkaan edestä), *Loppupeliammattilainen* (vaihtaa kaikki pois). Persoona = avausvalinnat + painotus arvioon.
- **Oma klooni:** botti, joka pelaa sinun avauksiasi ja tekee sinun tyyppivirheitäsi (virhepankin tilastoista). Hauska ja opettavainen.

### 5.2 Harjoituspeli-tila (P1)
- Valinnat: **varoitus möhläyksestä** ("Oletko varma? Tämä jättää ratsun suojatta" ennen siirtoa), peruutus, vihje (näyttää vain, mikä nappula kannattaa siirtää), uhkanuoli.
- Pelin jälkeen automaattinen analyysi (vain kun painat) ja virheet virhepankkiin.
- Kello ja aikakontrollit (3+2, 10+0, 15+10). Kello pois päältä oletuksena harjoituksessa.

### 5.3 Kampanja "Tie mestariksi" (P2, tekee kaikesta hauskempaa)
- Kartta, jossa on 10 aluetta (esim. Sotilaskylä → Linnoitus → Torniranta → ...). Jokaisessa: oppitunti → 5 tehtävää → **pomopeli** (persoonabotti) → avaa seuraavan.
- Pomot vahvistuvat 600 → 2200. Voittaminen vaatii juuri sen alueen taidon (esim. Torniranta = voita torniloppupeli).
- Ei kopioi mitään olemassa olevaa peliä: omat nimet ja oma tyyli style.md:stä.

### 5.4 Motivaatio (P2)
- **Päiväputki** (lasketaan kertauksesta, ei kirjautumisesta), ja Achievements.tsx laajennetaan (esim. "Voitit gambiitilla 10 kertaa", "Lucena muistista").
- **Viikkohaaste:** yksi teema viikossa (esim. "Gambiittiviikko: pelaa 5 peliä gambiitilla").
- **Henkilökohtaiset ennätykset** näkyvästi: pisin voittoputki botteja vastaan, paras rush, nopein matti.
- **Ennen/jälkeen-kortti:** "Kuukausi sitten jätit nappulan suojatta joka 2. pelissä, nyt joka 6." Jaettava kuva (share.ts on jo olemassa).

---

## Vaihe 6 – Nykyisten ominaisuuksien parannukset

### Pelin arvio (Review.tsx, analysis.ts)
- **Tarkkuus on liian korkea** (98,7 vs. Chessigma 94,1). Kalibroidaan: tarkkuuskaava win%-pohjaiseksi (Lichess-tyyli) ja verrataan seed-peleihin, jotta "tarkkuus" ja "Pelasi kuin" ovat uskottavia.
- **Avainhetket:** 3 ratkaisevaa hetkeä pelin alussa ennen siirtolistaa ("Tässä peli kääntyi").
- **Uhkanäkymä:** jokaisen virheen kohdalla näytetään nuolella, mitä vastustaja uhkasi ja minkä ohitit.
- **"Mitä ajattelit?" -muistiinpano** siirtoon. Tallentuu kertauskorttiin ja auttaa näkemään ajatusvirheen kaavan.
- Analyysin syvyys valittavissa (nopea / tarkka). Tarkka käyttää enemmän aikaa vain kriittisiin siirtoihin.

### Etusivu (Home.tsx)
- Järjestys: **Kertaa nyt** → päivän suunnitelma → uudet analysoimattomat pelit → yksi satunnainen hauska haaste. Muut siirtyvät Harjoittele-sivulle, jotta etusivu pysyy yhden ikkunan kokoisena (työpöydän sääntö).

### Valmentaja (Coach.tsx, Lesson.tsx)
- AI-valmentaja saa kontekstiksi virhetyyppitilastot (3.4) ja repertuaarin, jolloin vastaukset ovat henkilökohtaisia. Edelleen vain napista.
- Gemini-ongelma: varmistetaan "Testaa yhteys" -tuloksella ja korjataan oikea syy.
- Moottoripohjaiset oppitunnit (Lesson.tsx) generoidaan virhepankista: "Tällä viikolla 3 kertaa sama kuvio, katsotaan se."

### Harjoittele-sivu (Practice.tsx)
- Ominaisuuksia on jo yli 20. Ryhmitellään 5 osioon: **Kertaus · Avaukset & gambiitit · Taktiikka & laskenta · Loppupelit & strategia · Pelaa & haasteet**. Jokaisessa näkyy oma edistyminen ja yksi suositus.
- Haku (Ctrl+K): mikä tahansa kurssi, gambiitti tai harjoitus nimellä.

### Lauta (Board.tsx)
- Premove ja siirtojen klikkaus kahdella napautuksella mobiilissa, nuolten ja ympyröiden piirto oikealla napilla (kuten muualla), laudan ja nappuloiden teemat.
- Väriä kunnioittava saavutettavuus: siirron laatu näkyy myös symbolina, ei vain värinä.

### Tuonti (import.ts, newGames.ts)
- Taustatuonti Chess.comista ja Lichessistä, kun äppi avataan (analyysi edelleen vain napista).
- OTB-pelien syöttö nopeasti (siirrot laudalla tai PGN-teksti).

---

## Vaihe 7 – AI, joka ei keksi omiaan (P1)

**Ongelma:** ilmaiset mallit (Groq, Gemini) eivät osaa laskea shakkia. Ne keksivät siirtoja, uhkia ja nappuloita, joita laudalla ei ole.
**Ratkaisu:** AI ei koskaan päätä mitään shakista. **Moottori ja koodi laskevat kaikki faktat, ja AI vain kertoo ne ihmisen kielellä.** Lisäksi koodi tarkistaa jokaisen vastauksen ennen kuin näytät sen.

### 7.1 Faktapaketti jokaiseen kysymykseen
- Ennen AI-kutsua koodi rakentaa asemasta valmiin faktalistan: arvio, 3 parasta siirtoa jatkoineen, kunkin siirron selitys explain.ts:stä (uhka, haarukka, suojaton nappula ...), materiaali, kuninkaan turvallisuus, sotilasrakenne, avauksen nimi, pelaajan virhetyypit (3.4).
- Kehote: "Käytä VAIN näitä faktoja. Älä mainitse siirtoja, joita listassa ei ole. Jos et tiedä, sano ettet tiedä."
- AI saa nappuloiden sijainnit sanallisesti ("valkea kuningas g1, ratsu f3 ..."), koska FEN-merkkijonoa mallit lukevat väärin.

### 7.2 Vastauksen tarkistus (vartija)
- Koodi poimii vastauksesta jokaisen siirron ja ruudun (moveLinks.ts tekee jo osan tästä) ja tarkistaa, että siirto on laillinen siinä asemassa, kuuluu faktapakettiin ja että mainittu nappula todella on mainitussa ruudussa.
- Jos jokin ei täsmää, AI:lta pyydetään kerran korjaus virheen kanssa. Jos sekään ei mene läpi, virheellinen lause poistetaan ja näytetään moottorin oma selitys.
- Näkyvä merkki: ✓ = tarkistettu moottorilla. Käyttäjä tietää, mihin voi luottaa.

### 7.3 Kysy moottorilta -tila
- Kysymykset tyyliin "Miksi ei Nf3?" tai "Mitä jos lyön d5:ssä?": koodi tunnistaa siirron, moottori laskee sen ja vastustajan parhaan vastauksen, ja AI selittää vain tuloksen. Vastauksesta pääsee laudalle katsomaan jatkon.
- Suurin osa kysymyksistä ei tarvitse AI:ta ollenkaan, koska vastaus tulee moottorin + explain.ts:n mallilauseista. AI:ta käytetään vain sujuvampaan kieleen ja yleisiin kysymyksiin.

### 7.4 AI vain siihen, missä se on hyvä
- **Hyvä:** pelin yhteenveto valmiista faktoista, viikkoraportin teksti, harjoitussuunnitelman perustelut, yleiset käsitteet ("mikä on oppositio?"), motivointi, avauksen historia ja idea.
- **Ei koskaan:** siirtojen laskeminen, arviot, "paras siirto", taktiikan keksiminen. Nämä tulevat aina moottorilta.

### 7.5 Pienemmät parannukset
- Mallit valitaan sen mukaan, mitkä läpäisevät testisarjan (7.6), ei arvaamalla. Oletusmalli on se, jolla on vähiten virheitä.
- Vastaukset välimuistiin: sama kysymys samasta asemasta ei kuluta ilmaista kiintiötä.
- Lyhyet vastaukset (enintään 4 lausetta) ja "Kerro lisää" -nappi.
- Gemini-ongelman oikea syy selvitetään "Testaa yhteys" -tuloksella.

### 7.6 Testisarja AI:lle
- 30 asemaa omista peleistä. Ajetaan jokaisella mallilla ja lasketaan, montako keksittyä siirtoa tai väärää faktaa vartija löytää.
- **Valmis kun:** näytetyissä vastauksissa on 0 laitonta tai keksittyä siirtoa, koska vartija pysäyttää ne, ja alle 10 % vastauksista tarvitsee korjauskierroksen.

## Toteutusjärjestys (ehdotus)

| Kierros | Sisältö | Arvio |
|---|---|---|
| 1 | 0.1 Synkronointi, 0.2 testit, 0.3 kurssivalidointi | 1–2 sessiota |
| 2 | 1.1 SRS-kertaus + 1.2 virhepankki + etusivun "Kertaa nyt" | 2 sessiota |
| 3 | 3.4 virhetyypit + 1.4 automaattinen suunnitelma + 1.3 viikkoraportti | 1–2 sessiota |
| 4 | Vaihe 7: AI-faktapaketti, vartija, Kysy moottorilta, AI-testisarja | 2 sessiota |
| 5 | 2.1 gambiittiosasto (12+ gambiittia) + gambiittisparri | 2 sessiota |
| 6 | 2.2 repertuaarin rakentaja + "missä poistuit" | 1–2 sessiota |
| 7 | 3.2 teemaratingit + 3.3 laskentaharjoitukset | 2 sessiota |
| 8 | 5.1 ihmismäiset botit ja persoonat + 5.2 harjoituspeli | 2 sessiota |
| 9 | 4.1 loppupelikurssi + tablebase | 1–2 sessiota |
| 10 | Vaihe 6 (tarkkuus, avainhetket, Harjoittele-ryhmittely, etusivu) | 1–2 sessiota |
| 11 | 4.2 strategia, 3.5 woodpecker, 5.3 kampanja, 5.4 motivaatio | 3 sessiota |
| 12 | 0.4 nopeus, 0.5 tumma tila, loput P3:t | 1–2 sessiota |

Jokaisen kierroksen lopussa: `npx tsc --noEmit`, `npm test`, kuvakaappaukset 1675×1040 + 375×812, julkaisu (ratsu-dev-ohje).

## Miksi tämä on parempi kuin Chess.com

| | Chess.com / Lichess | Ratsu tämän jälkeen |
|---|---|---|
| Analyysi | Rajattu ilman tilausta / hyvä | Rajaton, suomenkieliset selitykset ilman AI:ta |
| Tehtävät | Yleisiä | Omista virheistä + teemaratingit + laskenta |
| Kertaus | Ei (Lichess: vain avauksissa studioissa) | Yksi jono kaikelle muistikäyrän mukaan |
| Gambiitit | Hajallaan videoissa | Oma osasto, molemmat puolet, sparri, omat tilastot |
| Repertuaari | Maksullisia kursseja | Rakennetaan omista peleistä, näyttää aukot |
| Edistyminen | Rating | Näkyy, mitkä virheet vähenivät |
| Botit | Persoonat, mutta ei ihmismäisiä virheitä | Ihmismäiset + oma klooni |
| Hinta / mainokset / data | Tilaus, mainoksia, pilvi | Ilmainen, ei mainoksia, data omalla laitteella |
