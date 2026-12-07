# Ratsun tyyli

Lähtökohta: viisi Victorin valitsemaa kuvaa (joulukuu 2026). Niistä on otettu tunnelma, ei sisältöä.

**Tunnelma:** rauhallinen, lämmin, näyttelytilamainen. Vaaleaa tilaa, isot kevyet otsikot, yksi esine kerrallaan esillä.

## Kirjasin
Geist. Neljä kokoa: 14 px (`--s`), 17,5 px (`--m`), 24 px (`--l`), otsikko 40–64 px (`--xl`). Kaksi painoa: 400 ja 500.
Otsikot kevyitä ja tiiviitä (välistys −0,045 em). Kaksisävyinen otsikko: ensin musta, sitten harmaa.

## Värit
| Muuttuja | Arvo | Tehtävä |
|---|---|---|
| `--bg` | #EEEBE7 | sivu |
| `--card` | #FFFFFF | kortti |
| `--card2`, `--card3` | #F5F2EE, #E9E4DE | upotus, urat |
| `--text` | #171615 | teksti, mustat kortit, päänapit |
| `--muted` | #69635D | toissijainen teksti |
| `--accent` | #E9501F | vain "nyt / seuraava siirto" |
| `--good`, `--bad`, `--warn` | vihreä, punainen, kulta | vain dataa |

`.dark` kääntää samat muuttujat mustalle kortille. Yksi musta kortti näkymää kohti.

## Muodot
Kortit 24 px (puhelin) ja 28 px (tietokone), upotukset 16 px, napit pillereitä. Välit 4, 8, 12, 16, 24, 32, 48.

## Yksi outo teko
3D-nappula. Etusivulla se on aina kokonaan laatikkonsa sisällä (laatoissa keskellä, jalusta tekstin yläpuolella; isossa
kuvassa ratsu ja sotilas näkyvät kokonaisina kaikilla leveyksillä). Muilla sivuilla se seisoo ensimmäisen kortin yläreunalla.
Nappulaa ei koskaan leikata. Alueilla on omat nappulansa:
kuningas = valmentaja, ratsu = taktiikka, sotilaat = avaukset, tornit = pelaaminen, kaatunut kuningas = virheet,
portaat = tavoite, kuningatar = analyysi. Nappulamallit: Poly Haven "Chess Set" (Riley Queen), renderöity itse.

## Ei koskaan
Varjoja korteissa, liukuvärejä, värillisiä ikonilaattoja, sinisiä linkkejä, emojeita, paksuja fontteja.
