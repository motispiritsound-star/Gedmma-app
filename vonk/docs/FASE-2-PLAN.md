# Fase 2 — Functioneel en technisch plan

Werknaam **Vonk**. Hoort bij [FASE-1-STRATEGIE.md](FASE-1-STRATEGIE.md).

Dit plan beschrijft precies wat in fase 3 is gebouwd. Waar iets *niet* is
gebouwd, staat dat erbij — zie §9.

---

## 1. Gebruikersreizen

### Reis 1 — Een kind van tien wil iets weten over vulkanen (de hoofdreis)

1. Komt op de homepage. Ziet vier categorieën en een handvol uitgelichte
   video's. **Geen feed, geen "voor jou aanbevolen", geen automatisch
   startende video.**
2. Kiest **Natuur, dieren en milieu**. Ziet een overzicht met per video: titel,
   duur, leeftijd, en één regel over wat je leert.
3. Kiest een video. Ziet eerst de pagina, niet een afspelende video: titel, duur,
   wat je gaat leren, wie het heeft gemaakt. **Drukt zelf op spelen.**
4. Kijkt. Aan het eind: een rustig scherm met drie keuzes — opnieuw kijken, terug
   naar de categorie, of de reflectievragen openen. **Geen aftellende volgende
   video.**
5. Onder de video staan twee of drie vragen om over na te denken, en één
   suggestie voor iets buiten het scherm.

Het ontwerpprincipe van deze reis: **elke overgang is een keuze van het kind.**
Er is geen enkel punt waar het systeem beslist wat er daarna gebeurt.

### Reis 2 — Een ouder wil weten of dit te vertrouwen is

1. Komt binnen via de homepage of direct op `/ouders`.
2. Leest in vijf regels wat het platform wel en niet doet. Daaronder: **hoe de
   redactie selecteert** — de elf beoordelingspunten, zichtbaar, niet in een
   pdf.
3. Stelt leeftijdscategorie in en zet eventueel onderwerpen uit.
4. Zet eventueel een pauzeherinnering aan.
5. Ziet per video wie de maker is en onder welke licentie het materiaal er staat.
6. Kan elke video melden, met één klik vanaf de videopagina.

### Reis 3 — Een redacteur voegt een video toe (de werkreis)

1. Meldt zich aan op `/redactie`.
2. **Voorstellen**: titel, bron-URL, maker, duur, categorie, leeftijd. Status
   wordt `concept`.
3. **Rechtencontrole**: model (A, B of D), licentie, rechthebbende,
   naamsvermelding, gebied, talen, looptijd, en de vier controles op materiaal
   van derden (muziek, beeld, portret, archief — elk ja/nee/onbekend). Status
   `rechtencontrole`.
4. **Inhoudelijke beoordeling**: de elf punten. Status
   `inhoudelijke_beoordeling`.
5. **Goedkeuren** → `goedgekeurd`. **Publiceren** → `gepubliceerd`.
6. Bij elke stap toont het systeem **wat publicatie nu nog blokkeert**, met de
   reden per punt. De publiceerknop is pas bruikbaar als die lijst leeg is.
7. Een melding komt binnen → redacteur kan direct `tijdelijk_verborgen` zetten
   en onderzoeken.

### Reis 4 — Rechten lopen af (de reis die niemand plant)

Een video met een einddatum verdwijnt **op de dag na de einddatum automatisch
uit het publieke aanbod**, zonder dat er een taak hoeft te draaien. Dat is geen
schoonmaakklus maar een eigenschap van de leesfunctie: zichtbaarheid wordt bij
elke opvraging opnieuw berekend. Zo kan een vergeten cron-job nooit leiden tot
een video die er niet meer mag staan.

---

## 2. Schermen

| Scherm | Pad | Kern |
|---|---|---|
| Home | `/` | Rustige introductie, vier categorieën, enkele uitgelichte video's |
| Categorie | `/categorie/:slug` | Overzicht, filter op leeftijd, sortering op duur |
| Videopagina | `/video/:slug` | Speler (niet automatisch startend), wat je leert, maker en licentie, reflectievragen, meldknop |
| Missie | `/missie` | Wat we doen en wat we niet beloven |
| Mediawijs | `/mediawijs` | Zeven onderwerpen over online bewustwording, met bronnen |
| Ouders | `/ouders` | Instellingen, uitleg redactie, pauzeherinnering, privacy |
| Melden | `/melden` | Meldformulier (content én rechten), ook zonder account |
| Redactie — overzicht | `/redactie` | Alle video's per status, met blokkades zichtbaar |
| Redactie — video | `/redactie/video/:id` | Rechten, beoordeling, statusovergangen |
| Redactie — meldingen | `/redactie/meldingen` | Binnengekomen meldingen, afhandelen |

---

## 3. Redactieworkflow en statussen

```
concept ──► rechtencontrole ──► inhoudelijke_beoordeling ──► goedgekeurd ──► gepubliceerd
   │               │                      │                      │              │
   └───────────────┴──────────────────────┴──────► afgewezen ◄────┘              │
                                                                                 │
                       tijdelijk_verborgen ◄────────────────────────────────────┘
                                  │                                              │
                                  └──────────► gepubliceerd ◄────────────────────┘

rechten_verlopen  ◄── wordt bij het lezen bepaald, niet handmatig gezet
```

Regels die de code afdwingt (niet de afspraak):

- Overgangen die niet in het schema staan, worden geweigerd.
- `gepubliceerd` is alleen bereikbaar vanuit `goedgekeurd` of
  `tijdelijk_verborgen`.
- Elke overgang schrijft een regel in het logboek van de video: wie, wanneer,
  van welke status naar welke, met reden.
- **KI mag voorbereiden, niet publiceren.** Er is geen enkele route in de code
  waarlangs een video zonder menselijke beoordelaar (`beoordelaar` gevuld) de
  status `gepubliceerd` kan bereiken.

### De publicatiepoort

Dit is het belangrijkste onderdeel van het hele systeem. Eén functie,
`mogelijkePublicatie(video, vandaag)`, geeft een lijst blokkades terug. Leeg =
mag. De publieke site vraagt nooit zelf om video's; hij vraagt om
*zichtbare* video's, en die functie past dezelfde poort toe.

| # | Blokkade | Reden |
|---|---|---|
| 1 | Geen beoordelaar of beoordelingsdatum | Publicatie is nooit volautomatisch |
| 2 | Rechten nog niet ingegaan, of einddatum verstreken | Geen materiaal zonder geldig recht |
| 3 | Eén van de vier derdencontroles staat op `onbekend` | Bij twijfel niet publiceren |
| 4 | Commercieel gebruik niet toegestaan | Een NC-licentie botst met een abonnement |
| 5 | Duur onder de ondergrens voor de leeftijdsgroep | Redactionele keuze, §3 fase 1 |
| 6 | CC BY of CC BY-SA zonder naamsvermeldingstekst | Licentievoorwaarde |
| 7 | Eigen ondertiteling bij CC BY-SA zonder ShareAlike op die ondertiteling | Bewerking erft de licentie |
| 8 | Beoordeling zegt: niet passend bij de leeftijd | — |
| 9 | Herbeoordelingsdatum verstreken | Periodieke herbeoordeling is een eis |
| 10 | Geen videobestand | — |

`derden: 'onbekend'` is daarbij het belangrijkste veld in het datamodel. De
makkelijke fout is een vinkje "rechten gecontroleerd". Dit model dwingt per
soort materiaal een antwoord af, en kent "weet ik niet" als expliciete,
blokkerende waarde.

---

## 4. Datamodel

```
Video
  id, slug, titel, beschrijving, watJeLeert[]
  duurSeconden, taal, categorieId, leeftijdsgroep
  bestand (pad of stream-id), poster
  ondertitels[]  { taal, soort: 'origineel'|'eigen', licentie }
  maker          { naam, url? }
  rechten        → Rechten
  beoordeling    → Beoordeling | null
  reflectievragen[], offlineSuggestie
  status, logboek[]
  demo: boolean          ← markeert niet-echte content

Rechten
  model: 'A-direct' | 'B-open' | 'D-eigen'       ← 'C-embed' bestaat niet in het type
  licentie: 'CC-BY-4.0' | 'CC-BY-SA-4.0' | 'CC0-1.0' | 'maatwerk' | 'eigen'
  licentieUrl?, rechthebbende, naamsvermelding?, herkomstUrl?
  gebieden[], talen[]
  ingangsdatum, einddatum | null
  derden         { muziek, beeld, portret, archief } : 'ja'|'nee'|'onbekend'
  commercieelToegestaan, bewerkenToegestaan, ondertitelenToegestaan
  overeenkomstRef?, vrijwaring

Beoordeling
  beoordelaar, datum, herbeoordelenOp
  educatieveWaarde 1–5, betrouwbaarheid 1–5, actueelTot?
  leeftijdPassend, taalHelder, duurPassend
  gevoeligheden[], commercieleBeinvloeding, inclusiviteitOpmerking
  ondertiteling, toegankelijkheidOpmerking, opmerkingen

Melding
  id, videoId | null, soort: 'inhoud'|'rechten'|'techniek'|'anders'
  bericht, email?, aangemaakt, status: 'nieuw'|'in_behandeling'|'afgehandeld'
  behandeling?

Ouderinstelling   (één per browser, lokaal — geen account in de MVP)
  leeftijdsgroep, uitgezetteCategorieen[], pauzeherinneringMinuten | null
```

Dat `'C-embed'` niet in het type `model` voorkomt, is geen vergetelheid. De
strategie uit fase 1 staat zo in de typecontrole: een poging om later een
YouTube-insluiting toe te voegen, geeft een compileerfout en dwingt een bewust
besluit in plaats van een stille uitbreiding.

**Ouderinstellingen staan in de MVP in de browser (`localStorage`), niet op de
server.** Geen account, geen persoonsgegevens, niets om te lekken. Dat is de
privacykeuze uit fase 1 in zijn eenvoudigste vorm.

---

## 5. Technische architectuur

| Laag | Keuze | Afweging |
|---|---|---|
| Front-end | **React 19 + TypeScript + Vite** | Zelfde stack als `darija-kids` in deze repository: één minder ding om te leren, en bekende bouwopdrachten |
| Styling | **Tailwind CSS v4** | Snel, en dwingt consistente afstanden en contrasten; geen apart designsysteem nodig voor een MVP |
| Routering | **react-router-dom** | Standaard, bekend |
| Back-end | **API als Vite-plugin in TypeScript** (`configureServer` / `configurePreviewServer`) | Hierdoor is er **één proces, één poort, één opdracht** — en deelt de API letterlijk dezelfde domeinmodules als de front-end. Geen tweede terminal, geen proxy, geen `&&` (zie `CLAUDE.md`: PowerShell 5.1) |
| Opslag | **JSON-bestand met atomair schrijven** | Geen database te installeren, geen Docker, geen native modules die op Windows moeten compileren. Voor een MVP met tientallen video's volstaat het; §9 zegt wat er voor productie moet komen |
| Authenticatie | Wachtwoord uit omgevingsvariabele + `httpOnly`-sessiecookie voor `/redactie` | Demonstreert het patroon. **Niet productierijp** — zie §9 |
| Video | Lokaal bestand in de demo; **Cloudflare Stream** als voorgenomen leverancier | Prijs per minuut is voorspelbaar; signed URLs mogelijk; EU-regio instelbaar |
| Statistiek | Alleen geaggregeerde tellingen, geen gebruikersidentificatie, geen cookies | Fase 1 §7 |
| Toegankelijkheid | WCAG 2.2 AA als richtlijn; semantische HTML, focus zichtbaar, `prefers-reduced-motion`, contrast gecontroleerd | Fase 1 §7 |
| Meertaligheid | Teksten in `src/teksten.ts`, gescheiden van de componenten | Tweede taal is later werk, geen verbouwing |
| Merknaam | `src/merk.ts`, één plek | Naamswijziging na merkenonderzoek is één regel |

### Waarom geen Postgres in de MVP

Buurklus in deze repository gebruikt Fastify + Prisma + PostgreSQL, en dat is
daar de juiste keuze: daar wordt geld geteld en uniciteit van KvK-nummers door de
database afgedwongen. Hier is dat niet zo. Wat hier beschermd moet worden is
**één beslissing** — mag deze video zichtbaar zijn — en die hoort in de
domeinlaag met tests, niet in een databaseconstraint. Een database installeren
voor twaalf demovideo's kost een avond aan opzet en levert niets dat de
publicatiepoort niet beter doet. Voor productie is Postgres wél het advies
(§9), en het datamodel is er al op gebouwd.

---

## 6. Beveiliging en privacy in de bouw

- Geen derde partijen in de pagina: geen fonts van een CDN, geen analytics, geen
  ingesloten spelers. Een pagina openen neemt met niemand contact op.
- Geen cookies behalve de sessiecookie van de redactie (`httpOnly`, `SameSite=Strict`).
- Geen persoonsgegevens van kinderen; geen kijkhistorie; ouderinstellingen in de browser.
- Meldformulier: e-mailadres optioneel, en de tekst erbij legt uit waarom je het
  mag weglaten.
- Redactieroutes staan achter een sessie; elke schrijfactie wordt gelogd met
  gebruiker en tijd.
- Ongoedgekeurde content is niet alleen onzichtbaar in de interface: de publieke
  API geeft hem niet terug. Er is één functie die bepaalt wat publiek is.
- `Content-Security-Policy` en de bijbehorende headers worden door de API gezet.

---

## 7. Fasering

| Fase | Inhoud | Afhankelijk van |
|---|---|---|
| **0 — nu gebouwd** | Lokale demo: publieke site, redactie- en rechtenworkflow, publicatiepoort, demovideo's, tests | — |
| **1 — eerste echte content** | 20 video's met gecontroleerde open licenties; ondertiteling; redactie meten | Rechtencontrole per video; dit is de echte test van het plan |
| **2 — publieke bèta** | Postgres, echte authenticatie, Cloudflare Stream, domein, privacyverklaring, Mediawet-registratie indien nodig | Juristcheck, verwerkersovereenkomsten, merkenonderzoek |
| **3 — abonnement** | Betaalprovider, gezinsabonnement, model A-deals | Minimaal één ondertekende licentie; consumentenrechtelijke teksten |
| **4 — groei** | Meer categorieën, 13–17 en 6–8, eigen producties, scholen | Betalende gezinnen |

### Inschatting (aanname, geen offerte)

| Onderdeel | Doorlooptijd | Kosten |
|---|---|---|
| Fase 1 (content) | 4–6 weken | € 4.000–8.000 redactie |
| Fase 2 (bèta) | 3–5 weken bouw | € 2.000–6.000 juridisch, € 40–120/mnd techniek |
| Fase 3 (abonnement) | 2–4 weken | betaalprovider ± 1,5% + € 0,25 per transactie |

Kritieke afhankelijkheden, in deze volgorde: **content met rechten** →
**juristcheck Mediawet en AVG** → **merkenonderzoek** → betaalprovider.

---

## 8. Wat nadrukkelijk buiten de MVP valt

Kinderprofielen · kijkhistorie en ouderrapportage · quizzen met scores, streaks
of badges · zoeken in volledige tekst · aanbevelingen · meertaligheid ·
scholenomgeving met SSO · app in de stores · betaalfunctionaliteit · reacties,
chat of uploads door gebruikers · YouTube-insluiting (zie fase 1 §6) ·
audiodescriptie · offline kijken.

Toegelicht in fase 1 §11.

---

## 9. Wat in de gebouwde versie ontbreekt, en vóór productie geregeld moet worden

Dit staat ook in de `README.md` van het project, zodat het niet alleen in een
document staat dat niemand opent.

1. **Opslag.** JSON-bestand, één proces. Voor productie: PostgreSQL met
   migraties. Het datamodel is er op gebouwd.
2. **Authenticatie redactie.** Nu één wachtwoord uit een omgevingsvariabele.
   Voor productie: accounts per redacteur, tweede factor, rollen
   (voorsteller / rechtencontroleur / eindredacteur), en een
   wachtwoordherstelproces.
3. **Video.** Nu één lokaal demobestand. Voor productie: Cloudflare Stream of
   gelijkwaardig, met signed URLs en EU-regio.
4. **Echte content en echte rechten.** Alles in de demo is verzonnen en
   gemarkeerd als demo. Er zijn **geen echte licenties, partners of makers** in
   dit systeem.
5. **Juridische teksten.** Privacyverklaring, gebruiksvoorwaarden en
   cookieverklaring ontbreken; die horen door een jurist te worden opgesteld.
6. **Mediawet-registratie** bij het Commissariaat voor de Media, indien van
   toepassing (fase 1 §7).
7. **Toegankelijkheidstoets.** WCAG 2.2 AA is als richtlijn gebruikt en met de
   hand gecontroleerd op contrast, focus en toetsenbordgebruik. Een echte
   audit, inclusief schermlezers, is niet uitgevoerd.
8. **Back-ups en herstel.** Niet ingericht.
9. **Foutmonitoring en logbewaring** met bewaartermijn. Niet ingericht.
10. **Een tweede paar ogen op de publicatiepoort.** De regels zijn getest, maar
    getest tegen mijn eigen aannames over wat er mag.
