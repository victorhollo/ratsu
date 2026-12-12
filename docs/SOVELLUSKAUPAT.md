# Ratsu sovelluskauppoihin (7.7)

Tämä on ohje. Mitään tiliä ei ole luotu. Molemmat kaupat vaativat Victorin oman tilin ja maksun.

## Android: Google Play (TWA)

Trusted Web Activity näyttää nykyisen verkkosovelluksen ilman selaimen palkkeja. Sama koodi, ei erillistä ylläpitoa.

1. Play Console -tili: 25 $ kerran. Uudet henkilötilit tarvitsevat 12 testaajaa 14 päivän ajan ennen julkaisua.
2. **Domain-ongelma:** Digital Asset Links -tiedoston on oltava osoitteessa `https://<domain>/.well-known/assetlinks.json`. Projektisivu `victorhollo.github.io/ratsu/` ei voi sijoittaa sitä juureen. Vaihtoehdot:
   - repo `victorhollo/victorhollo.github.io`, jossa vain `.well-known/assetlinks.json` (ilmainen), tai
   - oma domain (esim. ratsu.fi) GitHub Pagesiin.
3. Bubblewrap (vaatii JDK:n ja Android SDK:n, asentaa ne itse):
   ```
   npm i -g @bubblewrap/cli
   bubblewrap init --manifest https://victorhollo.github.io/ratsu/manifest.webmanifest
   bubblewrap build
   ```
   Paketin nimi esim. `fi.ratsu.app`. Allekirjoitusavain (`android.keystore`) talteen; sitä ei saa hukata eikä viedä repoon.
4. `bubblewrap fingerprint` → SHA-256 → `assetlinks.json` kohdan 2 paikkaan. Play App Signing antaa toisen sormenjäljen: lisää molemmat.
5. Lataa `app-release-bundle.aab` Play Consoleen, sisäinen testi ensin.

Kaupan sivulle tarvitaan: kuvake 512 px (`public/icon-512.png`), kuvakaappaukset (kuten `public/esittely/`), tietosuojalinkki (`#/tietosuoja`), sisältöluokitus, Data safety -lomake: "ei kerää tietoja".

## iPhone: App Store (Capacitor)

1. Apple Developer: 99 $/vuosi. Vaatii Macin ja Xcoden (Mac on vain iOS-työhön, se käy).
2. `npm i @capacitor/core @capacitor/ios && npx cap init Ratsu fi.ratsu.app --web-dir dist && npx cap add ios`
3. `npm run build && npx cap sync ios && npx cap open ios` → Xcode: allekirjoitus, TestFlight.
4. Apple hylkää usein "pelkän verkkosivun kääreen" (ohje 4.2). Ratsu toimii ilman nettiä ja moottori pyörii laitteessa, mikä auttaa; perustele se arvioijalle.
5. Huomio: palvelutyöntekijä ei toimi Capacitorissa, tiedostot tulevat paketista. Päivitykset vaativat uuden version kauppaan.

## Ennen kumpaakaan

- Lisenssit kunnossa (7.1). CC BY-NC-SA -nappulasarjat eivät käy, jos sovellus olisi maksullinen; ilmaisena käy.
- Lahjoituslinkki: Apple ei salli ulkoista maksulinkkiä iOS-sovelluksessa joissain maissa. Piilota `DONATE`-rivi iOS-versiosta.
