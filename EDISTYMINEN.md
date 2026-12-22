# Suunnitelman edistyminen

Päivitä tämä jokaisen osan jälkeen. Seuraava istunto jatkaa tästä.
Julkaisu: `~/.cache/ratsu-work/publish.sh "viesti"` (testit + build + main + gh-pages).
Dev-palvelin testeille: `VITE_GOOGLE_CLIENT_ID=test npx vite --port 5199` (sammuta `fuser -k 5199/tcp`, ei pkill).

| Kierros | Tila |
|---|---|
| 1 Pohja | valmis 2026-12-10 |
| 2 Kertaus + virhepankki | valmis 2026-12-10 |
| 3 Virhetyypit + auto-suunnitelma + viikkoraportti | valmis 2026-12-10 |
| 4 AI-faktapaketti, vartija, Kysy moottorilta, testisarja | valmis 2026-12-10 |
| 5 Gambiitit + sparraus | valmis 2026-12-10 |
| 6 Repertuaarin rakentaja + missä poistuit | valmis 2026-12-10 |
| 7 Teemaluokitukset + laskenta | valmis 2026-12-10 |
| 8 Ihmismäiset botit + harjoituspeli | valmis 2026-12-11 |
| 9 Loppupelikurssi + tablebase | valmis 2026-12-11 |
| 10 Vaihe 6: tarkkuus, avainhetket, Harjoittele-ryhmittely, etusivu | valmis 2026-12-11 |
| 11 4.2 strategia, 3.5 woodpecker, 5.3 kampanja, 5.4 motivaatio | valmis 2026-12-11 |
| 12 0.4 nopeus, 0.5 tumma tila, loput P3:t | valmis 2026-12-11 |

**Koko suunnitelma tehty.** Google-synkronointi päällä (asiakastunnus .env.productionissa).

## Säännöt (2026-12-11, 4927d7c)
- data/principles.ts: 21 sääntöä 6 ryhmässä. lib/principles.ts `brokenRule` päättelee rikotun säännön analyysissä (ANALYSIS_VERSION 9 → vanhat pelit luokitellaan uudelleen). Ei sääntöä, jos asema ei selvästi näytä sitä.
- lib/ruleStats.ts: viim. 10 peliä vs 10 aiempaa, pääongelma, "myös N aiemmassa pelissä".
- UI: siirtokortin "Rikottu sääntö" (components/RuleNote.tsx), Katsaus-välilehden "Rikotut säännöt", sivu `saannot` ja `saannot/<id>` (omat esimerkit), `kertaus?saanto=<id>`, etusivun "Pääongelmasi nyt", Harjoittele → Säännöt.
- Testit: tests/principles.test.ts.

## Kierros 12
- Nopeus: sivut ladataan tarvittaessa (React.lazy, App.tsx), runPlan siirretty lib/runPlan.ts:ään → pääbundle 368 → 160 kt gzip. Service worker (public/sw.js + vite.config `precache`) tallentaa asennuksessa kaikki buildin tiedostot; päivitys lataa vain muuttuneet (sisältöhash). Testattu lentokonetilassa: etusivu, tehtävät ja moottori toimivat.
- Tumma tila: Asetukset → Ulkoasu (Järjestelmä/Vaalea/Tumma), `html[data-theme]`, theme-color päivittyy.
- Virheloki (lib/errorLog.ts, avain `ratsu-errors` ei synkronoidu), ErrorBoundary sivuille, Asetuksissa "Kopioi virheraportti".
- Blackmar–Diemer (pelaa + kumoa) ja Jobava-Lontoo -kurssi; linjat tarkistettu moottorilla (`~/.cache/ratsu-work/sf/line.mjs`).

## Kierros 11
- Strategia (pages/Strategy.tsx, data/structures.ts): sotilasrakenteet ja suunnitelmakysymykset, "Paranna huonointa nappulaa" ja "Vaihtaa vai ei" omista peleistä.
- Woodpecker: sama 100 tehtävän sarja kierroksittain, aika per kierros.
- Kampanja "Tie mestariksi" (data/campaign.ts, pages/Campaign.tsx): 10 aluetta, oppitunti → 5 tehtävää → pomopeli (600–2200). Pomopelissä ei vihjeitä/peruutusta. `?paluu=kampanja/<id>` palauttaa oppitunnista kampanjaan.
- Motivaatio (lib/motivation.ts, components/Motivation.tsx): kertausputki, ennätykset (voittoputki, vahvin botti, nopein matti, gambiittivoitot), viikkohaaste (8 kiertävää) Harjoittele- ja Saavutukset-sivulla, ennen/nyt-kortti Tilastoissa ("Jaa kuvana"), 13 uutta merkkiä.
- 4.2 Guess the Move -mestarikokoelmat jätettiin tarkoituksella pois (lisensoidut pelit + Arvaa siirto omista peleistä riittää).

## Kierros 10
- Tarkkuus (kalibroitu chess.comiin), arvion Avainhetket-kortti ja etusivu (Kertaa nyt → suunnitelma → uudet pelit) olivat jo valmiita aiemmista kierroksista.
- Harjoittele (Practice.tsx): viisi aluetta (Kertaus, Avaukset ja gambiitit, Taktiikka ja laskenta, Pelaa ja haasteet, Loppupelit ja strategia), edistymisrivi ja "Suositus ·" yhdessä kohteessa per alue. Haku (Ctrl+K kaikkialla → `harjoittele?haku=1`, Enter avaa ensimmäisen): tilat, kurssit, gambiitit, loppupelit.
- Arvio, omat virheet: "Vastustajan uhka" (lib/live `findThreat`, null-siirto, punainen nuoli asemassa ennen siirtoa; sama funktio Pelaa-sivun harjoitusavussa) ja "Mitä ajattelit?" -muistiinpano (`ratsu.notes`, `${gameId}:${ply}`, synkronoituu), näkyy kertauksen virhekortissa.

## Kierros 9
- src/data/endgames.ts: 20 asemaa viidessä luvussa (Perusmatit, Sotilasloppupelit, Tornit, Kevyet upseerit, Kuningatar). Asemat tarkistettu Lichessin tablebasesta (paitsi läpimurto, 8 nappulaa).
- src/lib/tablebase.ts: ≤7 nappulaa → tarkka tulos ("Voitettu: matti N siirrossa") harjoituksen kortissa; jos siirto huonontaa tulosta, "X päästi voiton." Botti pelaa drilleissä tablebasen parhaan siirron. Ilman verkkoa moottori kuten ennen.
- Loppupelit kertaukseen: voitettu/pidetty asema tulee korttina (`e:<id>`) 3 päivän päähän; kertauksessa "Pelaa loppuun" → harjoitus, paluu kertaukseen.
- "Muunna voitto": Loppupelit-sivulla omat pelit, joissa olit loppupelissä ≥85 % voitolla mutta et voittanut (max 6).

## Kierros 8
- src/lib/humanBot.ts: moottori antaa 6 ehdokasta, botti valitsee Elon mukaan painotetulla arvonnalla (`temperature`), heikot jättävät nappuloita suojatta (`hangChance`, `hangingMoves`), avausvaiheessa suosii avaustietokannan asemia. Matti otetaan aina (≥1000). "Stockfish täysillä" ja loppupelidrillit pelaavat yhä täydellä moottorilla.
- Pelityylit: Gambiitti-Gabriel (valitsee gambiitin ja pelaa sen kirjasta), Muuri, Hyökkääjä, Loppupeliammattilainen (`styleBonus`). Klooni (`buildClone`): omat avaukset peleistäsi, Elo-mediaani, suojatta jättämisen tiheys.
- Harjoitusapu (`ratsu.practice`): varoitus ennen virhettä (≥20 win%-pistettä, syy + vastaus nuolena, Valitse toinen / Pelaa silti), vastustajan uhka (null-siirto, punainen nuoli), Vihje näyttää ensin nappulan, sitten siirron. Kello 3+2 / 10+0 / 15+10, oletuksena pois; ensimmäinen siirto ei kuluta aikaa.
- Pelin jälkeen Analysoi peli → virheet menevät virhepankkiin kuten ennenkin. Testit tests/humanBot.test.ts.

## Kierros 7
- puzzles.ts: `themes` (rating per teema, vanhoista tuloksista täytetään), `themeRatings`, `targetRating` (n. 75 % onnistuminen, viim. 20 säätää).
- Taktiikka: Teemavahvuudet-kortti (palkit keskiviivasta, Harjoittele heikointa), teematiileissä luku, Laskenta-hub.
- Calc.tsx `taktiikka/laskenta/(sokko|loppuun|ehdokkaat)`: sokko (5 s, syvyys 1–4, PuzzleSolver `blind`), laske loppuun (src/lib/calc.ts endOutcome + SEE, vain selkeästi päättyvät), ehdokassiirrot (shakit/lyönnit/korotukset). Puolustus = teema defensiveMove.
- Sekatehtävät: joka 5. tehtävä on "ei taktiikkaa" (findQuiet: asema ennen pulmapelin virhettä, moottori tarkistaa tasaisuuden), QuietTask, ei vaikuta lukuun.
- Testit tests/calc.test.ts.

## Kierros 6
- src/lib/repertoire.ts: `ratsu.rep` (posKey → oma siirto), opitut kurssilinjat lasketaan mukaan. leftRepertoire, repGaps, seenReplies, PGN tuonti/vienti (muunnelmat), kertauskortit `r:<väri>:<posKey>`.
- Sivu `repertuaari/rakenna?vari=&polku=` (RepBuilder.tsx): oma siirto / moottorin 3 ehdotusta / vastustajan vastaukset (Valmis/Aukko) + Harjoittele-drilli.
- Repertuaari-sivu: Rakenna-nappi, Aukot-kortti (top 5), PGN-kortti. Pelin arvio: Repertuaari-kortti (poistuit / loppui, Näytä siirto, Lisää kertaukseen / Lisää vastaus / Kertaa kurssi).
- Kertaus: RepCard. Testi tests/repertoire.test.ts. storage.ts ei lataa indeksiä ilman indexedDB:tä (testit).

## Kierros 5
- src/data/gambits.ts: 16 gambiittia (8 valkea, 8 musta), jokaisella Opettele- ja Kumoa-kurssi (`group: 'gambit'`, pois Avaukset-ryhmistä). Kuninkaan ja wieniläisen pelikurssi = vanhat kurssit (laajennettu: exf4, ansa, Fischer, moderni, Cunningham). Linjat tarkistettu Stockfishilla (/tmp/sf); epäkorrektit gambiitit sanotaan teksteissä.
- Sivu `gambiitit` (Gambits.tsx, linkit Harjoittele + Avaukset): Opettele / Kumoa / Sparraa + omien pelien tilasto (pelannut/vastaan, V–T–H, voitto-% siirron 15 jälkeen).
- Sparri: `pelaa?gambiitti=id`, botti pelaa kurssilinjoja painotettuna (src/lib/gambitBook.ts), sitten moottori. GameState.gambit.
- CourseTrainer: kompensaatiomittari gambiittikursseilla (materiaali, kehitys, linnoitus), takaisin-nuoli → gambiitit.
- Kertaus: kortit tulevat automaattisesti (backfillLineCards). Testi tests/gambits.test.ts.

## Kierros 4
- src/lib/facts.ts: asema sanoina (nappulat ruutuineen, materiaali, eristetyt/kaksois-/vapaasotilaat, siirtovuoro) FENin sijaan; moottorilinjat numeroituna; `factMoves(a)` = pelin ja kaikkien tallennettujen moottorilinjojen siirrot numeroineen; `leakFacts` profiilikontekstiin. SYSTEM_BASE: "Käytä VAIN annettuja faktoja…".
- src/lib/aiGuard.ts: `checkAnswer` (numeroitu siirto pitää löytyä faktoista; numeroton laillinen tai faktoissa; "ratsu f3" -väitteet laudalta ±2 siirtoa), `stripBad`. CoachChat: `guard`-prop → yksi korjauspyyntö, sitten virheelliset virkkeet pois tai moottorin selitys; merkki "✓ Tarkistettu moottorilla". Profiilichat ei ole vartioitu.
- src/lib/askEngine.ts: "Mitä jos 12.Nf3?" / "Miksi ei Nf3?" → moottori (live evalOnce, 15 s), toimii ilman AI-avainta, "✓ Moottorin vastaus".
- moveLinks: muunnelma linkittyy siirto siirrolta (V-ref "V29:e1g1,h7h6,…").
- Vastausvälimuisti `ratsu.aiCache` (50, ei synkata, DEVICE_KEYS). "Kerro lisää" -siru.
- Testit tests/aiGuard.test.ts (keksityt siirrot, väärä nappulaväite, strip, kysymysparseri), selain `fix/r4.js` (Gemini mockattu).
- EI tehty (vaatii käyttäjän API-avaimen): oikea mallitestisarja ja Gemini-vian varmistus.

## Kierros 3
- src/lib/mistakeTypes.ts: `mistakeType(ply)` (vain mistake/blunder/miss; järjestys aikapula → kuningas → suojaton → uhka → vaihto → oma taktiikka → avaus/loppupeli → asemapeli), `leaks(games)` = menetetty voitto-% per peli tyypeittäin + harjoitus (taktiikan teema yleisimmästä ohitetusta kuviosta, avauksen kurssi). `typeCounts` aikavälille.
- Valmentaja-sivu: LeakCard "Kolme suurinta pistevuotoasi" (30 viime peliä).
- Päivän suunnitelma (ei tavoitetta): kertaus (koko SRS-jono, tavoite kortteina, edistyminen = activity 'card', jonka Kertaus kirjaa joka vastauksesta) → suurin pistevuoto (kaksi suurinta vuorottelevat päivittäin, muuten heikoin taito) → hauska (voitto kotiin / tappio läpi / päivän tehtävä / sprintti / botti, kiertää). Pituus 10/20/45 min (`ratsu.planLen`), vaihto rakentaa suunnitelman heti uudelleen.
- src/lib/weekly.ts + WeekCard: viime viikko vs. edellinen (kortit, linjat, tehtävät, luku ±, virhetyypit "9 → 4 kertaa"). Etusivulla maanantaisin taktiikkaluvun paikalla, Tilastoissa aina. Testit tests/mistakeTypes.test.ts, selain `fix/r3.js` (kello maanantaille 7.12.).

## Kierros 2
- src/lib/srs.ts: ajoitus (again 10 min, good ×2,5, hard ×1,2, easy ×3,5, ensimmäinen 1 pv), jono `buildQueue` (katto 30/pv, uusia virheitä 10/pv, tyypit vuorotellen). Avain `ratsu.srs` (synkronoituu). Vanha `ratsu.drills` siirretään kerran (`migrateDrills`).
- Kortit: oma virhe `m:<peli>:<ply>` (mistakeDrills, viimeiset 60 peliä), avausrivi `l:<kurssi>:<rivi>` (saveLine + backfillLineCards), väärin mennyt tehtävä `p:<id>` (recordResult).
- Sivu `#/kertaus` (src/pages/Kertaus.tsx, vanha valmentaja/virheet ohjautuu tänne). Etusivun ensimmäinen laatta "Kertaa nyt · N korttia · n. X min". Review: "+N korttia kertaukseen". Testi: tests/srs.test.ts, selain: `~/.cache/ratsu-work/fix/kt.js`.

## Kierros 1
- 0.2 Testit: `npm test` (vitest, tests/). Luokittelun snapshot: päivitä vain tarkoituksella (`npx vitest run -u`).
- 0.3 Kurssit: `npm run check-content` (laillisuus, tekstit) + moottoritarkistus `~/.cache/ratsu-work/fix/enginecheck.js` (dev 5199). Löydökset: Blackburnen ansa (tarkoituksella riskialtis, teksti varoittaa), Wien 2...Nc6 h3 -85 cp syvyydellä 14 (teoriaa, jätetty).
- 0.1 Synkronointi: src/lib/sync.ts + syncMerge.ts, kortti Asetuksissa. Näkyy vasta kun `VITE_GOOGLE_CLIENT_ID` on asetettu (tiedosto `.env.production`). **Odottaa käyttäjää:** Google Cloud -asiakastunnus (ohje alla). Testattu mockatulla Drivella: `~/.cache/ratsu-work/fix/synctest.js`.

### Google-asiakastunnuksen teko (käyttäjä, n. 5 min)
1. console.cloud.google.com → uusi projekti "Ratsu".
2. APIs & Services → Library → Google Drive API → Enable.
3. OAuth consent screen → External, nimi Ratsu, oma sähköposti, scope `drive.appdata`, lisää oma Gmail testikäyttäjäksi.
4. Credentials → Create credentials → OAuth client ID → Web application → Authorized JavaScript origins: `https://victorhollo.github.io` (ja `http://localhost:5173`).
5. Kopioi Client ID (päättyy `.apps.googleusercontent.com`) ja anna se Claudelle → `.env.production`: `VITE_GOOGLE_CLIENT_ID=...` → julkaise.

---

# Suunnitelma 2 (SUUNNITELMA2.md)

Työkalut: `npm run build` → `npm run ui-check` (kaikki sivut 3 koossa, vaalea/tumma, data/tyhjä, ~4 min, kuvat /tmp/ui-check, raportti report.json; `--quick` ~45 s ajetaan publish.sh:ssa) · `npm run perf` (latauskoot + CPU-sekunnit) · `npm test` sisältää `scripts/css-dupes.mjs`. Apuja: scripts/browser.mjs. Playwright-core 1.59.1 devDependency (käyttää ~/.cache/ms-playwright-selainta).

| Kierros | Tila |
|---|---|
| 1 Mittari, kuvatesti, CSS-törmäykset | valmis 2026-12-12 |
| 2 Akku: tehotila, tauko taustalla, moottorien vapautus | valmis 2026-12-12 |
| 3 Nopeus: AI-kirjasto ja kurssidata tarvittaessa, kellot, äänet, kuva | valmis 2026-12-12 |
| 4 Kosketuskohteet, otsikot, leikkautuvat tekstit | valmis 2026-12-12 |
| 5 Etusivu ja siirtokortti | valmis 2026-12-12 |
| 6 Harjoittele, Pelaa, Analysoi, työpöytä, sanasto | valmis 2026-12-12 |
| 7 Liike ja palaute: värinä, sivusiirtymät, avautuminen, luurangot | valmis 2026-12-12 |
| 8 Tyhjät tilat, tumma tila, ensiavaus | valmis 2026-12-12 |
| 9 Perusteet, yksi polku, pelin opetus | valmis 2026-12-12 |
| 10 Viikkokatsaus, haku, pikanäppäimet, jatka | valmis 2026-12-12 |
| 11 Saavutettavuus, virhetilat, päivitys, P3 | valmis 2026-12-12 |
| 12 Lisenssit, oma ilme, tietosuoja, AI valinnainen | valmis 2026-12-12 |
| 13 Kotisivu, palaute, lahjoitusrivi | valmis 2026-12-12 |
| 14 Sovelluskaupat: ohje valmis, tilit puuttuvat | valmis 2026-12-12 |
| 15 Työpöytä ensin: leveät näytöt, hiiren vihjeet, näppäimet | valmis 2026-12-12 |

## Mittaukset (npm run perf, puhelinkoko, CPU ×4, välimuisti pois)

| Mittaus | Lähtötaso 2026-12-12 | Kierros 2 | Kierros 3 |
|---|---|---|---|
| Etusivu: ladattu kt / JS kt / latausaika ms / pääsäikeen työ ms | 829 / 164 / 880 / 866 | – | 746 / 166 / 876 / 860 |
| Peli | 418 / 311 / 1018 / 756 | – | 349 / 242 / 1025 / 759 |
| Tehtävät | 539 / 209 / 1264 / 531 | – | 523 / 197 / 1223 / 494 |
| Harjoittele | 512 / 228 / 1048 / 806 | – | 531 / 248 / 1063 / 825 |
| Valmentaja | 413 / 305 / 1030 / 770 | – | 346 / 238 / 1015 / 756 |
| CPU-s / 15 s pelisivulla: selaus · moottori päällä · moottori päällä + piilossa | 0,5 · 3,5 · 4,7 | 0,5 · 0,5 · – (normaali); Täysi: 0,5 · 3,6 · 0,5 | 0,5 · 0,6 · 0,6 |

## Kierros 1
- 6.2 `scripts/ui-check.mjs`: 17 sivua. Vakavat (kaatuu julkaisun): sivuvirheet, sivuttaisvieritys. Varoitukset: leikattu teksti, alle 44 px kohteet (vain puhelinleveys), viimeinen nappi navin alla. Lähtötilanne: 0 vakavaa. Havainto: alanavigaatio EI peitä sisältöä (aiempi havainto oli koko sivun kuvan harha) → 2.1 on vain tarkistus.
- 1.9 `scripts/perf.mjs`. Havainto: moottori laskee piilotetussakin välilehdessä (4,7 CPU-s) → 1.1. Moottori on pelisivulla oletuksena pois, joten 1.3 on jo osin kunnossa.
- 6.1 `scripts/css-dupes.mjs` löysi `.gap-row`-törmäyksen (Tavoite-sivu sai Repertuaarin rivityylin) → Goal.tsx `.goal-gap`.

## Kierros 2
- `lib/visible.ts` (isHidden/onVisibility/whenVisible). Live-moottori pysähtyy piilossa ja jatkaa näkyviin tullessa; sivumoottori (variation) ja pelianalyysi odottavat näkyvyyttä. Jaettu moottori ja sivumoottori sammutetaan 30 s käyttämättömänä.
- `lib/power.ts` + Asetukset › Moottorin teho (Auto/Säästö/Normaali/Täysi). Auto: puhelin Säästö (syvyys 16, 1 linja, 4 s, 1 säie), kone Normaali (20, 3 linjaa, 10 s). Täysi = vanha käytös. Laitekohtainen, ei vientiin/synkkaan.

## Kierros 3
- 1.5 Anthropic-SDK (410 kt) ladataan `await import()`:lla vasta Claude-pyynnössä. Kertausjonon kurssi-/gambiittidata (`lib/reviewKeys.ts`) ladataan tarvittaessa → index.js 518 → 417 kt (gzip 169 → 139). Alle 350 kt ei onnistu ilman isompaa muutosta: react-dom yksin ~180 kt.
- 1.6 Tehtävä- ja pelikello päivittyvät vain kun näytetty sekunti vaihtuu (ennen 4–5×/s koko sivu).
- 1.7 `will-change` pois laudan nappuloilta.
- 1.8 Äänet WAV → MP3 64 kt (312 → 52 kt, Chromium poistaa enkooderiviiveen, alku sama). stage.webp 2450 → 1800 px, 137 → 50 kt. dist ilman moottoria 3,6 Mt.
- Huom: etusivun "ladattu kt" on enimmäkseen puzzles.json (735 kt pakkaamattomana; preview ei pakkaa, GitHub Pages pakkaa).

## Kierros 4
- ui-check laskee kosketusalueeksi myös ympäröivän labelin ja absoluuttisen `::after`/`::before`-laajennuksen (sovellus käytti sitä jo; aiemmat 36 px -varoitukset olivat vääriä). Leikkaustesti ohittaa ruudunlukijatekstin (≤1 px) ja `data-clip`-säiliöt (SkillCardin 100vw-erotinviiva).
- Korjattu oikeasti pienet: `.check-row` 44 px korkea, tekstin sisäiset linkit (`main a:not([class])`) saavat 44 px kosketusalueen siirtämättä tekstiä.
- 2.5 Puhelimella (≤600 px) sivun otsikko 40 → 32 px ja kuva pienempi: sisältö alkaa ~25–40 px ylempää. Alle 160 px ei tavoiteta kuvallisilla otsikoilla (3 riviä otsikkoa) – ei pakoteta.
- 2.1 Alanavigaatio ei peitä mitään (tarkistettu jo kierroksella 1).
- Täysi ui-check: 198 näkymää, 0 vakavaa, 0 varoitusta.

## Kierros 5
- 2.2 Etusivu: Kertaus-laatta pois täydeltä etusivulta (Kertaus on jo päänappina ja suunnitelman kohtana; tyhjällä etusivulla laatta jää). 4 laattaa 2×2 / työpöydällä 4 rinnakkain (`.ptile.wide` korvaa `:first-child`). Tilastorivi ei rivity puhelimella ("Tehtävät tänään", sarakkeet sisällön levyisiä). Puhelimella sivu 2706 → 2536 px. Päänappi näkyy ilman vieritystä.
- 2.3 Siirtokortti: puhelimella (<900 px) "3 parasta siirtoa", "Paras jatko" (virheissä), "Vastustajan uhka" ja säännön selitysrivi "Näytä lisää" -napin takana; sääntö yhdellä rivillä + "Lue sääntö". Muistiinpano avautuu "Lisää muistiinpano" -napista (näkyy suoraan, jos muistiinpano on jo). Virhesiirron kortti puhelimella 880 → 519 px. Työpöydällä kaikki näkyy kuten ennen.

## Kierros 6
- 2.6 Harjoittele: 6 ryhmää oppimisjärjestyksessä (Kertaus ja valmennus, Taktiikka, Avaukset, Loppupelit, Strategia ja säännöt, Muut). Ryhmän ja kohdan nimi ei enää sama ("Kertaa nyt"). Yksi tumma kortti = suositeltu seuraava (kertaus, jos kortteja odottaa; muuten taktiikka tai loppupelit), "Suositus" vain siinä. Kortit omaa korkeuttaan (ei tyhjää alaosaa).
- 2.7 Pelaa: "Suositeltu sinulle" (oma Elo + 100, lähin botti; ilman pelejä Nuppu), botit yhdessä kortissa neljänä sarakkeena (Aloittelija ≤ 900 / Kehittyvä / Kokenut / Mestari). Väri, kello ja apu yhdellä rivillä. "Aloita peli · botin nimi" pysyy näkyvissä (sticky) puhelimella ja koneella.
- 2.8 Analysoi: haku (vastustaja, avaus) suodattaa kirjoittaessa, suodattimet Kaikki / Voitot / Häviöt / Analysoimatta, 10 peliä + "Näytä lisää". "Hae viimeisimmät pelit" on aina käytössä; ilman tunnusta tulee ohje.
- 2.10 Etusivun Taktiikkaluku-kortti työpöydällä: päivän tehtävä, ryntäyksen ennätys, ratkaistut. Muut pääsivut 1675 × 1040: ei puoliksi tyhjiä kortteja.
- 2.11 `docs/sanasto.md`; `check-content` tarkistaa kielletyt sanat näkyvissä teksteissä ja nappien pituuden (≤ 4 sanaa). "Teemapulmat" → "Teematehtävät", "Arviointiviikko" → "Analyysiviikko".

## Kierros 7
- 3.1 Liuku (210 ms), lyönnin häivytys, viimeisen siirron ruudut ja shakin punerrus olivat jo yhteisessä Board-komponentissa (sama kaikkialla). Lisätty: "vähennä liikettä" → nappulat eivät liu'u.
- 3.2 Oikea tehtäväsiirto: ruutu vihertää 450 ms + värinä 10 ms. Väärä: punainen ruutu (oli) + lauta nytkähtää 220 ms + värinä. Värinä tulee kaikista tehtävätyypeistä virheäänen yhteydessä (`playMoveSound('error')`), myös äänet pois päältä. Asetus "Värinä oikeasta ja väärästä siirrosta" (laitekohtainen).
- 3.3 View Transitions: sivu vaihtuu 150 ms ristihäivytyksellä; saman pelin sisällä (peli/<id>) ei häivytystä. Reititin pitää yhden reittiarvon, joten koko sivunvaihto tapahtuu yhdessä siirtymässä. Takaisin-nappi testattu.
- 3.4 `Reveal`-komponentti (grid-rows 0fr → 1fr, 200 ms): siirtokortin "Näytä lisää" (3 parasta), moottoririvit, muistiinpano.
- 3.5 Ei pyöriviä animaatioita: `Spinner` on nyt harmaa paikka (lauta tehtäväsivuilla, muuten rivit), inline-pyörät pois (teksti kertoo tilan), analyysin edistyminen palkkina, AI-"miettii" ei sykki.

## Kierros 8
- 3.6 Tyhjät listat: yksi lause + yksi nappi (Analysoidut pelit → Pelaa, Kertaus ilman kortteja → Ratkaise tehtäviä, Säännöt ilman omia pelejä → Analysoi peli, Saavutukset 0 → Päivän tehtävä).
- 3.7 Tumma tila: kontrastit laskettu. Ainoa alle 4,5:1 oli harmaa teksti tumman kortin vaaleimmalla pohjalla yötilassa (3,9) → 5,0. Täysi ui-check tummana ja tyhjänä: 0 varoitusta.
- 4.1 Ensiavaus: kolme kysymystä (osaatko säännöt, aikaa päivässä, Chess.com-tunnus jos pelaa jo). Vastaus muuttaa aloitussuunnitelman: aloittelija → Tie mestariksi + peli, säännöt osaava → Avausperiaatteet + päivän tehtävä + peli, pelaaja → kuten ennen. "Ohita" toimii.

## Kierros 9
- 4.2 Perusteet: 8 oppituntia (lauta, torni, lähetti ja kuningatar, ratsu, sotilas ja kuningas, shakki ja matti, erikoissiirrot, tasapeli), jokaisessa 3 laudalla tehtävää tehtävää. Väärästä siirrosta vihje. `check-content` pelaa jokaisen tehtävän chess.js:llä.
- 4.3 Tie mestariksi: alue 0 Perusteet karttaan, jokaisella alueella "Säännöt, jotka kuuluvat tähän". Etusivu ehdottaa polun seuraavaa askelta, kun päivän suunnitelma on tehty (aloittelijalle ensin Perusteet).
- 4.4 Pelin jälkeen kortti "Tämän pelin tärkein opetus": suurin virhe, rikottu sääntö, "Harjoittele tätä (3 tehtävää)" = pelin 2 kalleinta virhettä + saman teeman tehtävä.

## Kierros 10
- 4.5 Opetustila oli jo Pelaa-sivulla (Varoita ennen virhettä + peru siirto).
- 4.6 Viikkokatsaus: rivi "Pääongelma: sääntö ja virheet / peli".
- 5.1 Haku löytää myös säännöt, oppitunnit, perusteet ja omat pelit vastustajan nimellä.
- 5.2 Pikanäppäimet: F kääntää laudan, välilyönti = Seuraava. Ohjeessa F, Välilyönti, Ctrl K.
- 5.3 Etusivulla "Jatka peliä" (keskeneräinen bottipeli) ja "Jatka avauskurssia" (24 h sisällä). Luetaan suoraan localStoragesta, ettei ensilataus kasva (434 kt).

## Kierros 11
- 6.3 Saavutettavuus: `npm run a11y` (axe-core, 14 sivua, vaalea + tumma) → 0 vakavaa. Laudan nappuloilla nimet ("Valkea ratsu f3"), siirto luetaan ääneen (aria-live), Arvion välilehdet role=tab, edistymispalkeilla nimi, korotusnapit suomeksi.
- 6.4 Virhetilat: tallennustila täynnä → rivi "Selaimen tallennustila on täynnä" + Avaa asetukset (testattu pakottamalla). Tuontivirheessä "Yritä uudelleen". Sivun kaatuminen → "Yritä uudelleen" (lataa uudelleen, korjaa myös vanhentuneet tiedostot päivityksen jälkeen). Moottorin kaatuminen hoidettiin jo (uusi moottori, botti pelaa silti).
- 6.5 Päivitys: uusi versio ei enää vaihdu itsestään. Rivi "Uusi versio on valmis" + Päivitä. Tarkistus, kun sovellus palaa etualalle.
- 3.8 Tavoitteen saavutus: iso luku + onnistumisääni pomon voitosta (3/10 pomoa) ja kaikista perusteista.
- 4.7 Aloittelijan sanasto (data/glossary.ts, 12 sanaa): pisteviivalla alleviivattu sana sääntöjen, perusteiden ja taktiikan oppituntien teksteissä avaa selityksen ja pienen laudan. check-content tarkistaa asemat.
- Jo valmiina: 1.10 (erä-analyysi vain napista), 3.9 (maskable-kuvake, statuspalkin väri seuraa teemaa), 5.4 (Jaa kuvana, Kopioi PGN, vapaalla laudalla Kopioi FEN).
- 5.5 Taukomuistutus jätettiin pois: ilman palvelinta selain ei voi ilmoittaa luotettavasti, kun sovellus on kiinni (iOS vaatii push-palvelimen).

## Kierros 12
- 7.1 `LICENSE` (GPLv3) repoon. Asetukset → Tietoja: lisenssi, lähdekoodi, käytetyt osat (Stockfish GPLv3, chess.js BSD-2, react-chessboard MIT, Lichessin data CC0, nappulat cburnett GPLv2+ / california, maestro, staunty CC BY-NC-SA 4.0, Geist OFL, äänet CC0). Huom: CC BY-NC-SA -nappulat eivät käy maksulliseen versioon; ilmainen + lahjoitukset on kunnossa.
- 7.2 Oma ilme: siirtoluokat uusilla nimillä (Briljantti → Nerokas, Loistava → Löytö, Erinomainen → Tarkka), omat merkit (Paras = maalitaulu, Tarkka = rasti, Hyvä = piste, Teoria = viivat), omat värit, ei liukuvärikiiltoa. Hakutulos: "Ratsu"-nimistä shakkisovellusta ei löytynyt Google Playsta eikä App Storesta.
- 7.4 Asetukset → Tietosuoja: ei analytiikkaa, mitä lähtee laitteelta (pelilistat Chess.comista/Lichessistä, loppupeliasema Lichessin taulukkoon, AI vain napista omalla avaimella, synkronointi omaan Driveen), tietojen poisto.
- 7.5 AI valinnainen: ainoa nappi, joka ei toiminut ilman avainta (Tavoite → Pyydä AI-arvio), näyttää nyt "Lisää AI-avain". Valmentajan chat vastasi jo moottorilla.
- Ensilataus kasvoi kierroksella 11 (434 → 465 kt: tavoitehetken ääni toi laudan koodin mukaan). Ääni ladataan nyt tarvittaessa → 435 kt.

## Kierros 13
- 7.6 Kotisivu osoitteessa /esittely/: otsikko, 3 kuvaa sovelluksesta, "Miksi Ratsu", asennusohjeet iPhonelle ja Androidille, GPLv3- ja tietosuojalinkit. Ei kuulu sovelluksen välimuistiin.
- 7.8 Asetukset → "Tue Ratsua" -rivi on valmiina, mutta piilossa, kunnes `DONATE`-osoite (Settings.tsx) on asetettu. Tarvitaan GitHub Sponsors- tai Ko-fi-tili.
- 7.9 Asetukset → Anna palautetta: avaa GitHub-issuen valmiilla pohjalla (selain, näytön koko, 3 viimeisintä virhettä). Mitään ei lähde ilman käyttäjän omaa lähetystä.
- 7.3 Englanti siirretty: noin 3000 merkkijonoa + 160 kt opetustekstiä. Vaatii erillisen päätöksen.

## Kierros 14
- 7.7 Ohje `docs/SOVELLUSKAUPAT.md`: Google Play TWA:na (Bubblewrap) ja App Store Capacitorilla. Tilejä ei luotu (25 $ Play, 99 $/v Apple). Esteenä Androidille: `assetlinks.json` vaatii domainin juuren, joten tarvitaan `victorhollo.github.io`-repo tai oma domain.

## Kierros 15 (lisäkierros: Ratsu on pääosin tietokoneelle)
- Mitattu 1366×768, 1675×1040 ja 1920×1080. 1366:ssa kaikki mahtui (lauta näkyy kokonaan). 1920:ssa sisältö oli vasemmassa reunassa ja oikealle jäi jopa 900 px tyhjää.
- ≥1400 px: sivu on vapaan alueen keskellä. Lauta-asettelut enintään 1424 px, ettei sivupalsta veny tyhjäksi.
- Asetukset kahdessa sarakkeessa ≥1400 px (3128 → 2055 px korkea).
- Hiiren vihjeet: kuvakenapit näyttävät nimensä, ja nappien ja valikon linkkien vihjeessä näkyy pikanäppäin (esim. "Taktiikka (K)", "Käännä lauta (F)", "Edellinen siirto (←)").
- Uudet näppäimet: V = vihje tehtävässä, R = Kertaus, E = Tilastot.

## Englanti (päätetty 2026-12-12)
Kierrokset: E1 pohja · E2 käyttöliittymä · E3 selitykset (moottori, valmentaja, säännöt) · E4 opetussisältö · E5 viimeistely (päivämäärät, AI englanniksi, kotisivu, oletuskieli selaimen mukaan, `EN_READY = true`).

### E1 Pohja
- `src/lib/i18n.ts`: suomi on lähdekieli. Teksti kääritään `T('…')` tai `T\`${n} tehtävää\``, ja englanti tulee tiedostosta `src/i18n/en.json` (suomi → englanti). Puuttuva käännös näyttää suomen. `tr(data)` kääntää kaikki tekstit opetusdatasta.
- Sanakirja ladataan ennen sovelluksen moduuleja (main.tsx lataa App:n vasta sen jälkeen), vain englanninkielisille. Kielen vaihto lataa sivun uudelleen.
- Kertakäyttöinen koodimuokkaus kääri JSX:n näkyvät tekstit (~1700 kohtaa). Suomenkielinen teksti tarkistettiin 26 sivulla merkki merkiltä samaksi kuin ennen.
- `node scripts/i18n.mjs` (osa `npm test`): käännettävien määrä, puuttuvat (`--missing` → .tmp/i18n-missing.json), käärimättömät (`--find`).
- Kielivalinta Asetuksissa piilossa, kunnes `EN_READY = true`. Testaus: `localStorage['ratsu.lang'] = 'en'`.

### E2 Käyttöliittymä (valmis 2026-12-12)
- Kaikki 1517 käyttöliittymätekstiä käännetty (`src/i18n/en.json`). Termit: Today, Games, Analyze, Practice, Review, Coach, Puzzle(s), Puzzle rush, Puzzle rating, Principles, Road to Master, Woodpecker, White/Black, Classic, Basics, Endgames, Repertoire, Stats. Amerikanenglanti.
- Lauseet, joissa sanat vaihtavat paikkaa, on jaettu kokonaisiksi lauseiksi (esim. `1 virhe…` / `${n} virhettä…`), jotta englanti ei rakennu suomen sanajärjestyksellä.
- `scripts/i18n-lex.mjs` korjattu: löytää nyt myös `T()`-kutsut template-lausekkeiden sisältä ja `/>`-tagin jälkeen (ennen jäi ~40 pois), ja lopussa oleva tunniste ei enää jumita.
- Suomi tarkistettu 26 sivulla merkki merkiltä samaksi kuin ennen.
- Jäljellä suomeksi englanninkielisessä tilassa: siirtojen luokat, valmentajan ja päivän suunnitelman selitykset, säännöt, avausten nimet datasta, kampanjan alueet, perusteiden oppitunnit (E3–E4) sekä päivämäärät ja desimaalipilkku (E5).

## Jatko (ensin nimellä "Yllätys"): avaus jatkuu linjan jälkeen (valmis 2026-12-22)
- Avauskurssin neljäs tapa: vastustaja poikkeaa linjasta (tai linja päättyy) ja käyttäjä etsii itse 8 siirtoa, jotka Stockfish arvioi ja selittää. Virhe perutaan, toisesta virheestä tulee nuoli.
- `src/lib/surprise.ts` (poikkeaman valinta, arvio), `src/components/SurpriseTrainer.tsx`, `BoardWave.tsx` (laudan aalto). Linjan lopussa nappi "Jatka tästä eteenpäin".
- Avauskurssien päälinjat pidennetty (58 linjaa, 10–15 omaa siirtoa, ennen 7–9). Uudet siirrot tarkistettu Stockfishillä (syvyys 16). Myös gambiittikurssit pidennetty (78 linjaa, sama tarkistus); valmiiksi pitkät ja voittoon päättyvät ansat jätettiin ennalleen.
- Selaintestit: `~/.cache/ratsu-work/fix/surprise.mjs <kansio>` (koko harjoitus) ja `surprise2.mjs` (linjan loppu, väärä siirto).
