# Google Play, van account tot publicatie

> **Let op zodra de trechtermeting aangaat.** Dit bestand beschrijft een app
> die niets verzamelt, en dat is waar zolang `TELLEN` in
> `src/engine/telbesluit.ts` op `false` staat. Gaat die regel om, dan moet wat
> hier staat mee -- de volledige lijst van wat er dan verandert, en waarom het
> niet achteraf kan, staat in dat bestand.

Eén lijst, in de volgorde waarin de Play Console hem afdwingt. Elk blok zegt
waar je moet zijn, wat je invult en waarom het zo moet — zodat je niet hoeft te
gokken als een scherm er net iets anders uitziet.

De Play Console verandert regelmatig van menunamen. Waar hieronder een pad
staat als **Monetisatie → Producten → Abonnementen**, zoek dan op het laatste
woord als het middelste stuk anders heet.

---

## 0. Wat je bij de hand wilt hebben

| | |
|---|---|
| Account | Google Play Console, betaald (€ 22 eenmalig) |
| Bedrijf | Venship, KvK 77780868, btw NL003000506B28 |
| Contact | info@darijaforkids.eu · +31 6 29479436 |
| Adres | Torenlaan 5 B, 1402 AT Bussum |
| Privacy-URL | https://darijaforkids.eu/privacy |
| Voorwaarden | https://darijaforkids.eu/voorwaarden |
| Pakketnaam | `app.darijaforkids.learn` |
| Teksten en beelden | `store/play-pakket/` — per taal een map |
| Machine | Een laptop met Android Studio |

Het pakket met teksten en schermafbeeldingen maak je opnieuw met
`npm run playpakket`. Lees eerst `store/play-pakket/LEES-DIT-EERST.txt`.

---

## 1. Verificatie afronden

Zolang de verificatie loopt, blokkeert de console het aanmaken van een app
volledig. Niet de helft, alles.

**Het account staat goed.** Bovenaan de console staat *Organization account*,
account-ID `4661006956999186517`. Dat is de belangrijkste van deze bladzijde en
hij is af: een **particulier** account moet vóór publicatie een gesloten test
draaien met twaalf testers die veertien aaneengesloten dagen meedoen, en voor
een organisatie geldt die eis niet. Dat scheelt twee weken. Omzetten kan later
niet zonder een nieuw account, dus dit was het moment om het goed te hebben.

Wat er onder *Finish setting up your developer account* staat is **niet
optioneel**. De console zegt het zelf: zonder deze drie mag er niets
gepubliceerd worden. Ze horen in deze volgorde:

| Taak | Wat het is | Wanneer |
|---|---|---|
| **Identiteit** | KvK-uittreksel en identiteitsbewijs, al geüpload | loopt — enkele dagen |
| **Website van de organisatie** | aantonen dat `darijaforkids.eu` van jou is | **gedaan** — groen |
| **Telefoonnummers** | een code per sms of telefoon | pas ná de identiteit |

**De website.** *View details* stuurt je naar Google Search Console, en die
vraagt eerst wat voor property je wilt: **Domain** of **URL prefix**. Neem
**URL prefix** — rechts.

Dat is tegen de intuïtie in. Een Domain-property is de nettere: die dekt het
hele domein, met en zonder `www`, over http en https. Maar de Play Console
koppelt niet aan een domein, hij koppelt aan een adres, en zijn
verificatieverzoek komt bij een Domain-property simpelweg niet aan — de
Associations-pagina daar blijft leeg, zonder foutmelding, zonder uitleg.
Vandaar dat er hier twee properties naast elkaar staan: de Domain voor de
nette DNS-verificatie, en de URL-prefix voor Google Play. Dat kost niets.

In het vakje komt **`darijaforkids.eu`** — kaal. Geen `https://`, geen `www.`,
geen schuine streep erachter. Search Console geeft daarna één regel terug die
begint met `google-site-verification=`.

Die regel gaat naar **Cloudflare**, want daar staat de DNS (`darijaforkids.eu`
draait op de nameservers `lennox` en `lilith`, zie [DEPLOY.md](DEPLOY.md)):

    DNS → Records → Add record
    Type    TXT
    Name    @
    Content google-site-verification=…   (de hele regel van Google)
    TTL     Auto

Voeg hem **toe**; gooi bestaande TXT-regels niet weg, want daar zit je
mailafhandeling in. Een TXT-regel kent geen oranje wolkje, dus over de
proxy-instelling hoef je niet na te denken. Druk daarna in Search Console op
**Verify**. Bij Cloudflare werkt dat meestal binnen een paar minuten door;
mislukt het, wacht dan even en probeer opnieuw in plaats van de regel aan te
passen.

Let erop dat het adres dat je in de Play Console invult hetzelfde is als in
`operator.ts` en op de winkelpagina — als ze niet overeenkomen loopt de
verificatie vast.

**De telefoonnummers** kunnen pas als de andere twee groen zijn; de console
zegt dat er met zoveel woorden bij. Daar is dus niets te doen dan de eerste
twee afmaken.

---

## 2. De app aanmaken

**Alle apps → App maken.**

| Veld | Waarde |
|---|---|
| Naam van de app | `Darijaforkids` |
| Standaardtaal | Engels (Verenigde Staten) – en-US |
| App of game | App |
| Gratis of betaald | **Gratis** |

De app is gratis met aankopen in de app. Kies je "betaald", dan kun je dat
nooit meer terugdraaien — en dan rekent Google af bij de download, niet bij het
abonnement, en bestaat er geen abonnement meer om op te zeggen. Gratis
downloaden met een abonnement erin is wat deze app is, ook sinds het gratis
deel eruit is: de betaalmuur staat op het eerste scherm, niet in de winkel.

De standaardtaal is en-US omdat dat is wat iemand ziet in elk land waarvoor je
geen vertaling hebt. Nederlands voeg je straks toe als vertaling.

> De **pakketnaam** vul je hier níet in. Die ligt vast op het moment dat je je
> eerste bundel uploadt, en wordt dan `app.darijaforkids.learn`. Dat is
> onomkeerbaar, dus controleer bij die upload of het er precies zo staat.

---

## 3. De bundel bouwen

Dit doe je op je eigen laptop, niet in de console. Twee commando's, vanuit
`darija-kids`:

```bash
npm run sleutel    # eenmalig: maakt de upload-sleutel aan
npm run aab        # bouwt, synct en ondertekent
```

`npm run sleutel` zet de sleutel in `Documents/Darijaforkids-sleutel/`, dus
buiten de repository, verzint er een wachtwoord bij en zet dat ernaast in
`wachtwoord.txt`. Hij zoekt zelf de Java op die Android Studio meelevert, en
installeert er anders een.

> **Raak die map nooit kwijt.** Zonder dat bestand kun je geen update van deze
> app publiceren. Zet er vandaag nog een kopie van op een tweede plek — een
> USB-stick, een kluis, een andere computer. (Sinds Play App Signing kan Google
> je een nieuwe upload-sleutel geven, maar reken op een week wachten.)

Wat al goed staat en waar je niets aan hoeft te doen: applicatie-id
`app.darijaforkids.learn`, minimaal Android 7 (API 24), doel-API 36, geen
cleartext-verkeer. Voor elke volgende release:

```bash
npm run aab -- --versie 2 --naam 1.1
```

Het resultaat is
`android/app/build/outputs/bundle/release/app-release.aab`.

Liever met de hand, of gaat er iets mis? Dan staat de weg via Android Studio in
[ANDROID.md](ANDROID.md).

---

## 4. De bundel uploaden

**Testen → Interne tests → Nieuwe release maken.**

Begin bij de interne test en niet bij productie. Een interne test is binnen een
paar minuten beschikbaar voor jezelf, terwijl een productierelease dagen in
review ligt. Zo ontdek je een fout in je eigen app voordat Google hem ziet.

Bij de eerste upload vraagt Google of je **Play App Signing** wilt gebruiken.
Zeg ja. Google bewaart dan de sleutel waarmee de app naar telefoons gaat, en
jouw keystore is nog slechts de "upload-sleutel" — die kan Google desnoods voor
je vervangen. Zonder Play App Signing is een verloren keystore definitief.

Voeg jezelf toe als tester (**Testers → E-maillijst maken**, met je eigen
Google-adres) en installeer de app op je telefoon via de link die de console je
geeft.

**Test op een echt toestel voordat je verder gaat.** Dit is het enige moment
waarop je ziet of de aankopen werken, of het geluid speelt en of de app soepel
loopt op iets anders dan een laptop.

---

## 5. App-inhoud: de formulieren

**Beleid → App-inhoud.** Hier staat een lijst die helemaal groen moet zijn
voordat je kunt publiceren. Ze mogen in elke volgorde, maar dit is de handigste.

### Privacybeleid
```
https://darijaforkids.eu/privacy
```

### App-toegang

**Op 8 december is 1.6 hierop afgewezen.** Niet op inhoud — Google kwam er niet
in. Sinds de betaalmuur opent er zonder abonnement geen les, geen woord en geen
letter, dus de beoordelaar zag het aankoopscherm en verder niets.

Hier stond toen een tekst die de beoordelaar vroeg een testaankoop te doen,
*"licence testing, so nothing is charged"*. Die instructie was onuitvoerbaar op
de dag dat hij geschreven werd: **licentietests werken alleen voor
Google-accounts die jíj in Play Console opgeeft**, en het account van de
beoordelaar is onbekend. Hij kon dus niet anders dan vastlopen — en de
afwijzing zegt bovendien letterlijk dat er van hem géén betaalgegevens en géén
aankoop gevraagd mogen worden.

Twee andere wegen zijn nagelopen en lopen allebei dood:

| Weg | Waarom niet |
|---|---|
| Een testaccount met een lopend abonnement | Deze app heeft geen accounts en geen inlog. Er valt er geen te maken. |
| Een Play-promocode | Die geeft een gratis proéfperiode, geen gratis abonnement. Google zelf: *"they still need to purchase the subscription (...) A valid form of payment is required."* Dat is precies de betaalgegevens die de afwijzing verbiedt. |

Blijft over wat Google als tweede mogelijkheid noemt: *provide a way to bypass
all payment gates*. Dat is sinds 1.7 de **beoordelaarscode**.

#### Wat je invult

Kies **"Alle of een deel van mijn app is beperkt"** — nooit "alle
functionaliteit is beschikbaar zonder speciale toegang" — en zet in *Overige
instructies* de tekst hieronder. Laat gebruikersnaam en wachtwoord leeg; die
bestaan hier niet.

Draai `npm run reviewtekst` om hem met de juiste code erin af te drukken, zodat
je hem niet overtypt.

#### Waar de code staat, en waarom niet hier

**Niet in deze repository — die is openbaar.** Een code die hier zou staan is
met één zoekopdracht op GitHub te vinden en staat daarna voor altijd in de
geschiedenis. Dan is het geen wrijving meer maar een gratis cursus voor wie
zoekt.

Hij staat dus op de schijf van de machine die bouwt, naast de
ondertekensleutel en `play-api.json`:

```
~/Documents/Darijaforkids-sleutel/reviewcode.txt
```

Eén regel, twintig tekens uit A–Z en 2–9. Geen I, O, 0 of 1: die worden bij het
overtypen verwisseld, en een beoordelaar die daarop vastloopt levert dezelfde
afwijzing nog een keer op. `vite.config.ts` leest dat bestand bij elke bouw;
`npm run reviewtekst` leest hetzelfde bestand voor de instructie, zodat de app
en de console niet uit elkaar kunnen lopen.

**Maak hem met een opdracht en niet uit je hoofd.** Deze maakt de map als die
er nog niet is, trekt twintig tekens uit een versleutelde willekeurbron en
schrijft het bestand. Hij drukt de code niet af: die lees je straks uit
`npm run reviewtekst`, op het moment dat je hem nodig hebt.

```powershell
$m = Join-Path $HOME 'Documents\Darijaforkids-sleutel'; if (-not (Test-Path $m)) { New-Item -ItemType Directory -Path $m | Out-Null }; $a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $b = New-Object byte[] 20; (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($b); $c = -join ($b | ForEach-Object { $a[$_ % 32] }); Set-Content -Path (Join-Path $m 'reviewcode.txt') -Value ($c.Substring(0,5) + '-' + $c.Substring(5,5) + '-' + $c.Substring(10,5) + '-' + $c.Substring(15,5)) -NoNewline; "Klaar: $m\reviewcode.txt"
```

Tweehonderdzesenvijftig gedeeld door tweeëndertig is precies acht, dus `% 32`
geeft hier geen enkel teken een grotere kans dan een ander. Dat klinkt als een
detail, maar een scheve verdeling maakt een code korter dan hij lijkt.

In de bundel komt hij alsnog terecht, en dat is onvermijdelijk — de app
vergelijkt hem offline. Wie een app-bestand uitpakt kan hem vinden. Dat is
dezelfde afweging die `docs/BESCHERMING.md` eerder maakte, en het verschil met
een openbare repository is het verschil tussen zoeken en vinden.

**Bewaar dat bestand zoals je `play-api.json` bewaart.** Raak je het kwijt, dan
moet er een nieuwe code komen én een nieuwe bundel.

#### Na het bouwen: nakijken dat hij erin zit

Een bouw op een machine zonder dat bestand levert een bundel op waarin géén
enkele code werkt. Die bundel ziet er verder volkomen gezond uit, en je merkt
het pas aan de volgende afwijzing.

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run watzitin } else { "darija-kids niet gevonden onder $HOME" }
```

Daar staat nu een regel **Beoordelaarscode**. Een kruisje betekent: niet
uploaden, opnieuw bouwen.

De app weigert een lege code met opzet, dus een vergeten bestand kan nooit een
app opleveren die met een leeg veld opengaat. Het kost je een beoordeling, niet
je product.

### Advertenties
**Nee**, de app bevat geen advertenties.

### Inhoudsclassificatie
Een vragenlijst zoals die van Apple. Categorie: **Onderwijs**. Op alle vragen
over geweld, seks, grof taalgebruik, drugs, gokken en schrikwekkende inhoud:
**nee**. Bij de vragen die niet over inhoud gaan:

- Kunnen gebruikers met elkaar communiceren? **Nee**
- Kunnen gebruikers content delen of uploaden? **Nee**
- Deelt de app de locatie van de gebruiker? **Nee**
- Bevat de app een onbeperkte webbrowser? **Nee**
- Digitale aankopen? **Ja**

### Doelgroep en inhoud
Vink de leeftijdsgroepen onder de 13 aan. Daarmee valt de app onder het
**Families-beleid**. Dat verbiedt advertenties en analytics van derden — die
zitten er niet in — en staat aankopen in de app wél toe, mits prijs en
verlenging vóór de aankoop in beeld staan en er een ouderpoort voor zit. Zo is
het abonnementsscherm gebouwd.

Google vraagt daarna of de app "hoofdzakelijk voor kinderen" is. Antwoord
**ja**. De app moet dan een privacybeleid hebben dat kinderen noemt — dat heeft
hij.

### Gegevensbeveiliging (Data safety)
- Verzamelt of deelt je app gebruikersgegevens? → **Nee**

Dat is nagekeken en klopt: geen analytics, geen tracker, geen advertentie-SDK,
geen account. Alle voortgang staat in de opslag van het toestel. Het
aanmeldformulier voor de nieuwsbrief zit wel in de code, maar wordt alleen
getoond als er een server achter staat, en die is in de productiebuild leeg.
Aankopen lopen via Google zelf.

> Zet je ooit de nieuwsbrief aan, dan moet dit formulier mee veranderen naar
> *Persoonlijke informatie → E-mailadres*. Anders klopt je verklaring niet
> meer, en dat is bij Google een reden voor verwijdering.

### Overige
Gezondheidsapps, financiële functies, overheidsapps, COVID-apps: allemaal
**nee**/niet van toepassing.

---

## 6. De winkelvermelding

**Groeien → Winkelaanwezigheid → Hoofdvermelding in de winkel.**

Begin met **en-US**, want dat is je standaardtaal. Voeg daarna de andere vijf
toe onder **Vertalingen beheren**: nl-NL, fr-FR, de-DE, es-ES, it-IT.

Per taal, alles uit `store/play-pakket/<taal>/`:

| Veld in de console | Waar het vandaan komt |
|---|---|
| Naam van de app | `teksten.md`, kop **Google Play → Titel (max 30)** |
| Korte beschrijving | `teksten.md`, **Korte beschrijving (max 80)** |
| Volledige beschrijving | `teksten.md`, **Volledige beschrijving** |
| Telefoonschermen | alles uit `schermen/` |
| 7-inch tabletschermen | alles uit `schermen-tablet-7inch/` |
| 10-inch tabletschermen | alles uit `schermen-tablet-10inch/` |
| Uitgelichte afbeelding | `uitgelicht-1024x500.png` |

En één keer, niet per taal:

| App-icoon | `store/play-pakket/icoon-512.png` |
|---|---|
| Video | een YouTube-link; het bestand staat in `store/video/<taal>/intro-breed.mp4` en moet eerst naar YouTube (mag op "verborgen" staan) |

Let op bij de teksten: in `teksten.md` staat bovenaan een blok voor de **App
Store** en onderaan een blok voor **Google Play**. Je hebt het tweede nodig. De
teksten zijn geteld op de limieten die Play hanteert; een titel van 31 tekens
wordt geweigerd.

De tabletschermen zijn geen bijzaak. Zonder die twee mappen zet Play bij je app
op een tablet een waarschuwing dat hij daar mogelijk niet goed werkt, en dat
leest een ouder als "niet voor mijn toestel".

---

### Of in één commando

Zes talen met de hand is ruim honderdvijftig handelingen, en één tabletmap in
een telefoonvak is zo gebeurd. Het kan ook zo:

```bash
npm run play -- --proef    # laat zien wat er zou gaan, praat met niemand
npm run play               # stuurt alle zes de talen naar Play
```

Na de lancering hoeft dat niet allemaal opnieuw. Een gewijzigde zin gaat zo
naar binnen, rechtstreeks uit `store/listing.*.md`, zonder het beeldpakket —
dat staat immers niet in git:

```bash
npm run play -- --proef --tekst
npm run play -- --tekst
```

En de film erbij, in alle zes de talen tegelijk (Play wil een YouTube-adres,
geen bestand):

```bash
npm run play -- --tekst --video https://www.youtube.com/watch?v=XXXXXXXXXXX
```

Laat je `--video` weg, dan blijft staan wat er staat: het script haalt de
bestaande vermelding op voordat het de nieuwe wegschrijft, want een PUT
vervangt het geheel en zou een veld dat niet meegaat wissen.

Daarvoor is eenmalig een serviceaccount nodig:

1. Google Cloud → nieuw project → *Google Play Android Developer API* aanzetten
2. IAM & Admin → Service Accounts → er een maken, zonder rollen
3. Keys → Add key → JSON, en dat bestand **buiten de repo** bewaren
4. Play Console → Users and permissions → dat account uitnodigen met
   *Edit and delete draft apps* en *Manage store presence* op deze app

Het script zoekt de sleutel standaard naast de ondertekensleutel
(`Documents/Darijaforkids-sleutel/play-api.json`); met `--sleutel <pad>` mag het
ergens anders. Hij hoort niet in git: het is een wachtwoord in bestandsvorm.

Wat het wél doet: titel, korte en volledige beschrijving, de telefoonschermen,
beide tabletmaten, de uitgelichte afbeelding en het icoon. Wat het niet doet:
de producten hieronder — een abonnement is bij Google drie lagen diep en het
zijn er maar drie.

Na afloop staan de wijzigingen klaar in de console. Versturen naar Google doe je
zelf, bij *Publishing overview*.

---

## 7. De producten

**Monetisatie → Producten.** Google's model verschilt van dat van Apple: een
abonnement heeft een **basisabonnement** (de looptijd en de prijs) en daaronder
eventueel **aanbiedingen** (een korting of een proefperiode). Twee lagen dus,
waar Apple er één heeft. Een aanbieding kan maximaal twee fasen hebben, en de
tijdelijke 50%-actie op het jaar is er één van: één fase van een jaar op
€ 29,99, daarna de gewone prijs.

### Abonnementen

**Abonnementen → Abonnement maken.**

**Jaar**
- Product-ID: `app.darijaforkids.yearly`
- Naam: `Een jaar`
- Basisabonnement: ID `jaar`, type **Automatisch verlengend**, factureringsperiode **1 jaar**
- Prijs: **€ 59,99** in Nederland, de rest door Google laten omrekenen
- Aanbieding: **geen proefperiode.** De aanbieding `proef-jaar` moet uitgezet
  worden als hij er nog staat — zie de kop over de proefperiode in
  `docs/STAND.md`.
- Actie-aanbieding: type **Korting**, één fase van **1 jaar** op **€ 29,99**
  (50%), daarna automatisch door op € 59,99. Zet er een **einddatum** op; zonder
  einddatum is het geen actie maar de nieuwe prijs.

**Maand**
- Product-ID: `app.darijaforkids.monthly`
- Naam: `Per maand`
- Basisabonnement: ID `maand`, **Automatisch verlengend**, factureringsperiode **1 maand**
- Prijs: **€ 6,99**
- Aanbieding: **geen.** De aanbieding `proef-maand` moet uitgezet worden als hij
  er nog staat. De actie geldt alleen op het jaar.

> **€ 59,99 en niet € 59,88.** Apple werkt met vaste prijspunten en daar bestaat
> € 59,88 niet. Zet je Play op hetzelfde bedrag, dan toont de app in beide
> winkels € 5,00 per maand en klopt je marketing overal. De app leest de prijs
> live uit de winkel en rekent het maandbedrag zelf uit.

### Het e-boek

**In-app-producten → Product maken.**
- Product-ID: `app.darijaforkids.ebook`
- Naam: `Het e-boek`
- Beschrijving: `Alle woorden, letters en grammatica.`
- Prijs: **€ 14,99**
- **Gezinsbibliotheek: aanzetten.** Bij een eenmalig product kan dat, en dan kan
  het hele gezin het e-boek openen.

### Een verschil met Apple dat je moet weten

Apple heeft **Family Sharing** voor abonnementen: één aankoop, tot zes
gezinsleden, ieder met een eigen Apple-account. **Google Play kent dat voor
abonnementen niet.** De Gezinsbibliotheek van Google werkt voor apps en voor
eenmalige aankopen zoals het e-boek, maar niet voor abonnementen.

Op Android geldt een abonnement dus voor het Google-account dat het afsluit, op
alle toestellen waarop dat account is ingelogd. Een kind met een eigen
Google-account (via Family Link) valt daarbuiten.

Dat betekent dat de regel "één abonnement voor het hele gezin" op Android niet
waar is, en de app zegt het daar dus ook niet: `gezinsdeling()` in
`src/engine/platform.ts` staat alleen op iOS aan, en het abonnementsscherm en
de instellingen lezen die ene functie. De winkelteksten beloven het nergens.

---

## 8. Landen en prijzen

**Groeien → Beschikbaarheid in landen.** Alle landen, tenzij je een reden hebt
om ergens niet te verkopen.

Google rekent de prijs per land om op basis van je Nederlandse bedrag,
inclusief lokale btw. Je hoeft daar niets aan te doen.

---

## 9. Publiceren

De volgorde die het minste risico geeft:

1. **Interne test** — jij en een paar mensen om je heen. Direct beschikbaar.
2. **Gesloten test** — verplicht als je account particulier is (twaalf testers,
   veertien aaneengesloten dagen). Voor een organisatie mag je dit overslaan.
3. **Productie** — **Productie → Nieuwe release maken**, dezelfde bundel,
   release-notities in zes talen, en dan **Beoordeling starten**.

Reken op een paar dagen tot een week voor de eerste review. Volgende updates
gaan meestal binnen een dag.

---

## Wat daarna nog moet

- Beide punten hieronder zijn inmiddels gedaan: de prijs staat overal op
  € 59,99 (€ 5,00 per maand), en de gezinsregel verschijnt alleen op iOS.
- Schriftelijke toestemming voor de stemopnames — zie `store/press-kit.md`.

---

## 9. Hoe vaak is de app gedownload?

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run downloads } else { "darija-kids niet gevonden onder $HOME" }
```

Dat drukt drie getallen af, en ze betekenen alle drie iets anders:

| | Wat het telt |
|---|---|
| **nieuwe gebruikers** | Mensen die de app voor het eerst installeerden |
| **installaties** | Installaties, dus inclusief een herinstallatie of een tweede toestel — altijd hoger |
| **toestellen erop** | Hoeveel toestellen hem nú hebben; loopt terug bij verwijderen |

**Leg "nieuwe gebruikers" naast Apple, niet "installaties".** *First-time
downloads* in App Store Connect telt mensen; zet je daar Play's installaties
naast, dan vergelijk je mensen met gebeurtenissen en lijkt Android beter te
lopen dan het doet.

Er zijn ook `-- --dagen` voor de losse dagen en `-- --maand 202610` voor één
maand.

### Waarom dit een csv-bestand uit een emmer leest

Omdat er geen API is. De Play Developer Reporting API, waar `npm run crashes`
mee praat, geeft alleen vitals — crashes, ANR's, trage starts. De Android
Publisher API heeft helemaal geen cijfers. Google zet de installatierapporten
maandelijks als csv in een Cloud Storage-emmer, en dat is de enige machinaal
leesbare bron die bestaat.

Twee dingen die daarbij makkelijk misgaan en die in `scripts/lib/installs.mjs`
zijn afgevangen: die bestanden zijn **UTF-16** (als UTF-8 gelezen krijg je geen
foutmelding maar een leeg resultaat), en de kolommen zijn in de loop der jaren
hernoemd, dus ze worden op naam gezocht en niet op volgnummer.

### Eerste keer: één vinkje

Het serviceaccount uit `play-api.json` mag de rapporten niet vanzelf lezen —
dat staat los van de rechten om uit te geven. In Play Console onder **Users and
permissions**, bij het adres dat het script afdrukt, het vinkje **View app
information and download bulk reports**. Google heeft daarna ongeveer een dag
nodig voordat het werkt.

Zolang dat niet staat, zegt het script precies dat, met het adres erbij.
