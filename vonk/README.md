# Vonk (werknaam)

Een rustig, redactioneel samengesteld videoplatform met langere educatieve
video's voor kinderen en jongeren. Dit is een **lokale demo**, geen werkende
dienst: er staan geen echte video's, makers of licenties in.

- [docs/FASE-1-STRATEGIE.md](docs/FASE-1-STRATEGIE.md) — onderzoek, contentmodellen, privacy, naam, verdienmodel, MVP-advies
- [docs/FASE-2-PLAN.md](docs/FASE-2-PLAN.md) — gebruikersreizen, datamodel, architectuur, fasering

---

## Starten

Je hebt Node 20 of nieuwer nodig. Verder niets: geen database, geen Docker,
geen ffmpeg.

Eén regel, die zelf de projectmap opzoekt en overal werkt:

```powershell
$p = (Get-ChildItem $HOME -Recurse -Depth 6 -Filter vonk -Directory -ErrorAction SilentlyContinue | Where-Object { Test-Path (Join-Path $_.FullName 'package.json') } | Select-Object -First 1).FullName; if ($p) { npm --prefix $p install } else { "vonk niet gevonden onder $HOME" }
```

```powershell
$p = (Get-ChildItem $HOME -Recurse -Depth 6 -Filter vonk -Directory -ErrorAction SilentlyContinue | Where-Object { Test-Path (Join-Path $_.FullName 'package.json') } | Select-Object -First 1).FullName; if ($p) { npm --prefix $p run dev } else { "vonk niet gevonden onder $HOME" }
```

Daarna staat de site op **http://localhost:4320**.

Weet je het pad al, dan is het korter:

```powershell
npm --prefix C:\pad\naar\vonk install
```

```powershell
npm --prefix C:\pad\naar\vonk run dev
```

Eén opdracht start zowel de website als de API: die draaien in hetzelfde
proces op dezelfde poort. Er is geen tweede venster nodig.

### Alles controleren in één opdracht

```powershell
npm --prefix C:\pad\naar\vonk run controle
```

Dat doet de typecontrole, draait de tests en bouwt de site. Eén opdracht,
omdat PowerShell 5.1 `&&` niet kent.

### Bij de redactie komen

Ga naar **http://localhost:4320/redactie**. Het wachtwoord is
`demo-redactie`, tenzij je `VONK_REDACTIE_WACHTWOORD` hebt gezet.

---

## Wat je kunt proberen

| Wat | Waar | Wat je ziet |
|---|---|---|
| De hoofdreis | `/` → een onderwerp → een video | Geen autoplay; aan het eind een rustig scherm met drie keuzes en verder niets |
| Een video die er niet meer is | `/video/de-scheepswerf-van-1650` | 404, omdat de rechten op 15 november 2026 zijn verlopen — zonder dat er een opruimtaak draait |
| Goedgekeurd is niet zichtbaar | `/video/de-machine-die-geluid-zichtbaar-maakt` | 404: de video is goedgekeurd maar niet gepubliceerd |
| Waarom iets niet online kan | `/redactie` → *Reclame die niet op reclame lijkt* | Drie blokkades, met per stuk wat er moet gebeuren |
| Publiceren dat wordt geweigerd | `/redactie/video/v-reclame` | De publiceerknop is er niet; de server weigert het ook als je het alsnog probeert |
| Een nieuwe video | `/redactie` → *Video voorstellen* | Begint als concept met alles op 'onbekend', dus kan nooit per ongeluk online |
| De ouderinstellingen | `/ouders` | Een rekenvraag als drempel, daarna leeftijd, onderwerpen en pauzeherinnering |
| Een melding | `/melden` → `/redactie/meldingen` | Melding binnen, video met één klik tijdelijk te verbergen |

Wil je terug naar de begintoestand: verwijder `server/data/catalogus.json`.
Dat bestand wordt bij de eerstvolgende start opnieuw aangemaakt met de
demodata.

---

## Hoe het in elkaar zit

```
src/
  merk.ts            De naam, op één plek (nog geen merkenonderzoek gedaan)
  domein/            De regels. Hier zit het product in.
    types.ts         Datamodel. 'C-embed' bestaat hier met opzet niet.
    poort.ts         De publicatiepoort — het belangrijkste bestand
    status.ts        Statusmachine
    licenties.ts     Toegestane licenties; NC wordt geweigerd
    leeftijden.ts    Leeftijdsgroepen en de minimumduur per groep
  ui/                Bouwstenen en de speler
  paginas/           De schermen
  data/demo.ts       Twaalf verzonnen video's
server/
  api.ts             De API, draait mee in Vite
  opslag.ts          JSON-bestand met atomair schrijven
```

### De publicatiepoort

`src/domein/poort.ts` is de kern. Eén functie geeft terug waarom een video
níet online mag; is die lijst leeg, dan mag het. De publieke API vraagt nooit
om 'video's' maar altijd om *zichtbare* video's, en die functie past dezelfde
poort toe.

Twee eigenschappen zijn met opzet zo:

1. **Zichtbaarheid wordt bij elke opvraging opnieuw berekend.** Er is geen
   opgeslagen vlag en geen opruimtaak. Een vergeten cron-job kan dus nooit
   leiden tot een video die er niet meer mag staan.
2. **'Weet ik niet' blokkeert.** Per soort materiaal van derden — muziek,
   beeld, portret, archief — moet een antwoord komen. Bij twijfel gaat er
   niets online.

---

## Wat werkt

- Publieke site: home, categorie, videopagina, missie, mediawijsheid, ouders, melden
- Speler zonder autoplay, met een eindscherm dat niets start
- Optionele pauzeherinnering, die alleen in de browser telt
- Redactie: video voorstellen, rechten vastleggen, beoordelen, statusovergangen, logboek
- Publicatiepoort met tien blokkaderegels, afgedwongen in de interface **en** op de server
- Meldingen aannemen en afhandelen, video met één klik tijdelijk verbergen
- Ouderinstellingen in de browser; geen account, geen gegevens van kinderen
- 125 tests: domeinregels, statusmachine, licenties, datums, kleurcontrast, en de API van buitenaf
- Geen derde partijen in de pagina; CSP en de bijbehorende headers worden gezet

## Wat nog ontbreekt

Dit hoort ook in [docs/FASE-2-PLAN.md](docs/FASE-2-PLAN.md) §9 thuis, maar het
is te belangrijk om alleen daar te staan.

1. **Opslag.** Eén JSON-bestand, één proces. Voor productie: PostgreSQL met migraties.
2. **Authenticatie.** Eén wachtwoord uit een omgevingsvariabele; sessies staan
   in het geheugen en verdwijnen bij een herstart. Voor productie: accounts per
   redacteur, tweede factor, en rollen (voorsteller, rechtencontroleur,
   eindredacteur).
3. **Video.** Eén lokaal democlipje van twaalf seconden. Voor productie:
   Cloudflare Stream of gelijkwaardig, met signed URLs en de regio op Europa.
4. **Echte content en echte rechten.** Alles is verzonnen en gemarkeerd als
   demo. Er zijn geen echte licenties, partners of makers.
5. **Juridische teksten.** Privacyverklaring, gebruiksvoorwaarden en
   cookieverklaring ontbreken. Die horen door een jurist te worden opgesteld.
6. **Mediawet-registratie** bij het Commissariaat voor de Media, als de dienst
   daaronder valt. Dat is de belangrijkste openstaande juridische vraag.
7. **Toegankelijkheidstoets.** WCAG 2.2 AA is als richtlijn gebruikt; contrast
   is narekenbaar vastgelegd in tests, en focus en toetsenbordgebruik zijn met
   de hand nagelopen. Een echte audit met schermlezers is niet gedaan.
8. **Back-ups, herstel, foutmonitoring en logbewaring.** Niet ingericht.
9. **Donkere modus.** Niet gebouwd.
10. **Een tweede paar ogen op de publicatiepoort.** De regels zijn getest,
    maar tegen mijn eigen aannames over wat er mag.

---

## Scripts

| Opdracht | Wat het doet |
|---|---|
| `npm run dev` | Website én API op http://localhost:4320 |
| `npm run controle` | Typecontrole, tests en bouw in één keer |
| `npm test` | Alleen de tests |
| `npm run build` | Bouwt naar `dist/` |
| `npm run preview` | Serveert de gebouwde site, mét API |
| `npm run schermafdrukken` | Schermafdrukken van alle pagina's, breed en op telefoonformaat, en meldt fouten uit de console van de browser. Draai eerst `npm run dev` in een ander venster. |
| `npm run democlip` | Maakt de democlip opnieuw. Alleen nodig als je hem wilt vernieuwen; het bestand staat ingecheckt. Vereist ffmpeg. |
