# Suunnitelman edistyminen

Päivitä tämä jokaisen osan jälkeen. Seuraava istunto jatkaa tästä.
Julkaisu: `~/.cache/ratsu-work/publish.sh "viesti"` (testit + build + main + gh-pages).
Dev-palvelin testeille: `VITE_GOOGLE_CLIENT_ID=test npx vite --port 5199` (sammuta `fuser -k 5199/tcp`, ei pkill).

| Kierros | Tila |
|---|---|
| 1 Pohja | valmis 2026-12-10 |
| 2 Kertaus + virhepankki | seuraavaksi |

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
