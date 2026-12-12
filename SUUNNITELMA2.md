# Ratsu – suunnitelma 2: viimeistely (2026-12-12)

Tavoite: Ratsu tuntuu **Applen tuotteelta**: näyttää yksinkertaiselta, osaa paljon, kaikki on oikealla
paikallaan, eikä se kuluta akkua. Aloittelija osaa avata sen ja tietää heti, mitä tehdä seuraavaksi.
Ensimmäinen suunnitelma (SUUNNITELMA.md) toi ominaisuudet. Tämä suunnitelma tekee niistä
**nopeita, selkeitä ja viimeisteltyjä**, ja lisää vain sen, mitä shakin oppimisen aloittaja vielä tarvitsee.

## Periaatteet (pätevät kaikkeen alla olevaan)

1. **Yksi asia kerrallaan:** jokaisella sivulla on yksi pääasia ja yksi päänappi. Muut asiat ovat sen alla tai pois näkyvistä.
2. **Yksi paikka jokaiselle asialle:** sama toiminto ei näy kolmessa kohdassa samalla sivulla (nyt Kertaus näkyy etusivulla kolmesti).
3. **Hiljainen kone:** moottori laskee vain, kun sen tulosta katsotaan. Piilossa oleva välilehti ei tee mitään. Puhelimella lasketaan vähemmän kuin koneella.
4. **Liike kertoo, mitä tapahtui:** animaatio vain, kun se selittää muutoksen (nappula liikkuu, kortti aukeaa). Ei koristeita. Kunnioittaa "vähennä liikettä" -asetusta.
5. **Sormelle sopiva:** jokainen painettava kohde on vähintään 44 × 44 px puhelimella. Mikään ei jää navigaation alle.
6. **Mitattu, ei arvattu:** jokaisella nopeus- ja akkukohdalla on numero ennen ja jälkeen (latauskoko, CPU-sekunnit, aika).
7. Säilyvät säännöt: nappi tekee täsmälleen sen, mitä siinä lukee. Tekstit ovat lyhyitä. AI-kutsut lähtevät vain napin painalluksesta. Data pysyy selaimessa, AI-avaimet eivät siirry. Ei aivopelejä. Ulkoasu noudattaa style.md:tä (ei varjoja, liukuvärejä, emojeja eikä sinisiä linkkejä, yksi tumma kortti per näkymä, korostusväri vain "nyt"-asialle). Työpöytä mahtuu 1675 × 1040:aan.

Prioriteetit: **P1** = suurin hyöty, tehdään ensin · **P2** = selvä parannus · **P3** = mukava lisä.

---

## Vaihe 1 – Akku ja nopeus

Nykytila (mitattu 2026-12-12):
- Live-arvio laskee jokaisen katsotun aseman syvyyteen 22, 3 linjaa, enintään 20 s (`live.ts` `LIVE_MS`, `useLiveEval`). Puhelimessa tämä on monta sekuntia täyttä CPU:ta joka siirrolla.
- `liveEngine()` ei vapaudu koskaan (kymmeniä Mt muistia), ja hash on 32 Mt.
- Missään ei kuunnella `visibilitychange`-tapahtumaa: moottori ja ajastimet jatkavat, kun sovellus on taustalla.
- Erä-analyysi käyttää enintään 6 workeria yhtä aikaa.
- Ajastimet päivittävät koko sivun: Tactics 250 ms ja 200 ms (`Tactics.tsx` rivit ~308 ja ~582), Play (~421), Vision ja Coords 1 s välein.
- `will-change: transform` on jokaisella laudan nappulalla (styles.css ~750). Pyörivät latausanimaatiot pyörivät loputtomiin.
- `ai.ts` tuo `@anthropic-ai/sdk`:n suoraan, joten 425 kt:n palanen latautuu Review-, Coach-, Goal-, Settings- ja CoachChat-sivuilla, vaikka AI:ta ei käytettäisi. index.js on 517 kt.
- Äänet ovat WAV-tiedostoja (end 70 kt, promote 49 kt, success 37 kt). stage.webp on 137 kt.

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 1.1 P1 | **Tauko taustalla.** Uusi `src/lib/visible.ts` (`useVisible()` + `onHidden`). Kun välilehti piiloutuu: live-moottori saa `stop`, erä-analyysi pysähtyy siistiin kohtaan ja jatkaa, kun palataan, ja kaikki ajastimet pysähtyvät. Peli- ja tehtäväkellot eivät kulu taustalla (paitsi bottipelissä aikaa ei lasketa ollenkaan taustalla). | Suurin yksittäinen akkusyöppö: puhelin taskussa ja moottori laskee. | Testi: piilota välilehti kesken analyysin, CPU laskee nollaan 1 s:ssa. Palatessa analyysi jatkuu samasta pelistä. |
| 1.2 P1 | **Tehotila.** Asetuksissa "Moottorin teho: Säästö / Normaali / Täysi". Oletus: puhelimella (kosketus + alle 8 ydintä) Säästö, muuten Normaali. Säästö: live syvyys 16, 1 linja, enintään 4 s, 1 workeri erä-analyysissä, hash 16 Mt. Normaali: syvyys 20, 3 linjaa, 10 s, puolet ytimistä. Täysi: nykyinen. | Aloittelija ei tarvitse syvyyttä 22. Ero on silmälle näkymätön, akulle iso. | Säästötilassa yhden aseman live-arvio kestää puhelimella alle 4 s. Asetus näkyy yhdellä rivillä. |
| 1.3 P1 | **Käytä jo laskettua.** Kun analysoidun pelin siirto avataan, näytä tallennettu arvio ja paras siirto heti. Live-moottori käynnistyy vain, jos käyttäjä painaa "Laske syvemmin" tai siirtää vapaasti uuden siirron. | Analysoidut asemat lasketaan nyt uudelleen joka kerta. | Pelin selaus nuolilla ei käynnistä moottoria ollenkaan. |
| 1.4 P1 | **Live-moottori vapautuu.** `liveEngine()` sammuu 30 s käyttämättömänä, kuten pool (15 s). Seuraava pyyntö käynnistää sen uudelleen (~300 ms). | Kymmeniä Mt muistia ja taustalla oleva worker koko käytön ajan. | Muisti palaa lähtötasolle 30 s analyysin jälkeen (DevTools Memory). |
| 1.5 P1 | **AI-kirjasto vain tarvittaessa.** Siirrä `gameContext` ym. faktat uuteen `src/lib/aiFacts.ts`:ään, ja `ai.ts` tuo SDK:n `await import()`-kutsulla vasta napin painalluksessa. | 425 kt vähemmän latausta ja jäsennystä viidellä sivulla. | Build: Review-sivun avaus ei lataa sdk-palasta (Network-välilehti). |
| 1.6 P2 | **Ajastimet kevyiksi.** Kello näytetään omassa pienessä komponentissa (`<Clock/>`), joka päivittää vain itsensä, ja `requestAnimationFrame`/1 s tahti riittää. Tactics 250/200 ms → yksi 1 s ajastin tai rAF. | Nyt koko tehtäväsivu renderöityy neljä kertaa sekunnissa. | React Profiler: tehtäväsivulla vain kello päivittyy sekunnissa. |
| 1.7 P2 | **Kevyempi CSS-liike.** `will-change` vain nappulalle, joka liikkuu juuri nyt. Latauspyörät → staattinen luuranko (vaihe 3.5). Animaatiot pysähtyvät `prefers-reduced-motion`- ja Säästötilassa. | GPU-kerrokset 32 nappulalle kuluttavat muistia ja akkua puhelimessa. | Layers-paneelissa laudalla 1 kerros levossa. |
| 1.8 P2 | **Pienemmät tiedostot.** Äänet WAV → Opus (`.webm`) + MP3 varalle Safarille (~5–10 kt kukin). stage.webp pienemmäksi tai poistetaan, jos ei tarpeen. Tarkista index.js:n suurimmat osat (`vite build --mode analyze` / rollup-visualizer) ja siirrä harvoin käytetyt sivut ja data erillisiin palasiin. | Ensimmäinen avaus puhelinverkossa ja service workerin esilataus. | index.js alle 350 kt, äänet yhteensä alle 40 kt, dist pois lukien moottori alle 3 Mt. |
| 1.9 P2 | **Mittari.** Skripti `scripts/perf.mjs`: Playwright, CPU ×4 hidastus, mittaa 5 sivua (etusivu, peli, tehtävät, harjoittele, valmentaja): ladatut kt, aika interaktiiviseksi, longtask-ms. Tulokset EDISTYMINEN.md:hen ennen ja jälkeen. | Periaate 6. | Skripti ajetaan vaiheen alussa ja lopussa, ja numerot näkyvät taulukossa. |
| 1.10 P3 | Erä-analyysi pyörii vain, kun laite lataa tai käyttäjä painaa "Analysoi nyt" (Battery Status API, jos saatavilla; muuten aina napista). | Iso uusi pelierä ei tyhjennä akkua huomaamatta. | Asetus "Analysoi uudet pelit: heti / vain napista". |

---

## Vaihe 2 – Selkeys ja paikat (tärkein vaihe)

Havainnot puhelinkuvista (390 × 844):

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 2.1 P1 | **Alanavigaatio ei peitä mitään.** Kuvissa navigaatiopilleri on keskellä sisältöä (y ≈ 800) ja peittää kortteja. Tehtäväsivulla sivukortti ja "Tallenna tehtävä" jäävät sen alle. Tarkista oikealla iPhonella ja korjaa: `.main`-alareunan väli = navin korkeus + safe area kaikilla sivuilla, myös `.analysis-layout`/`.trainer`-sivuilla. | Mikään ei saa jäädä sormen ulottumattomiin. | Jokaisen sivun viimeinen nappi on painettavissa iPhonella, kun sivu on vieritetty loppuun. Testi kuvaa kaikki pääsivut. |
| 2.2 P1 | **Etusivu: yksi päätehtävä.** Ylhäällä yksi tumma kortti "Nyt": se kertoo yhden seuraavan asian (kertaus, jos sitä on; muuten päivän tehtävä; muuten "Pelaa peli"). Kertaus näkyy vain siinä, ei myös suunnitelman kohtana 01 ja "Kertaa nyt" -laattana. Pääongelma-kortti, Viimeisimmät pelit ja tilastot sen alla, lyhyinä. Tilastorivi ei rivity ("Tehtäviä tänään" lyhyemmäksi tai kaksi laattaa riviin). | Etusivu on nyt pitkä, ja sama asia toistuu. Apple-tyyli: yksi selvä seuraava askel. | Puhelimella päänappi näkyy ilman vieritystä, ja koko etusivu mahtuu noin kahteen näytölliseen. Kertaus esiintyy kerran. |
| 2.3 P1 | **Analyysisivun siirtokortti lyhyeksi.** Järjestys: siirto + luokka + yksi selityslause → rikottu sääntö (yksi rivi + "Lue sääntö") → yksi päänappi ("Kokeile parempaa"). Muut napit (Näytä paras, Jatka linjaa, Kysy AI:lta) yhteen "Lisää"-riviin. Muistiinpano avautuu vasta painamalla "Lisää muistiinpano". Moottorikortti on taitettu oletuksena puhelimella. Välilehdet (Siirrot / Yhteenveto / …) selkeämmiksi: aktiivinen alleviivattu, vähintään 44 px korkeat. | Nyt kortissa on kupla, sääntö, 3 riviä, 4 nappia ja tekstikenttä ennen moottoria: liikaa yhdellä silmäyksellä. | Siirtokortti on puhelimella enintään noin 40 % näytön korkeudesta. Kaikki nykyiset toiminnot löytyvät yhä. |
| 2.4 P1 | **Kosketuskohteet ≥ 44 px.** Korjaa löydetyt: "Katso siirto" 88 × 25, "Tyhjä analyysi" 123 × 20, takaisin-ikoni 24 × 24, 36 px napit, Pelaa-sivun 18 × 18 valintaruutu (→ kytkin koko rivin levyisenä). Lisää testi, joka käy pääsivut läpi ja listaa alle 44 px kohteet. | Pienet kohteet ovat puhelimella ärsyttäviä, ja virhepainallukset tuntuvat huonolta. | Testi ei löydä yhtään alle 44 px painettavaa puhelinkoossa (lauta pois lukien). |
| 2.5 P1 | **Sivujen otsikot puhelimella.** PageHeadin iso otsikko + harmaa rivi vie nyt paljon tilaa. Puhelimella pienempi otsikko (esim. 28 px) ja harmaa rivi samalle riville tai pois. Takaisin-linkki ja otsikko samalle riville. | Sisältö alkaa liian alhaalta. | Ensimmäinen kortti alkaa puhelimella alle 160 px kohdalla. |
| 2.6 P2 | **Harjoittele-sivu.** Ryhmä "Kertaus" ja kohta "Kertaus" ovat päällekkäin, korjaa nimet. Järjestys oppimisen mukaan: 1. Kertaus 2. Taktiikka 3. Avaukset 4. Loppupelit 5. Strategia ja säännöt 6. Muut (koordinaatit, laskenta, näkö). Yksi tumma kortti (suositeltu seuraava). | Sivu on lista, josta aloittelija ei tiedä, mistä aloittaa. | Sivulla on yksi tumma kortti ja enintään 6 ryhmää. |
| 2.7 P2 | **Pelaa-sivu.** Botit ryhmiin: Aloittelija (≤ 900) / Kehittyvä / Kokenut / Mestari, ja ylhäällä "Suositeltu sinulle" (oman tason mukaan). Asetukset (väri, aika, apu) yhdelle riville kytkimillä. | Nyt pitkä botti-lista ilman ryhmiä. | "Aloita peli" näkyy puhelimella ilman vieritystä. |
| 2.8 P2 | **Analysoi-sivu.** Hakukenttä (vastustaja, avaus) ja suodattimet: Kaikki / Voitot / Häviöt / Analysoimatta. "Hae viimeisimmät pelit" näyttää harmaalta ja pois käytöstä → tavallinen nappi. Lista näyttää 10 peliä ja "Näytä lisää". | 32 pelin lista ilman hakua. | Haku suodattaa listaa kirjoittaessa. |
| 2.9 P2 | **Katkeavat tekstit.** `muted small block` -rivit etusivulla ja Analysoi-sivulla leikkautuvat. Korjaa ja lisää kuvatesti, joka etsii elementit, joissa `scrollWidth > clientWidth` ilman tarkoituksellista ellipsiä. | Leikattu teksti näyttää rikkinäiseltä. | Testi on vihreä 390 px:n ja 1675 px:n leveydellä. |
| 2.10 P2 | **Työpöydän tyhjät kohdat.** Etusivun Taktiikkaluku-kortti on 1675 px:llä lähes tyhjä: täytä (käyrä + seuraava tehtävä) tai pienennä. Tarkista kaikki pääsivut 1675 × 1040:ssa. | Tyhjä tumma kortti näyttää keskeneräiseltä. | Ei yli puoliksi tyhjiä kortteja työpöydällä. |
| 2.11 P3 | **Sama sanasto kaikkialla:** "Kertaus", "Tehtävä", "Analyysi", "Sääntö" tarkoittavat aina samaa. Sanaluettelo `docs/sanasto.md` ja `check-content` tarkistaa napit. | Apple-tyyli: sama sana = sama asia. | Luettelo on olemassa ja check-content on vihreä. |

---

## Vaihe 3 – Viimeistely ja hienovaraiset efektit (style.md:n sisällä)

Ei varjoja eikä liukuvärejä. Efekti on lyhyt (150–250 ms), selittää muutoksen ja pysähtyy "vähennä liikettä" -asetuksella.

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 3.1 P1 | **Nappulan liike ja lyönti.** Nappula liukuu (react-chessboardin animaatio 180 ms), lyöty nappula häivyttyy 120 ms. Viimeinen siirto korostetaan kahdella ruudulla. Shakki: kuninkaan ruutu punertaa hetken. | Laudalla näkee, mitä tapahtui, eikä siirto "hyppää". | Sama tuntuma pelissä, tehtävissä, analyysissä ja kurssissa. |
| 3.2 P1 | **Oikein / väärin -palaute.** Oikea tehtäväsiirto: ruutu vihertää lyhyesti + kevyt värinä (`navigator.vibrate(10)`, Androidilla; iOS ei tue, ei haittaa). Väärä: nappula palaa takaisin pienellä nykäyksellä. | Selvä tunne onnistumisesta ilman tekstiä. | Toimii kaikissa tehtävätyypeissä. Asetus "Värinä" pois päältä mahdollinen. |
| 3.3 P2 | **Sivusiirtymät.** View Transitions API (Chrome, Safari 18): sivu vaihtuu 150 ms häivytyksellä; samaa peliä selatessa lauta pysyy paikallaan. Vanhoilla selaimilla ei mitään. | Sovellus tuntuu yhdeltä kokonaisuudelta, ei hyppivältä sivulta. | Ei välkkymistä, ja takaisin-nappi toimii kuten ennen. |
| 3.4 P2 | **Kortit aukeavat pehmeästi.** Taitettavat osat (moottori, Lisää-rivi, muistiinpano) aukeavat korkeusanimaatiolla (`grid-template-rows: 0fr → 1fr`). | Sisältö ei hyppää. | |
| 3.5 P2 | **Luurangot latauksen tilalle.** Spinnerit (Tehtäviä ladataan…, analyysi) → harmaa laudan ja kortin muotoinen paikka, joka ei pyöri. Analyysin edistyminen ohuena viivana. | Rauhallisempi ja kuluttaa vähemmän. | Ei loputtomia animaatioita missään. |
| 3.6 P2 | **Tyhjät tilat.** Jokaisella listalla (pelit, kertaus, säännöt, saavutukset) on sama tyhjä tila: yksi lause + yksi nappi, joka vie tekemään sen ("Pelaa ensimmäinen peli"). | Uusi käyttäjä ei näe tyhjiä kortteja. | Kuvatesti tyhjällä datalla kaikista pääsivuista. |
| 3.7 P2 | **Tumma tila läpi.** Kuvat kaikista pääsivuista tummana: kontrasti ≥ 4.5:1 tekstille, lauta, nuolet ja korostukset luettavia. | Tumma tila tehtiin, mutta uudet sivut (Säännöt, Pääongelma) on tarkistamatta. | Kuva-arkki tummista sivuista on käyty läpi. |
| 3.8 P3 | **Tavoitteen saavutus.** Kun alue, kurssi tai pomo voitetaan: lyhyt rauhallinen hetki (iso numero/merkki, ei konfetteja) ja onnistumisääni. | Palkinto tuntuu, mutta pysyy tyylissä. | |
| 3.9 P3 | Sovelluskuvake ja käynnistyskuva tarkistetaan iPhonen kotinäytöllä (maskable-ikoni, teeman väri statuspalkissa). | Ensivaikutelma kotinäytöllä. | |

---

## Vaihe 4 – Aloittelijan polku ("haluan alkaa oppia shakkia")

Ratsussa on paljon sisältöä (kampanja, kurssit, oppitunnit, säännöt, kertaus), mutta ei yhtä
selvää polkua nollasta. Tämä vaihe kokoaa ne yhdeksi tieksi, eikä tee uutta sisältöä tyhjästä.

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 4.1 P1 | **Ensimmäinen avaus.** Kolme kysymystä: "Osaatko säännöt?" (en / osaan / pelaan jo), "Kuinka paljon aikaa päivässä?" (10 / 20 / 30 min), "Onko sinulla Chess.com- tai Lichess-tunnus?" (tuo pelit). Vastaukset asettavat tason, päivän suunnitelman ja aloituspaikan. Voi ohittaa. | Nyt uusi käyttäjä näkee täyden etusivun ilman ohjetta. | Tyhjällä datalla avattuna kysymykset näkyvät kerran, ja etusivun "Nyt"-kortti vastaa valintoja. |
| 4.2 P1 | **Perusteet (jos ei osaa sääntöjä).** 8 lyhyttä laudalla tehtävää oppituntia: lauta ja koordinaatit, miten kukin nappula liikkuu (yksi tunti per nappula, harjoitus "kerää tähdet"), shakki ja matti, linnoitus, ohestalyönti ja korotus, tasapeli. Jokainen päättyy 3 tehtävään. Käyttää olemassa olevaa oppituntikomponenttia. | Aloittelija tarvitsee tämän ennen taktiikkaa. | Kaikki 8 on tehty, ja check-content tarkistaa siirtojen laillisuuden. |
| 4.3 P1 | **Yksi polku: Tie mestariksi alkaa perusteista.** Kampanjan eteen alue 0 "Perusteet" (4.2) ja nykyiset 10 aluetta sen jälkeen. Jokaisen alueen sivulla myös "Säännöt, jotka kuuluvat tähän" (esim. Sotilaskylä → suojaton, puolustaja). Etusivun "Nyt"-kortti ehdottaa polun seuraavaa askelta, kun kertausta ei ole. | Kaikki opittava on yhdessä järjestyksessä, ja käyttäjä tietää aina, missä on. | Polun seuraava askel näkyy etusivulla. |
| 4.4 P1 | **Pelaa → opi -silmukka näkyväksi.** Jokaisen oman pelin jälkeen yksi kortti: "Tämän pelin tärkein opetus" = suurin virhe + rikottu sääntö + nappi "Harjoittele tätä (3 tehtävää)", joka luo tehtävät pelin virheistä ja samasta teemasta. | Paras tapa oppia on omista virheistä heti pelin jälkeen. | Kortti näkyy analyysin valmistuttua, ja nappi aloittaa 3 tehtävää. |
| 4.5 P2 | **Bottipeli opetustilassa.** Valinta "Apu päällä": ennen siirtoa näkyy varoitus, jos siirto jättää nappulan suojatta tai sallii matin (käyttää principles.ts:ää), ja "Peru siirto" on sallittu. Ei näytä parasta siirtoa. | Aloittelija oppii sääntöjä pelatessa eikä vasta jälkeenpäin. | Varoitus tulee enintään 1 s:ssa, ja sen voi kytkeä pois. |
| 4.6 P2 | **Viikon katsaus.** Maanantaisin etusivulla pieni kortti: pelattu, ratkaistu, tehtävävahvuuden muutos, pääongelma ennen/nyt. | Edistyminen näkyy, ja motivaatio pysyy. | |
| 4.7 P3 | Aloittelijan sanasto: shakkisanat (haarukka, kiinnitys, vapaasotilas …) ovat pisteviivalla alleviivattuja, ja painamalla aukeaa lyhyt selitys + pieni lauta. | Selityksissä on sanoja, joita aloittelija ei tunne. | |

---

## Vaihe 5 – Hyödylliset lisät

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 5.1 P2 | **Haku koko sovelluksesta** (työpöydällä ⌘K, puhelimella hakukuvake): sivut, säännöt, oppitunnit, avaukset, pelit vastustajan mukaan. | Kun sisältöä on paljon, haku on nopein tie. | Haku löytää minkä tahansa säännön ja avauksen nimellä. |
| 5.2 P2 | **Näppäinoikotiet työpöydälle:** ←/→ siirrot, F käännä lauta, Space seuraava tehtävä, ? näyttää luettelon. | Mac-käyttö sujuvammaksi. | ?-luettelo näyttää kaikki. |
| 5.3 P2 | **Jatka siitä, mihin jäit.** Keskeneräinen bottipeli, kurssi ja tehtäväsarja tallentuvat ja näkyvät etusivulla "Jatka"-rivinä. | Puhelinkäyttö katkeilee. | Sivun uudelleenlataus kesken pelin ei hukkaa peliä. |
| 5.4 P3 | **Jaa asema:** kopioi FEN / PGN tai kuva asemasta (canvas), ilman palvelinta. | Kysyä kaverilta tai foorumilta. | |
| 5.5 P3 | **Taukomuistutus** (valinnainen, ilmoitus vain jos sallittu): päivän kertaus odottaa. | Säännöllisyys on oppimisen avain. | Pois päältä oletuksena. |

---

## Vaihe 6 – Korjaukset ja laatu

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 6.1 P1 | **CSS-luokkien törmäykset.** `.stat-row`-törmäys rikkoi Valmentajan laatat. Skripti `scripts/css-dupes.mjs` listaa luokat, jotka on määritelty useassa paikassa eri tyyleillä, ja korjataan. | Sama vika ei toistu muualla. | Skripti ajetaan `npm test`:ssä. |
| 6.2 P1 | **Kuvatesti kaikille pääsivuille** kolmessa koossa (390 × 844, 1024 × 768, 1675 × 1040), vaalea + tumma, siemen- ja tyhjällä datalla. Tarkistaa: ei sivuttaisvieritystä, ei sivuvirheitä konsolissa, ei leikattua tekstiä (2.9), ei alle 44 px kohteita (2.4). | Ennen julkaisua näkee, hajosiko jotain. | publish.sh ajaa sen ja pysähtyy virheeseen. |
| 6.3 P2 | **Saavutettavuus:** napeilla nimet (aria-label ikoneille), näppäimistöllä pääsee kaikkialle, näkyvä fokus, lauta ilmoittaa siirron ruudunlukijalle (`aria-live`). | Laadun merkki ja auttaa myös näppäimistökäyttöä. | axe-core ei löydä vakavia virheitä pääsivuilta. |
| 6.4 P2 | **Virhetilat:** moottori ei käynnisty, tallennus täynnä, tuonti epäonnistuu → selvä lause ja yksi nappi ("Yritä uudelleen"), ei tyhjää sivua. ErrorBoundary jokaiselle sivulle. | Kaatuminen ei saa näyttää valkoista sivua. | Testi pakottaa virheet ja kuvaa ne. |
| 6.5 P3 | **Service worker päivitys:** kun uusi versio on ladattu, pieni rivi "Uusi versio – Päivitä" eikä päivitys tapahdu kesken pelin. | Nyt päivitys voi tulla huomaamatta tai jäädä tulematta. | |

---

## Vaihe 7 – Julkaisukuntoon (ilmainen, kilpailukykyinen)

Ratsu on jo julkisessa repossa ja GitHub Pagesissa, mutta muille jakaminen vaatii vielä nämä.
Suositus: **julkaise ilmaiseksi ja avoimena koodina**, tuki vapaaehtoisella lahjoituksella. Stockfish on
GPLv3, joten koko sovelluksen pitää olla GPLv3 ja lähdekoodi saatavilla. Maksumuuri ei sovi tähän
(eikä kilpailemaan ilmaisten Lichessin ja Chess.comin kanssa). Ratsun etu muihin nähden: **harjoitukset
syntyvät omista peleistäsi**, säännöt ja kertaus, ei mainoksia, ei tiliä, toimii ilman nettiä.

| # | Mitä | Miksi | Valmis kun |
|---|------|-------|-----------|
| 7.1 P1 | **Lisenssit kuntoon.** `LICENSE` (GPLv3) repoon. Sivu "Tietoja" Asetuksiin: Stockfish (GPLv3), chess.js (BSD), react-chessboard (MIT), Lichessin tehtävät ja avaukset (CC0), nappulat: cburnett (GPLv2+), california ja maestro (CC BY-NC-SA 4.0: **ei kaupalliseen käyttöön**, joten jos rahaa halutaan, ne pois tai oletukseksi cburnett). | Julkaisu ilman lisenssejä on laiton, ja GPL vaatii lähteen. | Tietoja-sivu listaa kaiken, ja LICENSE on repossa. |
| 7.2 P1 | **Oma ilme.** Tarkista, ettei mikään näytä Chess.comin kopiolta: siirtoluokkien merkit (ClsIcon), värit ja nimet ("Brilliant"-tyyliset) ovat omia. Oma logo ja nimi tarkistettu (onko "Ratsu" jo käytössä sovelluskaupoissa). | Tavaramerkit ja maine. | Luokkamerkit omaa piirrosta. |
| 7.3 P1 | **Englanti.** Kaikki tekstit `src/i18n/fi.ts` + `en.ts`, kieli Asetuksista (oletus selaimen kieli). Kurssien ja sääntöjen tekstit käännetään. check-content tarkistaa, ettei avain puutu. | Suomeksi yleisö on pieni. Englanti moninkertaistaa käyttäjät. | Koko sovellus toimii englanniksi, eikä suomenkielistä tekstiä jää. |
| 7.4 P1 | **Tietosuojaseloste** (lyhyt sivu): data pysyy laitteella, AI-avain on käyttäjän oma ja menee vain Anthropicille napin painalluksesta, pelit haetaan Lichessistä/Chess.comista vain pyynnöstä. Ei analytiikkaa. | Vaaditaan sovelluskaupoissa, ja luottamus. | Linkki Asetuksissa ja kaupan sivulla. |
| 7.5 P2 | **AI ilman omaa avainta?** Nyt AI vaatii oman Anthropic-avaimen, mikä ei sovi tavalliselle käyttäjälle. Vaihtoehdot: (a) AI-osat ovat valinnaisia ja kaikki toimii ilman niitä (suositus), (b) myöhemmin pieni palvelin + maksullinen "Valmentaja"-tilaus. Ensin (a): tarkista, ettei mikään pääpolku vaadi AI:ta. | Kilpailukyky ilman kuluja. | Uusi käyttäjä ilman avainta ei näe yhtään toimimatonta nappia. |
| 7.6 P2 | **Kotisivu** (`/ratsu/`-alle tai oma domain): kolme kuvaa, yksi lause ("Opi shakkia omista peleistäsi"), nappi "Avaa Ratsu". Asennusohje iPhonelle (Jaa → Lisää kotivalikkoon). | Uusi käyttäjä ymmärtää 5 sekunnissa, mikä Ratsu on. | |
| 7.7 P2 | **Sovelluskaupat (valinnainen).** Android: PWA → Google Play TWA:na (Bubblewrap, 25 $ kerran). iPhone: Capacitor-kääre (Apple Developer 99 $/v, vaatii Macin). Ennen tätä 7.1–7.4. | Moni etsii sovelluksia vain kaupasta. | Testiversio puhelimessa kaupan kautta. |
| 7.8 P3 | **Lahjoitus:** "Tue Ratsua" -rivi Asetuksissa (GitHub Sponsors / Ko-fi). Ei koskaan ponnahdusikkunoita. | Kulut katetaan ilman mainoksia. | |
| 7.9 P3 | **Palaute:** "Lähetä palaute" avaa GitHub-issuen esitäytettynä (ei omaa palvelinta). Virheraportti (vaihe 0.6) voidaan liittää. | Julkisessa sovelluksessa tarvitaan palautekanava. | |

---

## Toteutusjärjestys

| Kierros | Sisältö | Miksi tässä järjestyksessä |
|---|---|---|
| 1 | 1.9 mittari, 6.2 kuvatesti (pohja), 6.1 CSS-törmäykset | Ensin mittarit ja turvaverkko, jotta loput voi tehdä rikkomatta mitään. |
| 2 | 1.1 tauko taustalla, 1.2 tehotila, 1.3 käytä laskettua, 1.4 vapautus | Akku: suurin tuntuva hyöty puhelimella. |
| 3 | 1.5 AI-kirjasto, 1.6 ajastimet, 1.7 CSS-liike, 1.8 tiedostot | Nopeus ja koko. Mittaus ennen/jälkeen. |
| 4 | 2.1 alanavigaatio, 2.4 kosketuskohteet, 2.5 otsikot, 2.9 leikkautuvat tekstit | Korjaukset, jotka näkyvät joka sivulla. |
| 5 | 2.2 etusivu, 2.3 siirtokortti | Kaksi tärkeintä sivua selkeiksi. |
| 6 | 2.6 Harjoittele, 2.7 Pelaa, 2.8 Analysoi, 2.10 työpöytä, 2.11 sanasto | Loput sivut samaan tasoon. |
| 7 | 3.1–3.5 liike, palaute, siirtymät, luurangot | Viimeistely, kun rakenne on lopullinen. |
| 8 | 3.6 tyhjät tilat, 3.7 tumma tila, 4.1 ensimmäinen avaus | Uuden käyttäjän ensivaikutelma. |
| 9 | 4.2 perusteet, 4.3 yksi polku, 4.4 pelaa → opi | Aloittelijan polku. |
| 10 | 4.5 opetustila, 4.6 viikkokatsaus, 5.1–5.3 haku, oikotiet, jatka | Hyödylliset lisät. |
| 11 | 6.3 saavutettavuus, 6.4 virhetilat, 6.5 päivitys, P3-kohdat | Laatu loppuun. |
| 12 | 7.1 lisenssit, 7.2 oma ilme, 7.4 tietosuoja, 7.5 AI valinnaiseksi | Julkaisun pakolliset. |
| 13 | 7.3 englanti, 7.6 kotisivu, 7.8–7.9 | Muille käyttäjille. |
| 14 | 7.7 sovelluskaupat | Vasta kun kaikki muu on valmis. |

Jokainen kierros: tsc + testit + check-content + kuvatesti vihreä → julkaisu → rivi EDISTYMINEN.md:n
taulukkoon (kierros, mitä tehtiin, mittarin numerot ennen/jälkeen, commit).

## Miksi tämä on parempi

- **Akku:** moottori laskee vain, kun tulosta katsotaan, ja puhelimella vähemmän. Taustalla ei tapahdu mitään.
- **Nopeus:** noin puoli megatavua vähemmän ladattavaa, ja numerot todistavat sen.
- **Selkeys:** joka sivulla yksi pääasia, mikään ei jää navigaation alle, ja kaikki on sormen kokoista.
- **Tuntuma:** lyhyet, merkitykselliset liikkeet ja palaute tekevät siitä viimeistellyn, ja style.md pysyy.
- **Oppiminen:** nollasta mestariksi on yksi tie, ja jokainen oma peli muuttuu heti harjoitukseksi.
- **Ei uusintakorjauksia:** kuvatesti ja mittari jokaisessa julkaisussa estävät vanhan hajoamisen.
