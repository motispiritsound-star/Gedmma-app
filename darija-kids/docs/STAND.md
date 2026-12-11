# Waar staan we

Bijgewerkt op 8 december 2026: 1.6 is door Google afgewezen omdat de
beoordelaar de betaalmuur niet door kwam. 1.7 lost dat op en wacht op een
nieuwe bouw. Dit bestand is het antwoord op "wat moet er nog" zonder
dat je drie andere bestanden hoeft te lezen.

## Als je deze week achter de laptop zit

In deze volgorde, en de eerste maakt de rest pas mogelijk. De stappen zelf
staan verderop uitgeschreven, met de commando's erbij — dit is alleen de
volgorde, zodat je er niet naar hoeft te zoeken.

1. **De Paid Applications Schedule accepteren** (stap 1), in App Store Connect
   onder **Business**. De Developer Program License Agreement is op
   30 november getekend; daarmee kwam de tweede pas tevoorschijn. Die houdt
   nog steeds twee dingen tegen: het insturen van 1.6 en de aanmelding voor
   het Small Business Program.
2. **Aanmelden voor het Small Business Program** (stap 13), meteen daarna. De
   verlaagde commissie gaat pas in vijftien dagen na het einde van de fiscale
   maand waarin de aanmelding is goedgekeurd — elke dag wachten is een dag
   waarop je 30% betaalt in plaats van 15%.
3. **De proefaanbiedingen uitzetten** (stap 2). De twee bij Play zijn op
   3 december uit; de twee bij Apple staan nog aan.
4. **1.6 bouwen en insturen** (stap 5 tot en met 9). Pas als die is uitgerold
   landt een nieuwe gebruiker op de betaalmuur in plaats van op acht gratis
   lessen.
5. **Dan pas de campagne** (stap 11), met `npm run aftellen` voor het getal en
   de film uit `store/lancering/ontdekfilm.md`.

Wat er gebeurt als je 4 en 5 omdraait, staat in de meting van 30 november: de
trechter waar het verkeer dan in valt haalt 2,4%.

## 11 december: het kookboek heeft een plank, en staat nog niet te koop

Er staat sinds vandaag een vierde plank in de boekenkast:
**The Moroccan Kitchen**, tweehonderd Marokkaanse recepten in het Nederlands.
De bladzijde staat in alle zes de talen op `/leesboeken/moroccan-kitchen`
(`/fr/livres/moroccan-kitchen`, en zo verder) en is gebouwd, nagelopen en
getest. Hij staat **nog niet online**: daarvoor is een uitrol nodig, en die is
met opzet niet gedaan.

Waarom niet: het boek is af als tekst en niet als boek. Er is geen enkele foto
gemaakt — in het boek staat op elke plek waar beeld hoort een leeg vlak met de
opdracht erin — en geen recept is in een testkeuken bereid. De bladzijde zegt
dat zelf, en er staat geen koopknop op (`koop: null` in `src/site/reeksen.ts`,
net als bij de encyclopedie).

**Niets op die bladzijde is met de hand overgetikt.** De vijftien hoofdstukken,
het aantal recepten, het aantal bladzijden en de beeldstand komen uit het boek
zelf, via `src/content/kookboek.ts`. Dat bestand is gegenereerd: het wordt
geschreven door `scripts/export/site_shelf.py` in het kookboekproject, en wie
het met de hand bijwerkt is het bij de volgende bouw weer kwijt. Zo kan de
plank niet gaan beloven wat het boek niet heeft — dezelfde les als in
`src/site/delen.ts`, en de reden dat `src/site/kookboek.test.ts` erop let.

Wat er moet gebeuren voordat dit live kan:

1. **De fotografie laten maken.** 354 beelden, allemaal beschreven en op ware
   grootte vrijgehouden in het boek.
2. **Een testkeuken** door de recepten, en wat eruit komt opschrijven.
3. Het kookboek opnieuw bouwen. Dan schrijft `site_shelf.py` andere cijfers,
   verdwijnt de voorbehoudsregel vanzelf, en mag er een prijs bij.
4. De site opnieuw bouwen en uitrollen.

Stap 4, als het zover is, in twee regels — elke regel op zichzelf te plakken:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run site } else { "darija-kids niet gevonden onder $HOME" }
```

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run deploy } else { "darija-kids niet gevonden onder $HOME" }
```

**En één vraag die nog openstaat, voor jou en niet voor een script:** of een
kookboek voor volwassenen thuishoort in een kast die voor kinderen van vier tot
twaalf is gebouwd. De plank zegt nu met zoveel woorden "Kookboek ·
volwassenen", en de inleiding van de kast noemt het apart. Dat is het eerlijke
minimum. Een eigen bladzijde buiten de kast, of een eigen adres, is ook een
antwoord — maar dat is jouw keuze en geen technische.

## 23 november: het gratis deel eruit, de betaalmuur bij de download

Besloten, en ingrijpender dan de proefperiode: **er zijn geen gratis lessen
meer.** De app is gratis te downloaden, de cursus is een abonnement, en dat
wordt gevraagd op het eerste scherm. Na het betalen gaat alles in één keer open
— geen porties van acht lessen.

Wie de app vóór vandaag had en lessen heeft afgerond, houdt precies die lessen.
Dat is geen vriendelijkheid maar een belofte die al gedaan is: de voorwaarden
die hij heeft gelezen zeiden over die acht lessen "zijn gratis en blijven
gratis". Ze terugnemen levert niets op — hij had ze al — en het is het soort
besluit dat je terugleest in de beoordelingen, op precies de winkelbladzijde
waar de campagne naartoe wijst.

### Wat er in de code is veranderd

`GRATIS_LESSEN`, `FREE_LESSONS`, `GRATIS_WOORDEN`, `GRATIS_LETTERS` en
`gratisDeelOp` bestaan niet meer. In hun plaats staat één regel, en die hangt
aan `isDone`:

| | |
|---|---|
| `magLeren(s)` | of er zonder abonnement nog iets te doen is: betaald, of al een les afgerond |
| `lessonBehindPaywall(id, s)` | nu `!s.unlocked && !isDone(id, s)` |
| `unitBehindPaywall(id, s)` | dicht tenzij er iets in de unit gedaan is — zo houdt een oude gebruiker zijn voortgangsbalk en zijn 100%-stempel |
| `geleerd(s)` | de woorden en letters uit de lessen die al gedaan zijn; `woordOpSlot` en `letterOpSlot` lezen die |
| `nextLesson(s)` | geeft nu `string \| null`. Hier stond `LESSONS[0]!.id` als terugval — een les achter het slot, waar elke "ga verder"-knop naar wees |
| `Poort` in `App.tsx` | stuurt iedereen zonder abonnement naar `/volledig`. Niet op het web, en niet voor de instellingen, de voorwaarden, het ouderscherm of de knop om een aankoop terug te zetten |

Vier dingen zijn dichtgegaan die openstonden: het letterspel op `/letters` (dat
koos uit alle 28 letters en schreef voortgang weg zonder dat er een les
openging — daarmee was het het ene gat in de regel waarmee de app oude
gebruikers van nieuwe onderscheidt), de bonusronde, de dagelijkse missies en de
kaart "Klaar met het pad?" onderaan het leerpad. En het eenmalige seintje "de
gratis lessen zijn gedaan" is vervallen, met de dagelijkse wekker die voor een
niet-betaler niet meer wordt gezet: dat zou elke dag een uitnodiging zijn voor
iets dat achter de kassa staat, en dat is precies de melding waar Apple in
richtlijn 4.5.4 naar kijkt.

`src/engine/geengratis.test.ts` bewaakt het geheel, en het staat vol met wat er
anders stilletjes misgaat.

### Wat dit kost, en dat hoort hier te staan

Beide groeilussen staan nu volledig achter de kassa. De deelkaart op WhatsApp
(bij twintig onthouden woorden) en het verzoek om een winkelbeoordeling (na
drie diploma's) zijn alleen nog te halen door iemand die betaald heeft. Dat was
de hele aanleiding van `growth-audit/` en het is nu bewust omgedraaid: het
volume moet van de voorkant komen, niet van de app.

### Wat alleen Adil kan doen, in deze orde

Dit is de volgorde, en de volgorde doet ertoe: elke stap maakt iets waar dat de
stap erna beweert. **De versie die hiermee naar de winkels gaat is 1.6 — bij
Apple build 12, bij Play versiecode 11.** 1.5 staat sinds 24 oktober live en is
klaar; de releasetekst voor 1.6 staat in `store/wat-is-nieuw-1.6.md`.

**1. De twee Apple-overeenkomsten accepteren — en het zijn er twee.**

| | Waar | Stand |
|---|---|---|
| Apple Developer Program License Agreement | `developer.apple.com/account` | **gedaan, 30 november** |
| Paid Applications Schedule (Schedule 2) | App Store Connect → **Business** | **open** |

Dat de tweede er is, bleek pas toen de eerste getekend was: de gele balk op de
Apps-pagina verandert dan van tekst. Hij zegt nu dat de Paid Applications
Schedule geaccepteerd moet worden *in the Business module*, en dat de
Developer Program License Agreement daarvoor al geaccepteerd moest zijn — dus
ze zijn ketting, geen keuze.

Zolang Schedule 2 open staat kun je geen versie indienen, geen in-app aankoop
maken, en je niet aanmelden voor het Small Business Program: Apple eist voor
die aanmelding letterlijk de laatste Paid Apps-overeenkomst. Dit blokkeert dus
nog steeds alles hieronder, alleen staat de knop nu ergens anders.

De rol die het mag doen is *Legal* (de accounthouder), en dat ben jij.

**2. De proefperiodes uitzetten — alle vier.**

Op 3 december bevestigd: **geen proefaanbiedingen, in geen van beide winkels.**
Installeren is betalen, en daarna gebruiken. Alle vier uit, en niet twee —
anders verschilt er tussen de winkels tegelijk een betaalmuur én een proef, en
dan meet de vergelijking van 3 december niets.

**Bij Google hoeft dit niet met de muis.** Eerst kijken wat er staat — dit
leest alleen:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run playproef } else { "darija-kids niet gevonden onder $HOME" }
```

En dan uitzetten:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run playproef -- --uit } else { "darija-kids niet gevonden onder $HOME" }
```

Hij zoekt de proefperiodes op `free` en niet op de naam `proef-jaar` — een
aanbieding die `proef` heet kan een korting zijn, en een gratis aanbieding kan
anders heten. Hij drukt af wat hij gaat doen voordat hij het doet, en
`--aan` is de terugweg: uitzetten is `INACTIVE` en niet weggooien.
`src/site/proefvorm.test.ts` rekent het lezen na, want dit script raakt een
lopend product.

Bij **Apple** blijft het klikwerk: daar ligt geen API-sleutel voor App Store
Connect, en die aanmaken is meer werk dan deze vier handelingen.

| Waar | Wat | Stand |
|---|---|---|
| Play Console | `npm run playproef -- --uit` | **gedaan, 3 december** |
| App Store Connect | het abonnement → **View all Subscription Pricing** → **Introductory Offers**. Daar staat *Free for the first 3 days*, 175 landen, *No End Date*. Einddatum erop; verwijderen kan niet. Bij **beide** producten: `app.darijaforkids.yearly` én `app.darijaforkids.monthly`. | **open** |

**Wat er bij Play stond, en wat het nu is.** Allebei de producten hadden één
aanbieding met één fase: `P3D GRATIS ×1`, oftewel drie dagen gratis, één keer.
`proef-maand` op `app.darijaforkids.monthly` en `proef-jaar` op
`app.darijaforkids.yearly`, allebei ACTIVE. Na `--uit` staan ze op **INACTIVE**;
ze zijn niet weggegooid, dus `npm run playproef -- --aan` is de terugweg.

Wie op 3 december al in een proefperiode zat, houdt die: Google past een
aanbieding toe op het moment van afsluiten, niet elke dag opnieuw.

**En in de app hoeft hier niets voor te gebeuren.** Dat is met opzet zo
gebouwd: `heeftProef` in `src/engine/billing.ts` telt de prijsfasen van het
product dat de winkel teruggeeft. Eén fase betekent geen proef, en onbekend
telt ook als geen proef — *beloof niets wat je niet weet*. De schermen rekenen
dat om naar `proefDagen`, die nul kan zijn, en `geenproef.test.ts` bewaakt in
zes talen dat geen enkel scherm dan nog gratis dagen noemt. Zet je de
aanbieding uit, dan verandert de tekst in de app vanzelf mee; de voorwaarden
zeggen het al onvoorwaardelijk: *there is no free trial, the first charge is
immediate*.

Het aankoopvenster van de winkel zelf is het bewijs, niet de console — zie
stap 4.

**3. Geen actie aanzetten.** Op 24 november is besloten de campagne op de
huidige prijzen te doen, met de aftelling naar de zomer als haak. Er valt hier
dus niets in te stellen — maar één ding wordt er wél moeilijker door: de
*Pay Up Front* van € 29,99 zou bij Apple de proefperiode bij Jaar in één
handeling hebben vervangen. Die komt er niet, dus **stap 2 moet bij
`app.darijaforkids.yearly` écht gedaan worden.** Er komt niets overheen.

**4. Nakijken op een telefoon.** Open de app uit de winkel, ga naar het
abonnementsscherm, en kijk naar het aankoopvenster van Apple of Google zelf.
Staat daar geen gratis dag meer en wel € 29,99? Dan klopt stap 2 en 3. Dat
venster is het enige echte bewijs; de console zegt wat er ingesteld is, niet
wat de koper leest.

**5. De winkelafbeeldingen zetten en uploaden.** Drie regels, in deze orde, in
PowerShell:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run screenshots -- --lang nl,fr,de,es,it,en } else { "darija-kids niet gevonden onder $HOME" }
```

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run playpakket -- --lang nl,fr,de,es,it,en } else { "darija-kids niet gevonden onder $HOME" }
```

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run play } else { "darija-kids niet gevonden onder $HOME" }
```

De eerste fotografeert de app zelf in elke taal — `seeded(lang)` zet
`settings: { lang }` — dus de Franse vermelding krijgt Franse schermen. Dat is
de reden dat er nu Nederlandse tekst op de Franse bladzijde staat: die set is
nooit gezet en nooit geüpload, dus Play valt terug op de grafische bestanden
van de standaardvermelding. De derde gooit eerst weg wat er staat en uploadt
dan per taal naar `/listings/fr-FR/phoneScreenshots`.

**Alleen Google.** `npm run play` praat niet met Apple: daar upload je de
opnames met de hand, bij de versie in App Store Connect. Ze staan klaar in
`store/screenshots/<taal>/`.

De waarschuwing die hier stond — *niet eerder dan na stap 3* — is met het
vervallen van de actie weg. De plaatjes dragen nu de staande prijs, en die
staat al in de winkel.

En als je wilt nakijken wat er op dit moment wérkelijk in Play staat, per taal,
vóór én na het uploaden:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run playstand } else { "darija-kids niet gevonden onder $HOME" }
```

Dat leest alleen; het maakt een edit, haalt per taal de titel, de twee
beschrijvingen en het aantal beelden op, en gooit de edit weg zonder te
committen. Een vak met nul beelden is het antwoord waar dat script voor
bestaat: dan toont Play daar stilletjes de beelden van de standaardvermelding,
en dat is hoe er Nederlandse tekst op de Franse bladzijde komt.

**6. De teksten in de winkels bijwerken.** Bij Google doet `npm run play` dat
mee. Bij Apple met de hand, uit `store/listing.<taal>.md` — de beschrijving, de
trefwoorden (die zijn veranderd: *gratis* mocht er niet in, richtlijn 2.3.7) en
de promotietekst, per taal.

**7. Review notes en App access.** Een beoordelaar komt niet meer binnen: er is
geen gratis les, geen gratis woord en geen gratis letter. De tekst staat klaar
in `docs/LAUNCH.md` §5 (Apple) en `docs/PLAY.md` onder *App-toegang* (Google).
Bij Google moet het e-mailadres van de beoordelaar bovendien als
**licentietester** in *Play Console → Instellingen → Licentietests* staan,
anders rekent zijn testaankoop echt af.

**8. Bouwen.** Android op Windows:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run aab -- --versie 11 --naam 1.6 } else { "darija-kids niet gevonden onder $HOME" }
```

iOS kan alleen op de Mac, en daar is het zsh en geen PowerShell:

```bash
npm run ios -- --build 12 --versie 1.6
```

Daarna in Xcode archiveren — zie `docs/MAC.md`.

**9. Insturen**, met de tekst per taal uit `store/wat-is-nieuw-1.6.md`. Bij
Play staat managed publishing aan: goedgekeurd is niet live, je moet daarna
zelf op *Wijzigingen publiceren*.

**10. Wachten tot het er écht staat.** Niet tot het goedgekeurd is — tot het
uitgerold is en je het op een telefoon uit de winkel kunt halen.

**11. Pas dan de campagne.** Draai het aftelcommando, zoek in
`store/lancering/` op `[WEKEN]` en vul het getal in. Dan pas plaatsen.

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run aftellen -- --tot 2027-07-10 } else { "darija-kids niet gevonden onder $HOME" }
```

Die 10 juli is een voorbeeld, geen besluit — zie de kop over de zomeraftelling
bovenaan dit bestand voor welke datum je neemt en waarom dat per land scheelt.
Zonder `--tot` rekent hij naar de eerstvolgende 1 juli en zegt hij dat erbij.

**En niet: de ingesproken reclamefilm.** Die zegt *"de eerste vier lessen zijn
gratis"*, hij staat niet in deze repo, en er is geen commando dat hem
repareert. Zie de kop over de films hierboven. De promofilm uit de app mag wel.

**12. Los daarvan, maar voor februari:** trader status aangeven, en de
waarschuwing *"Action required with your payments account"* in Play wegwerken.

**13. En dit kost nu geld: meld je aan voor het App Store Small Business
Program.** De opbrengstverhouding die op 22 november in App Store Connect
stond — US$ 114 van US$ 163 — is **69,9%**, en dat is exact de 70/30 van
Apple. Dat betekent dat je er niet in zit: in het programma is het 85/15.
Op een jaarabonnement van € 59,99 scheelt dat ongeveer € 9 per verkoop.

Je mag mee zolang je onder één miljoen dollar per jaar blijft, en dat is hier
geen grens die in zicht komt. `docs/PAYMENTS.md` noemt het al als stap 3 onder
*Apple*, maar het is nooit afgevinkt.

**Hoe, nagelopen op 24 november.** Aanmelden doet de accounthouder op
`developer.apple.com/app-store/small-business-program/enroll/`. Apple eist
daarvoor dat de laatste Paid Apps-overeenkomst is geaccepteerd — dus de gele
balk in App Store Connect over de bijgewerkte Developer Program License
Agreement blokkeert niet alleen het indienen van 1.6, maar ook deze aanmelding.
Dat zijn punt 1 en punt 13 van deze lijst, en ze zitten aan elkaar vast: doe
punt 1 en punt 13 is nog maar een formulier. Verder vraagt Apple hoeveel
*Associated Developer Accounts* je hebt; bij één eigen account is dat nul.

**En de ingangsdatum is scherper dan hier eerst stond.** Het is niet "per
maand": je opbrengst wordt aangepast **vijftien dagen na het einde van de
fiscale maand waarin je aanmelding is goedgekeurd**. Apple's eigen voorbeeld is
goedgekeurd op 10 februari, aangepast vanaf 14 maart. Krijg je het deze maand
rond, dan geldt het dus pas vanaf ongeveer half december, en alles wat daarvóór
verkocht wordt gaat nog tegen 70/30. Dat is de reden om het nu te doen en niet
in de week van de campagne.

Let op dat de commissie op een abonnement na één onafgebroken jaar sowieso naar
15% zakt — maar dat geldt per abonnee en duurt een jaar. Het programma geldt
meteen en voor alles, ook voor het e-boek.

### De meting staat nog uit, en dat is nu minder erg

`TELLEN` in `src/engine/telbesluit.ts` staat op `false`. Aanzetten verandert
wat de app over zichzelf verklaart op vier plaatsen buiten de repo (Apple App
Privacy, Google Data Safety, de antwoorden in `docs/APPLE-1.3.md` en de datum
in `i18n/privacy.ts`) — en op een app onder het Families-beleid wordt
"verzamelt gegevens: vereist" een zichtbaar label. Dat besluit is niet van mij.

Het hoeft ook niet voor deze campagne. Met een betaalmuur bij de download ís de
winkel de trechter: App Store Connect en Play Console geven downloads en
abonnementen per land en per dag, en dat is precies wat je van drie
Facebook-pagina's wil weten. In-app meten zou je alleen vertellen hoeveel
mensen het betaalscherm wegklikten.

## 23 november: de proefperiode eruit, en wat er in de consoles moet

Besloten: de drie gratis dagen gaan uit het aanbod. Wie het abonnement neemt,
betaalt bij het afsluiten. Opzeggen kan nog altijd en dan loopt de betaalde
periode af — dat verandert niet, dat is de winkel.

**De app is klaar en staat live.** Hij leest het niet uit `TRIAL_DAYS` maar
uit wat de winkel teruggeeft (`billing.proef.jaar`), en drie schermen rekenen
dat om naar `proefDagen`, nul als er geen proef is. De teksten hebben daar in
alle zes de talen een tak voor. **De app klapt dus om op het moment dat je de
aanbieding in de console uitzet — er hoeft geen nieuwe build naartoe.**

Wat er nog moest kloppen en nu klopt: `unlock.sub` en `unlock.tijdlijn` kregen
het getal onvoorwaardelijk binnen, `welcome.plan` had alleen in het Nederlands
een tak voor nul dagen (de vijf andere zeiden "the first 0 days are free"),
`lesson.gratisOpBody` had er geen, en de gebruiksvoorwaarden — die beide
winkels eisen en die een koper vóór het betalen leest — zeiden in alle zes de
talen "Je begint met 3 dagen gratis". `src/i18n/geenproef.test.ts` bewaakt het
nu.

### Wat alleen Adil kan doen

Twee aanbiedingen uitzetten, in twee webconsoles. Hier is geen commando voor:
Apple's API kent abonnementsaanbiedingen wel, maar daarvoor moet er eerst een
ASC-API-sleutel op de schijf staan, en dat is meer werk dan de twee klikken.

| Waar | Wat |
|---|---|
| **App Store Connect** | het abonnement → **View all Subscription Pricing** → tabblad **Introductory Offers**. Daar staat één regel *Free for the first 3 days*, 175 landen, *No End Date*. Zet er een einddatum op. Dit moet bij **beide** abonnementen: `app.darijaforkids.yearly` én `app.darijaforkids.monthly`. |
| **Play Console** | het abonnement → basisplan → de aanbieding. `app.darijaforkids.yearly` heeft `proef-jaar`, `app.darijaforkids.monthly` heeft `proef-maand`. Allebei deactiveren. |

Let op bij Apple: er geldt **één introductieaanbieding per abonnement per
land**, en een nieuwe overschrijft de bestaande. Komt de tijdelijke korting
van 50% op het jaarabonnement er als *Pay Up Front* introductieaanbieding,
dan vervangt die de proefperiode in één handeling — dan hoef je bij Jaar niets
apart uit te zetten. Bij Maand wel.

En controleer het op het aankoopvenster zelf, op een telefoon, in de app uit
de winkel. Dat venster is het enige echte bewijs; de console zegt wat er
ingesteld is, niet wat de koper leest.

## 23 november: de films, en welke wel en niet mee kunnen

Er zijn twee soorten film, en ze hebben niet hetzelfde probleem.

**De promofilm uit de app** — `site-assets/film/<taal>/intro.mp4`, achtentwintig
seconden van de echte app, zonder stem. Die staat in git en op de website. Zijn
slotkaart droeg twee onjuistheden, allebei nu weg: de knop zei in alle zes de
talen **"Gratis beginnen"** (het grootste woord op het laatste beeld van een
film die als voorvertoning naar de App Store gaat), en de prijsregel zei
**"Vanaf € 5,00 per maand"** — een omrekening zonder het afgeschreven bedrag,
precies waarop build 5 is afgewezen onder 3.1.2(c). Er staat nu
*Gratis downloaden* en *€ 59,99 per jaar · € 5,00 per maand*, in zes talen, en
de zes films zijn opnieuw gezet. `src/site/intro.test.ts` bewaakt het nu
allebei: het jaarbedrag móét erbij staan en móét voorop, en een woord voor
"gratis" mag alleen in dezelfde adem als downloaden.

Met opzet de staande prijs en niet de actie van € 29,99: deze film staat in
git en wordt niet opnieuw gezet als een actie afloopt. De actie hoort op de
plekken die wél meebewegen — de winkelafbeeldingen en de campagneteksten.

Opnieuw zetten, als er ooit iets aan verandert:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run intro -- --lang nl,fr,de,es,it,en --shape breed } else { "darija-kids niet gevonden onder $HOME" }
```

**De ingesproken reclamefilm** is een ander verhaal, en die kan niet mee in de
campagne. Daar zit **ingesproken** in: *"Darijaforkids. De eerste vier lessen
zijn gratis."* Die film staat niet in deze repository — hij komt uit Steve AI
en staat op je eigen machine en op de plekken waar hij geplaatst is. Er is dus
geen commando dat hem repareert: hij moet opnieuw ingesproken worden. De nieuwe
slotregel staat in zes talen klaar in `docs/VIDEO.md` en in
`store/lancering/reclamefilm.md`, en beide bestanden dragen bovenaan een blok
dat dit zegt.

Zolang dat niet gebeurd is: **geen reclamefilm in de Facebook-campagne.** De
promofilm uit de app mag wel — die is nu waar.

## 23 november: de tijdelijke actie van 50% op het jaar

Voor de campagne op de Franse, Nederlandse en Duitse Facebook-pagina's:
**€ 29,99 voor het eerste jaar in plaats van € 59,99.** Omgerekend € 2,50 per
maand. € 29,99 is een bestaand Apple-prijspunt, dus het past precies.

**De app is hier al op gebouwd en er hoeft geen build naartoe.** `nuFase` en
`betaalFase` in `engine/billing.ts` lezen twee bedragen uit de winkel; zodra
die verschillen zet het abonnementsscherm de oude prijs doorgestreept naast de
nieuwe en voegt het de zin toe die zegt wat er ná de actie wordt afgeschreven.
`src/engine/actieprijs.test.ts` bewaakt dat, inclusief het geval dat er geen
actie is — dan verandert er niets.

### Wat je in de consoles instelt

| Waar | Wat |
|---|---|
| **App Store Connect** | bij `app.darijaforkids.yearly`: **Introductory Offer**, type **Pay Up Front**, duur **1 jaar**, prijs **€ 29,99**. Zet een **einddatum**. |
| **Play Console** | bij `app.darijaforkids.yearly` → basisplan `jaar` → nieuwe aanbieding: type **Korting**, één fase van 1 jaar op € 29,99, met een **einddatum**. |

Drie dingen die je moet weten voordat je dit instelt:

1. **Bij Apple vervangt dit de proefperiode in één handeling.** Er geldt één
   introductieaanbieding per abonnement per land, en een nieuwe overschrijft de
   bestaande. Bij `app.darijaforkids.yearly` ben je de proef dus kwijt zodra je
   dit zet. Bij `app.darijaforkids.monthly` moet je `proef-maand` nog apart
   uitzetten.
2. **Een introductieaanbieding bereikt alleen wie nooit eerder een abonnement
   in die groep had.** Wie de 3-daagse proef heeft genomen en opgezegd, ziet
   € 29,99 dus niet. Voor die groep bestaat een aparte soort: Win-Back of
   Promotional Offer. Klein aantal nu, maar het verklaart straks waarom iemand
   klaagt dat hij de korting niet ziet.
3. **Zet er een echte einddatum op.** "Tijdelijk" zonder einddatum is bij Apple
   gewoon de nieuwe prijs, en in een campagne is het een bewering die je niet
   kunt onderbouwen. De EU-regel over de laagste prijs van de afgelopen dertig
   dagen (Omnibus) geldt voor goederen en niet voor digitale diensten, dus
   daar zit het bezwaar niet — het zit in wat je zelf beweert.

En controleer het op het aankoopvenster zelf, op een telefoon, in de app uit de
winkel. Dat venster is het enige echte bewijs; de console zegt wat er ingesteld
is, niet wat de koper leest.

### Wat er in de winkelafbeeldingen staat

De aanbodopname (`AANBOD` in `scripts/make-screenshots.mjs`) heeft nu
**€ 29,99 per jaar** als groot bedrag, met *nu 50% korting · € 2,50 per maand*
eronder.

Die orde is geen opmaak maar een eis, en ik had hem eerst fout. Apple heeft
deze app één keer afgewezen op richtlijn **3.1.2(c)**, woordelijk: *"displays
the monthly calculated pricing for the subscription more clearly and
conspicuously than the billed amount"*. Hier stond eerst € 5,00 p/m groot en
geen jaarbedrag; mijn eerste reparatie zette € 2,50 p/m groot met € 29,99
eronder — het bedrag erín, maar nog steeds de omrekening als grootste getal.
Dat is dezelfde afwijzing in een nettere jas. De eis is niet dát het bedrag er
staat maar dat het het duidelijkste prijselement is, in positie én grootte.

`src/pages/prijsweergave.test.ts` bewaakt het nu op allebei de plekken: in de
app, en in dit script. De toets vergelijkt de twee getallen in de pil — een
jaarbedrag is altijd groter dan datzelfde bedrag gedeeld door twaalf — dus hij
blijft staan als de prijzen veranderen.

**Twee dingen die hieraan vastzitten, en die niemand je herinnert.**

De opname bestaat alleen in de vijf eurotalen — nl, fr, de, es, it. De Engelse
vermelding is bij beide winkels de terugval voor de hele wereld, en een
Amerikaan die daar euro's op een plaatje ziet terwijl hij dollars betaalt is
een afkeuring. Dat zat er al in (`langs` bij de tiende opname) en het blijft zo.
Maar het betekent ook: **de aanbieding moet in alle vijf die landen staan.** Zet
je € 29,99 alleen in Nederland, dan belooft de Franse winkelbladzijde een prijs
die de Franse winkel niet rekent.

En als de actie afloopt, worden deze vijf plaatjes onwaar. Ze zijn geen
instelling in een console maar een afbeelding in een vermelding, dus ze gaan
niet automatisch mee. Zet de einddatum van de actie dus ook in je agenda met
*één* taak erbij: de drie commando's hierboven opnieuw draaien met de
jaarprijs terug op € 5,00 p/m, en `pil1` in `scripts/make-screenshots.mjs`
mee. Dat is de enige plek waar een verlopen actie stil blijft staan.

## 24 november: geen korting, maar een aftelling naar de zomer

De actie van 50% gaat niet door. De campagne draait op de **huidige prijzen** —
€ 59,99 per jaar (€ 5,00 per maand) of € 6,99 per maand — met als haak:
*leer je kind Darija vóór de volgende zomervakantie.*

**Dat is een betere haak dan een korting, en niet alleen goedkoper.** Een
korting zegt: koop nu, want straks is het duurder. Dat is een reden om te
betalen, geen reden om te beginnen. En bij dit product zit de twijfel niet bij
vijf euro per maand maar bij de vraag of een kind het ooit echt gaat spreken.

De zomer draait dat om, en het is waar: een taal leer je niet in twee weken.
Wie in juli in Marokko staat en wil dat zijn kind met zijn oma praat, moet nu
beginnen. Dat is geen verkooptruc maar het argument van het product zelf — en
het is het enige dat van "ooit eens" een "deze week" maakt.

### Wat dat in de repo verandert

De winkelafbeelding staat weer op de staande prijs: `pil1` in
`scripts/make-screenshots.mjs` draagt **€ 59,99 per jaar** groot met *dat is
€ 5,00 per maand* eronder, in alle vijf de eurotalen. De orde blijft zoals hij
was — het afgeschreven bedrag groot, de omrekening klein — want dat is
richtlijn 3.1.2(c) en die geldt bij elke prijs.
`src/pages/prijsweergave.test.ts` bewaakt het.

De campagneteksten in `store/lancering/` zijn omgeschreven: de actie eruit, de
zomerboodschap erin. Waar `[EINDDATUM]` stond staat nu **`[WEKEN]`**.

**De consolestappen 2 en 3 worden er eenvoudiger van.** De proefperiodes moeten
nog steeds uit — vier aanbiedingen, twee per winkel — maar er hoeft geen actie
meer aangezet. Bij Apple betekent dat wel iets: de *Pay Up Front* van € 29,99
zou de proef bij Jaar in één handeling hebben vervangen. Dat gebeurt nu niet,
dus **de proefaanbieding bij `app.darijaforkids.yearly` moet je echt zelf
uitzetten** — er komt niets overheen.

### Het weekgetal: `npm run aftellen`

Er staat geen cijfer in de teksten, en dat is met opzet. Een cijfer in een
kant-en-klare tekst in zes talen op vier kanalen veroudert stil: wie in januari
plaatst wat in november is geschreven, plaatst "nog 31 weken" terwijl het er 24
zijn.

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run aftellen -- --tot 2027-07-10 } else { "darija-kids niet gevonden onder $HOME" }
```

Draai dat op de dag dat je plaatst, zoek in `store/lancering/` op `[WEKEN]` en
vul het getal in. Stand vandaag: **31 weken** tot 1 juli 2027, 32 tot 10 juli.

**Welke datum.** Er is geen "de" zomervakantie: Frankrijk begint begin juli in
het hele land, Nederland in juli maar per regio ruim twee weken uit elkaar,
Duitsland per Bundesland van eind juni tot eind juli. De campagne loopt op
Franse, Nederlandse en Duitse pagina's, dus neem de vroegste van die drie — dan
klopt het getal overal, of het is er hooguit een paar te weinig. Een aftelling
die te vroeg afloopt is erger dan een die een week overhoudt.

## 24 november: wat Apple nu meet, en het cijfer dat een aanname omvergooit

Afgelezen uit App Store Connect → Analytics → Overview, stand 22 november.
Dit is de **nulmeting vóór de campagne**: alles wat er daarna gebeurt, meet je
hiertegen af.

| | |
|---|---|
| Eerste downloads | **216** |
| Opnieuw gedownload | 8 |
| Updates | **83** |
| Vertoningen | 2,52K |
| Bezoek aan de productpagina | 344 |
| Opbrengst | **$162** |
| In-app aankopen | 16 |
| Actieve plannen | 6 |
| Betaalde plannen | **5** |
| Maandelijks terugkerende omzet | $8 |
| *Day 1 download to paid* | te weinig gegevens |
| *Day 7 download to paid* | **2,43%** |
| *Day 35 download to paid* | **3,13%** |

### Het cijfer dat een aanname omvergooit

Hierboven, bij de wijziging van 12 november, staat: *"Apple meet dat 83% van de
conversies tussen dag 7 en dag 35 valt."* Dat was een argument om het gratis
deel niet te verkleinen — als mensen pas na weken kopen, moet je ze weken de
tijd geven.

**Dat klopt niet meer, en waarschijnlijk klopte het nooit.** Day 7 staat op
2,43% en day 35 op 3,13%. Dat is 0,70 procentpunt verschil, geen factor zes.

Twee dingen om eerlijk bij te zeggen. Ten eerste zijn die twee percentages
geen schone optelsom: ze hebben een ándere noemer. *Day 7* telt downloads die
minstens zeven dagen oud zijn, *day 35* alleen die minstens vijfendertig dagen
oud zijn. Het verschil ertussen is dus geen "zoveel procent koopt laat".

Ten tweede verklaart dát juist waar de 83% vandaan kwam. Toen dat getal werd
afgelezen stond day 35 op 14,3% — op een cohort dat toen nog bijna leeg was,
want er waren nauwelijks downloads van vijfendertig dagen oud. Eén aankoop op
zeven downloads is 14%. Nu de teller gevuld is, staat er 3,13%.

**Wat er wél uit volgt**, en het is de richting die telt: er is geen lange
staart van mensen die na weken alsnog kopen. Wie koopt, koopt snel. Dat is
precies de aanname onder het besluit van 23 november, en hij is hiermee
gemeten in plaats van gehoopt — en het betekent ook dat je de campagne **binnen
een week kunt beoordelen** en niet pas na vijf.

### Wat dit zegt over de campagne

**83 updates.** Dat is de groep die 1.6 binnenkrijgt en de betaalmuur tegenkomt
zonder erom gevraagd te hebben. Daarom staat in `store/wat-is-nieuw-1.6.md`
vooraan dat afgeronde lessen open blijven.

**$162 op 16 aankopen** is ruim $10 netto per aankoop. Een jaarabonnement van
€ 59,99 levert netto ongeveer € 42, een e-boek van € 14,99 ongeveer € 10,50.
Zestien aankopen naast vijf betaalde plannen betekent dus nog steeds dat er
meer e-boeken dan abonnementen gaan — zie de aantekening van 22 oktober.
(Hier stond nog een regel over de actieprijs van € 29,99. Die actie is diezelfde
dag losgelaten, zie het kopje hierboven: de campagne telt af naar de zomer en de
prijs blijft € 59,99.)

**En de rekensom voor de campagne.** 5 betaalde plannen op 216 downloads is
2,3%. Houdt dat percentage stand en levert de campagne 1000 downloads op, dan
zijn dat 23 abonnementen — bij de staande prijs ongeveer € 800 netto, en bij
70/30 in plaats van het Small Business Program ongeveer € 670. De
betaalmuur bij de download is bedoeld om dat percentage omhoog te krijgen;
blijft het rond 2,3%, dan is het volume en niet de conversie dat het werk
moet doen.

## 8 december: afgewezen, en waarom dat onvermijdelijk was

Google heeft 1.6 afgewezen. **Niet op inhoud** — ze kwamen er niet in:

> *App content is restricted by a paywall. (...) Provide a test account with an
> active subscription (...) or provide a way to bypass all payment gates.*

1.5 blijft gewoon live. Er is niets kapot bij gebruikers; de inzending is terug
bij af.

### De instructie die hier klaarstond, kon niet werken

In `docs/PLAY.md` stond een App-toegangstekst die de beoordelaar vroeg een
testaankoop te doen, *"licence testing, so nothing is charged"*. Licentietests
werken alleen voor Google-accounts die je **zelf** in Play Console opgeeft, en
het account van de beoordelaar is onbekend. Die instructie was onuitvoerbaar op
de dag dat hij geschreven werd.

Niemand merkte dat, want geen enkele toets las die tekst. Dat is de werkelijke
fout: niet dat er iets verkeerd stond, maar dat er niets meekeek.

### Wat er niet kon, en waarom

| Weg | Waarom niet |
|---|---|
| Testaccount met abonnement | Deze app heeft geen accounts en geen inlog |
| Play-promocode | Geeft een proefperiode en vraagt alsnog een betaalmethode — precies wat de afwijzing verbiedt |
| Aparte beoordelaarsbouw | Dan beoordeelt Google een andere app dan er in de winkel komt |
| Licentietests | Alleen voor accounts die je zelf opgeeft |

Blijft over wat Google zelf aandraagt: een omweg om de betaalmuur.

### Wat 1.7 doet

Een code in het bestaande veld *"Ik heb een code"* op het betaalscherm. Hij
zet een eigen vlag en niet `unlocked`, want `syncFromStore` zou die binnen
seconden wegvagen zodra de winkel antwoordt. De vijf poorten lezen nu één
gedeeld `toegang()`.

**De code staat niet in deze repository, want die is openbaar.** Hij komt van
`~/Documents/Darijaforkids-sleutel/reviewcode.txt` en wordt bij het bouwen
ingelezen. In de bundel komt hij alsnog terecht — de app vergelijkt offline —
maar dat is het verschil tussen zoeken en vinden. Zie `docs/PLAY.md` onder
*App-toegang* voor het hoe, en `src/engine/beoordelaar.ts` voor het waarom.

Drie vangnetten: een lege code opent met opzet niets, `npm run watzitin` zegt
of de code werkelijk in de bundel zit, en `sleutels.test.ts` valt om zodra er
ergens in de repo iets staat dat op zo'n code lijkt.

### Twee dingen die hierbij boven water kwamen

- **De codekaart verdween juist als de aankoopmodule hapert**, want hij hing
  aan `billingAvailable()`. Dat is het scherm waarop "de winkel is nu niet te
  bereiken" staat — en dan was er geen weg meer naar binnen. Op een toestel
  staat de kaart er nu altijd.
- `plugin()` wierp een `ReferenceError` zonder venster in plaats van "geen
  winkel" terug te geven.

### Wat dit kost

Versiecode 11 is verbruikt: Play neemt een nummer dat ooit geüpload is niet
opnieuw aan, ook niet na een afwijzing. 1.7 wordt **versiecode 12**. De
releasetekst is dezelfde als die van 1.6 — die heeft nooit één gebruiker
bereikt, dus het nieuws is voor een ouder nog steeds hetzelfde nieuws.

## 3 december: de winkeltekst wacht op de app, niet andersom

**1.6 staat sinds 3 december in beoordeling bij Play** — *Changes in review*,
Production, 11 (1.6), *Start full rollout*. Op het publicatieoverzicht stonden tegelijk drie
dingen klaar om te publiceren, en één daarvan mocht niet mee.

| Wat | Mee? |
|---|---|
| fr-FR, telefoonschermen | had gekund — ze tonen de cursus, niet de betaalmuur |
| fr-FR, volledige beschrijving | **nee** |
| Trader status | ja, en gedaan — punt 12 is af |

**Waarom die beschrijving niet mee mocht.** Hij zegt *le cours est un
abonnement, demandé dès le premier écran*. Dat is waar voor 1.6 en onwaar voor
1.5, en 1.5 is wat Play op dat moment nog serveerde. Een winkelpagina die iets
anders belooft dan de app doet, is hetzelfde probleem dat op 3 december uit de
campagneteksten is gehaald — alleen staat het hier op de bladzijde zelf.

Dit is geen nieuwe ontdekking: het staat al in de kop van
`scripts/play-vermelding.mjs`, als de reden dat `--beelden` bestaat. De
teksten in `store/listing.*.md` lopen vooruit op de versie in de winkel, de
beelden niet. Wie alleen de Franse plaatjes wil rechtzetten draait dus
`npm run play -- --beelden` en niet `npm run play`.

**Het besluit: alles samen publiceren.** Niet de tekst nu en de app later,
maar één knop op de dag dat 1.6 is goedgekeurd. Managed publishing is daarvoor
gemaakt — wat klaarstaat blijft staan tot je drukt. Dan gaan de app, de tekst
en de beelden op hetzelfde moment live en klopt de bladzijde vanaf de eerste
seconde.

En dat is meteen de dag die in de nulmeting hieronder ingevuld moet worden.

## Nulmeting vóór de betaalmuur — 3 december

De stand op de dag dat 1.6 gebouwd is en vóór hij uitgerold is. Dit is het
"ervoor" van de vergelijking, en het is de enige die na publicatie niet meer te
maken is.

### Play — de winkel die verandert

| | | Bron |
|---|---|---|
| Vertoningen, 28 dagen tot 23 nov | 13,7K | Grow users |
| Installaties, 28 dagen tot 23 nov | 32 | Grow users |
| Eerste keren openen, idem | 15 | Grow users |
| Maandelijks actieve toestellen | 27 | Grow users |
| Conversie winkelpagina, 90 dagen | 37,02% | Grow users |
| Installaties totaal, 22 oktober | 36 | productieweg |
| Omzet totaal, 22 oktober | € 6,99 — één maandabonnement | console |
| **Nieuwe gebruikers, november** | *in te vullen* | `npm run downloads` |
| **Betaalde abonnementen, 3 december** | *in te vullen* | Play Console |
| **Dag van publiceren** | *in te vullen* | de dag dat je op *Wijzigingen publiceren* drukt |

De twee lege velden zijn de teller en de noemer van de breuk. De rest is
context.

### Apple — de winkel die niet verandert

Stand 28 november, de controlegroep.

| | |
|---|---|
| Eerste downloads | 233 |
| Betaalde plannen | 4 |
| Actieve plannen | 4 |
| Opbrengst | $162 |
| In-app aankopen | 16 |
| *Day 7 download to paid* | 2,68% |
| *Day 35 download to paid* | 3,73% |
| Opgezegd, 13 weken | 3 van 7 |

### Wat er op deze dag al anders is dan op 23 november

- De twee proefaanbiedingen bij Play staan **uit** sinds 3 december. Bij Apple
  staan ze nog aan. Zolang dat zo is verschilt er tussen de winkels meer dan
  alleen de betaalmuur — zie de drie verstoringen hieronder.
- 1.6 is gebouwd (versiecode 11) en nagemeten, maar nog niet uitgerold. Tot de
  dag van publiceren meet Play dus nog 1.5 met acht gratis lessen.

## 3 december: Play eerst, en wat dat van de rest vraagt

Besloten: **1.6 gaat eerst alléén naar Google Play.** Apple blijft voorlopig op
1.5, met de acht gratis lessen.

Drie redenen, en de derde is de sterkste:

1. **Apple kan niet.** De Paid Applications Schedule staat nog open, dus daar
   valt vandaag niets in te dienen. Play-eerst is daarmee nauwelijks een keuze.
2. **Play is de kleine winkel.** 36 installaties tegen 233 downloads bij Apple.
   Breekt de betaalmuur iets — een oude gebruiker die lessen kwijtraakt, een
   aankoopvenster dat nog een proef toont, een herstelknop die hapert — dan
   raakt het tientallen mensen en geen honderden. Dat soort fouten lees je in
   recensies, niet in een conversiecijfer.
4. **En er is geen Mac voor nodig.** De hele Play-keten — bouwen, de bundel
   nalopen, uploaden, publiceren — draait op Windows en in de browser.
   Nagelopen op 3 december: `docs/MAC.md` noemt Play en Android nergens, en
   het enige Mac-gebonden script is `scripts/ios-plist.mjs`. Apple's 1.6 wacht
   dus op twéé dingen: de Paid Applications Schedule én een Mac. Wat daar in de
   browser wél kan — de overeenkomst, het Small Business Program en de twee
   proefaanbiedingen — staat daar los van en kost geld zolang het blijft liggen.

3. **Play is de enige winkel waar de campagne te meten is.** De Play-links
   dragen `utm_campaign=fb-nl`, `fb-fr` en `fb-de`. De Apple-links zijn het
   kale winkeladres zonder providercode, want daarvoor moet er eerst een
   ASC-API-sleutel liggen. Wat de campagne bij Apple oplevert, is dus hoe dan
   ook onzichtbaar.

### Wat dit niet is: een meting

De verleiding is om dit een A/B-test te noemen. Dat is het niet, en de
rekensom staat al in deze repo: bij zes betaalde plannen verandert één klant de
conversie met zeventien procent (`growth-audit/03-conversion-audit.md`), en een
test met twee armen vraagt rond de duizend paginabezoeken per week
(`docs/WINKELGEREEDSCHAP.md`). Play zit op tientallen. Een verschil van een
procentpunt of twee tussen de winkels zegt niets.

Er liggen bovendien drie verstoringen overheen:

- **Meer dan de helft van de Play-installaties opent de app nooit** (32 tegen
  15 eerste keren openen, en op 3 november 39 tegen 17). Bij Apple is dat
  getal er niet. Een verschil kan dus uit dat lek komen in plaats van uit de
  betaalmuur.
- **De vier proefaanbiedingen.** Gaan die bij Play uit en bij Apple niet, dan
  verschillen er twee dingen tegelijk. Zet ze **alle vier** uit of **alle vier**
  aan; anders is de vergelijking betekenisloos vóór hij begint.
- **De commissie.** Google is 15% vanaf de eerste maand, Apple 30% tot het
  Small Business Program doorwerkt. Vergelijk daarom **plannen** en nooit geld.

### Het getal, en waar elke helft vandaan komt

Eén breuk, en hij staat al in `growth-audit/08-metrics-experiments.md`:

> **betaalde conversie = betaalde plannen / eerste downloads**

| | Teller | Noemer |
|---|---|---|
| Apple | ASC → Analytics → *Paid plans* | *First-time downloads* |
| Play | met de hand uit Play Console, of uit het earnings-rapport | `npm run downloads`, kolom **nieuwe gebruikers** |

Dat laatste staat niet voor niets zo: `downloadcheck.mjs` zegt zelf dat
*nieuwe gebruikers* het getal is dat naast Apple's *first-time downloads*
hoort, omdat allebei mensen tellen. *Installaties* telt gebeurtenissen en is
daarom hoger.

Voor de teller aan de Play-kant bestaat **geen script**. De Play Developer API
geeft alleen vitals; installaties komen als maandelijkse csv uit een
Cloud Storage-emmer, en geld en abonnementen staan daar niet in. Dat is
handwerk, elke keer.

En zet allebei de helften op **hetzelfde kalendervenster**. Apple's
abonnementsblok rekent over dertien voortschrijdende weken, de Play-tabel over
achtentwintig dagen; zo naast elkaar gelegd meet je de vensters en niet de app.
Neem hele kalendermaanden, en wacht een paar dagen — Google schrijft het
maandbestand achteraf.

### Doe dit vóór je publiceert

**Er is geen Play-nulmeting.** Het jongste geldcijfer voor Play in dit bestand
is van 22 oktober: één maandabonnement, € 6,99. Dat is zes weken oud en
onbruikbaar als vertrekpunt.

Zodra 1.6 gepubliceerd is, bestaat het "ervoor" niet meer. Noteer dus eerst,
op één dag:

| | |
|---|---|
| Nieuwe gebruikers bij Play, november | `npm run downloads` |
| Betaalde abonnementen bij Play, nu | Play Console |
| De dag dat je op *Wijzigingen publiceren* drukt | managed publishing staat aan, dus goedgekeurd is niet live — die dag is de scheidslijn, niet de goedkeuring |

### De teksten die nu per winkel verschillen

Zolang Apple op 1.5 staat, is elke zin die zegt *het abonnement wordt op het
eerste scherm gevraagd* onwaar voor een iPhone-lezer. Dat is geen muggenziften:
Apple's richtlijn 2.3.1 rekent een misleidende bewering ook buiten de App Store
aan.

**Rechtgezet op 3 december**, in de plakbare blokken die deze week de deur
uitgaan: vier blokken in `store/lancering/socials.md` en één in
`store/lancering/kanaal.md`. Wat eruit is, is telkens dezelfde bijzin. *De
cursus is een abonnement* en *na het betalen gaat alles in één keer open* zijn
in beide winkels waar, en dat is ook het argument dat verkoopt.

**Niet naar Apple sturen zolang 1.5 daar staat:**

| | |
|---|---|
| `store/listing.*.md`, kop *App Store* | beschrijft 1.6 |
| `store/appstore-eula.md` | idem, tweede plek met dezelfde tekst |
| `store/appstore-4.2-antwoord.md` | zegt dat er geen gratis les is |
| `store/keywords.md` | de nieuwe lijst kan alleen mee met een versie |
| Stap 7, review notes en App access | geldt nu alleen voor Google |

Bij Google is dat allemaal géén probleem: `npm run play` stuurt de
Play-secties, en die beschrijven de app die er dan ook werkelijk staat.

**Nog open, en het is jouw besluit:** de voorwaarden op darijaforkids.eu
(`src/i18n/terms.ts`) zeggen onvoorwaardelijk dat er zonder abonnement geen les
opengaat. Eén pagina, twee winkels. Een iPhone-gebruiker krijgt meer dan daar
staat, dus het valt de goede kant op — maar het klopt niet. Of daar een zin bij
moet, is een keuze over een juridische tekst en niet een die hier gemaakt
hoort te worden.

### De volgorde, bijgesteld

0. **Nulmeting Play** — zie hierboven. Dit is de enige stap die later niet meer
   kan.
1. Paid Applications Schedule accepteren (stap 1). Blokkeert Apple, niet Play,
   maar hij blokkeert wél de aanmelding voor het Small Business Program.
2. Small Business Program (stap 13), zodra 1 kan.
3. De proefaanbiedingen — **alle vier**, zie hierboven. Play is op 3 december
   gedaan; Apple staat nog open.
4. Beelden: `screenshots`, `playpakket`, `play -- --beelden`. `fr-FR` heeft nul
   telefoonschermen, dus de Franse pagina toont nu de beelden van de
   standaardvermelding. De campagne wijst daarheen.
5. Bouwen en insturen bij Play (stap 8 en 9). Apple overslaan.
6. Wachten tot het uitgerold is, en de dag opschrijven.
7. Dan de campagne.

## 30 november: zes dagen verder, nul verkopen, drie opzeggingen

Afgelezen uit App Store Connect → Analytics → Overview, stand 28 november.
Naast de nulmeting van 22 november hieronder.

| | 22 nov | 28 nov | |
|---|---|---|---|
| Eerste downloads | 216 | **233** | +17 |
| Opnieuw gedownload | 8 | 9 | |
| Vertoningen | 2,52K | 2,79K | |
| Bezoek aan de productpagina | 344 | 367 | |
| Updates | 83 | **83** | geen |
| Opbrengst | $162 | **$162** | **geen** |
| In-app aankopen | 16 | **16** | **geen** |
| Actieve plannen | 6 | **4** | −2 |
| Betaalde plannen | 5 | **4** | −1 |
| Maandelijks terugkerende omzet | $8 | $8 | |
| *Day 7 download to paid* | 2,43% | 2,68% | |
| *Day 35 download to paid* | 3,13% | 3,73% | |

**Lees de deltas met één voorbehoud.** Apple's abonnementsblok rekent over een
voortschrijdend venster van dertien weken — dat staat in hun eigen
documentatie, en het klopt met de getallen op het scherm: *net paid plans* 4 is
precies *plan starts* 1 plus *conversion to paid* 6 min *churned* 3. Of de
acquisitietegels hetzelfde venster gebruiken staat er niet bij. Een stijging is
dus zeker een stijging, maar een plus van 17 kan netto zijn.

### Het getal dat niet bewoog

**Zestien in-app aankopen, allebei de keren. $162, allebei de keren.** Wat het
venster ook is: er is in zes dagen geen aankoop bijgekomen, terwijl er wel
zeventien downloads bij kwamen. Bij de conversie van 2,68% hoort op zeventien
downloads ongeveer een halve aankoop, dus statistisch is nul geen schok — maar
het is ook geen ruis die de andere kant op had kunnen vallen.

### En het getal dat de verkeerde kant op bewoog

**Betaalde plannen van 5 naar 4, actieve van 6 naar 4.** In het venster van
dertien weken staan 7 aanwinsten (1 start, 6 omzettingen) tegen **3
opzeggingen**. Dat is ruim veertig procent van alles wat ooit is afgesloten.

Dat is nieuw in dit bestand. Alle aandacht ging tot nu toe naar de trechter
vóór de aankoop — het gratis deel, de betaalmuur, de winkelbladzijde — en op
deze schaal is wat er ná de aankoop gebeurt even groot. Vier betalende klanten
houden en drie verliezen is hetzelfde bedrag als drie nieuwe winnen, en het
tweede kost een campagne.

Niet overhaasten: drie opzeggingen op zeven is een getal uit een emmer met
zeven ballen. Maar het hoort vanaf nu bij elke meting, en als het bij de
volgende aflezing opnieuw rond de veertig procent staat, is het geen toeval
meer.

### Wat dit betekent voor de volgorde

**1.6 staat nog niet in de winkel.** De betaalmuur bij de download — het hele
besluit van 23 november — is gebouwd, getest en nooit ingestuurd. Alles wat de
campagne binnenbrengt landt dus op 1.5, met acht gratis lessen, in precies de
trechter waarvan op 22 november is vastgesteld dat hij 2,4% haalt.

De keten staat hierboven als punt 1 tot en met 10, maar hij heeft één schakel
die alles tegenhoudt: **de bijgewerkte Developer Program License Agreement**.
Die blokkeert het insturen van 1.6 én de aanmelding voor het Small Business
Program. Een handtekening die twee dingen vrijgeeft, en beide dingen zijn geld.

## 24 november: het eerste geld, en waar het per winkel staat

Twee consoles opengetrokken om een simpele vraag te beantwoorden — *waar zie ik
de uitbetalingen* — en het antwoord is in allebei de winkels een andere
bladzijde dan je zou denken. Het staat uitgeschreven in `docs/PAYMENTS.md`;
hier de korte versie en wat eruit bleek.

| | Apple | Google |
|---|---|---|
| Waar je het **inricht** | App Store Connect → **Business** | Play Console → *Manage account → Play apps settings → Monetization settings → Payments profile* |
| Waar je het **terugziet** | App Store Connect → **Reports** | *Manage account → Play apps reports → Financial* (een CSV), en `payments.google.com/merchant` voor het saldo |
| Wanneer | binnen 45 dagen na de fiscale maand | rond de 15e van de volgende maand |
| Drempel | 0,02 USD | € 1,00 |

Allebei de keren zat de val op dezelfde plek: de bladzijde waar je je
bankrekening invult is niet de bladzijde waar je je geld ziet. Bij Apple staat
het geld onder *Reports* en niet onder *Business*; bij Google staat het in een
download en niet op een scherm.

### Apple: oktober is afgerekend

| | |
|---|---|
| Opbrengst oktober | **€ 136,28** |
| Verkopen | 5 |
| Belasting en correcties | 0,00 |
| Regio | Euro-Zone (EUR) |
| Verwachte betaaldatum | **3 december 2026** |

Dit is de eerste echte afrekening, en hij maakt twee eerdere aantekeningen
preciezer. De **US$ 162** uit Analytics van 22 november is geen ander bedrag
maar een andere meting: een schatting, in dollars, over een andere periode. En
de zorg over de uitbetaalvaluta is weg — de regel heet *Euro-Zone (EUR)* en het
bedrag staat in euro's, ondanks dat de kolom *Royalty Currencies* bij de
bankrekening alleen USD noemt.

Vijf verkopen voor € 136,28 is € 27 netto per verkoop. Bij 70/30 en 21% btw
levert een jaarabonnement van € 59,99 ongeveer € 34,70 op en het e-boek van
€ 14,99 ongeveer € 8,70; de mengverhouding klopt dus ruwweg met wat er op
22 oktober over de verhouding e-boeken/abonnementen stond.

### Play: acht keer zo vaak gezien, evenveel installaties

Afgelezen uit *Grow users → Your performance on Play*, laatste 28 dagen
(27 oktober t/m 23 november), gemeten per toestel.

| | | |
|---|---|---|
| Vertoningen | **13,7K** | **+732%** |
| Installaties | 32 | +3% |
| Eerste keren openen | 15 | −6% |
| Maandelijks actieve toestellen | 27 | −25% |
| Retentie na 7 dagen | geen gegevens | |
| Conversie van de winkelpagina (90 dagen) | 37,02% | |

**Het getal dat telt is de combinatie van de eerste twee regels.** De app is
acht keer zo vaak getoond en dat heeft één extra installatie opgeleverd. Dat is
geen bereikprobleem meer; dat is de etalage. Wie de winkelpagina werkelijk
opent, installeert in 37% van de gevallen — dat is geen slecht cijfer. Het gat
zit ervoor: tussen gezien worden in een lijstje en doorklikken.

Daarmee verschuift het gewicht van punt 5 op de lijst hierboven. De
taalvrije uitgelichte afbeelding (`npm run marketing -- --darija`) en de beelden
per taal (`npm run play -- --beelden`) waren "nog even netjes maken voor de
campagne"; ze zijn nu het enige wat die 13,7K vertoningen in installaties kan
omzetten. Doe ze voor de campagne, niet erna.

**En het oude gat staat er nog**: 32 installaties tegen 15 eerste keren openen.
Op 3 november was dat 39 tegen 17. Meer dan de helft opent de app nooit, twee
metingen op rij. Met de betaalmuur bij de download wordt die groep duurder — ze
komen niet eens tot het aanbod.

## De lancering: volgende week, met aankondiging — besloten 2 oktober

Tot vandaag was het plan stil lanceren en later communiceren. Dat is nu een
datum geworden: **volgende week gaat het naar buiten, met aankondiging.** Dat
verandert de volgorde van alles wat eraan vooraf gaat.

**Eén beoordelingsronde, niet twee.** Bij Apple lag 1.1 (build 9) en bij Google
versiecode 7. Allebei worden ingetrokken. In plaats daarvan gaat er één versie
in: de versie die ook werkelijk gelanceerd wordt, met het nieuwe startscherm
erin. Twee rondes achter elkaar passen niet betrouwbaar in een week; één wel.

Wat je weggooit zijn een paar uur beoordeling, geen dagen — die inzendingen
liepen pas sinds vanavond.

**Intrekken gebeurt pas als de nieuwe bundels er zijn.** Niet eerder. Anders is
er een venster waarin er niets in de lucht is en nog niets klaar, en als er dan
iets tegenzit sta je met lege handen.

**Allebei de winkels gaan naar 1.4.** Apple stond op 1.1, Play op 1.3. Dat
verschil heeft op 1 oktober al tot een verkeerd advies geleid — er is toen
`--naam 1.1` geadviseerd terwijl 1.2 live stond. Apple mag van 1.1 naar 1.4
springen, dus vanaf nu is het één nummer voor één product.

| | Nu | Wat eruit gaat |
|---|---|---|
| App Store | 1.1 · build 9, in beoordeling | **1.4 · build 10** |
| Google Play | 1.3 · versiecode 7, in beoordeling | **1.4 · versiecode 8** |

Het draaiboek voor de dag zelf staat in `docs/GO-LIVE.md`, de teksten in
`store/lancering/`. `docs/LANCERING.md` is iets anders: het plan voor de negentig
dagen eromheen.

##### De winkelknop op de site werkt — 2 oktober

`npm run live -- --apple 6813964474`. De knoppen op darijaforkids.eu waren
uitgeschakelde spans met "Coming soon" erop, terwijl 1.0 sinds die ochtend in
de App Store stond: de voordeur van het product zei dat het product niet
bestond. Dat was het enige punt in de UX-audit waar bezoek verloren ging.

Nu is het een echte link naar `apps.apple.com/app/id6813964474`, en staan er 60
pagina's in 6 talen opnieuw. Geen dode links.

Google blijft op "binnenkort" tot versiecode 8 is goedgekeurd. De twee knoppen
staan los van elkaar in `make-site.mjs`, dus Apple aanzetten laat Google met
rust. Een knop naar een Play-pagina die nog niet bestaat is erger dan geen knop.

## Apple: 1.4 staat live — 4 oktober

De mail van App Store Connect: *"Review of your submission has been completed.
It is now eligible for distribution."* Ingediend 3 oktober 04:33 Pacific,
goedgekeurd binnen een etmaal. Eén inzending, één item geaccepteerd: **App
Version 1.4 for iOS**.

Dat is de eerste van de twee goedkeuringen die de lancering nodig heeft.

| | |
|---|---|
| App Store | **1.4 goedgekeurd** — eligible for distribution |
| Google Play | versiecode 8 (1.4) — stand onbekend vanaf hier, zie hieronder |

**De winkelknop op de site hoeft niet om.** `STORE.apple` staat sinds 2 oktober
al op `apps.apple.com/app/id6813964474` en dat adres werkte toen al, want 1.0
stond er. Er is op dit punt dus niets te doen aan de website; 1.4 schuift
onder hetzelfde adres.

### Vrijgeven is niet aankondigen — en vrijgeven moet nu

Op deze vraag ben ik op 4 oktober in het gesprek de mist in gegaan, dus hij
staat hier expliciet. *Moet 1.4 wachten tot Play ook zover is, omdat we samen
willen lanceren?*

**Nee.** Het besluit van 2 oktober koppelt die twee juist los: stap 2 is 1.0
stil vrijgeven, stap 5 is de opvolger er meteen achteraan sturen, en pas stap 8
is de aankondiging. Alleen stap 8 wacht op Play.

**En er is een reden om haast te maken.** Zolang 1.0 in de winkel staat, staat
het e-boeklek open: in build 7 komt het boek bij het jaarabonnement meteen vrij,
ook tijdens de proef van drie dagen. Afsluiten, pdf opslaan, op dag twee
opzeggen — nul betaald, een product van € 14,99 mee. 1.4 repareert dat
(`ebookVanaf` naast `ebook`: het boek komt er pas als de proefdag voorbij is én
de winkel dan nog zegt dat het abonnement loopt).

Stap 5 van dat besluit zegt daarom met zoveel woorden dat de opvolger zelfs op
*Automatically release* mag, "hoe eerder hij live staat hoe korter het
e-boeklek openstaat". 1.4 is op handmatig ingestuurd, dus het equivalent
daarvan is: nu op de knop drukken.

Wat vrijgeven **niet** doet: het kondigt niets aan, het raakt de website niet
(het Apple-adres stond al goed) en het verandert niets aan het Play-spoor.

**En het zet het slot niet terug op de aankopen.** Alleen een versie *in
beoordeling* maakt die velden alleen-lezen. Vrijgeven doet dat niet, dus het
raam blijft na het vrijgeven gewoon open voor het laatste open punt: de vier
talen bij de drie aankopen (`store/abonnement-teksten.md`). Dat raam sluit pas
als er een volgende versie wordt ingestuurd.

### Vrijgegeven — *Ready for Distribution*

Gedaan op 4 oktober. In App Store Connect staat bij iOS App nu **1.4 Ready for
Distribution**, en dat is de status ná het vrijgeven; *Pending Developer
Release* is weg.

**Daarmee is het e-boeklek dicht.** Dat was de hele reden om niet op Play te
wachten: in build 7 kwam het boek bij het jaarabonnement meteen vrij, ook
tijdens de proef van drie dagen.

Het duurt tot 24 uur voor 1.4 overal in de winkel staat. Wie 1.0 had, krijgt
hem via de gewone app-update binnen.

## 12 november: het gratis deel van vier naar acht lessen

`GRATIS_LESSEN` staat op `{ hruf: 3, groeten: 5 }`. Acht lessen in plaats van
vier, de hele groeten-unit erbij. En de eerste deelmijlpaal van 25 naar 20
woorden.

| | Was | Is |
|---|---|---|
| Lessen gratis | 4 van 74 | **8 van 74** |
| Woorden | **7** | **27** |
| Letters | 13 van 28 | 13 van 28 (ongewijzigd) |
| Diploma's haalbaar | 0 | **1** |
| Muur staat bij | les 5 | les 9 |
| **Deelkaart (WhatsApp)** | **onbereikbaar** | **vuurt** |
| Beoordelingsverzoek | onbereikbaar | nog steeds onbereikbaar |

Nagelopen met een gesimuleerde gratis gebruiker die alle acht lessen doet en
zijn 27 woorden vastzet: de deelkaart vuurt op 20 woorden, het
beoordelingsverzoek niet.

### Waarom acht en niet dertien

De audit stelde `{ hruf: 8, groeten: 5 }` voor — dertien lessen, twee hele
units. Dat is afgewogen en afgevallen op twee punten.

**Alle 28 letters zouden gratis worden.** `hruf` helemaal openzetten maakt
`letterOpSlot` permanent onwaar en zet het complete alfabetscherm open. De
aantekening bij `GRATIS_WOORDEN` in `store.ts` waarschuwt daar woordelijk
tegen: *"wie daarheen loopt komt bij alle 304 woorden en alle 28 letters, ook
zonder ooit een les te doen. Dan is het pad een formaliteit."* Met acht lessen
blijven het er 13 van de 28.

**En de muur zou naar les 14 schuiven.** Apple meet dat 83% van de conversies
tussen dag 7 en dag 35 valt (zie hieronder). Bij een product dat toch al traag
gekocht wordt, is het gratis deel verder oprekken de verkeerde kant op.

> **Die 83% is op 24 november nagemeten en houdt geen stand.** Day 7 staat op
> 2,43% en day 35 op 3,13% — 0,70 procentpunt, geen factor zes. De 14,3% waar
> dit op rustte, was afgelezen op een day-35-cohort dat toen nog bijna leeg
> was. Er is geen lange staart: wie koopt, koopt snel. Zie de kop van
> 24 november bovenaan dit bestand.

Acht lessen leveren **dezelfde 27 woorden** als dertien, want `hruf` bevat
geen woorden — het zijn de letters. Alle winst, de helft van de kosten.

### Drie fouten in mijn eigen audit, nu gerepareerd

**`growth-audit/05` beweerde dat beide groeilussen opengingen.** Dat klopt
niet. Het beoordelingsverzoek vuurt na drie diploma's
(`DIPLOMAS_VOOR_VRAAG`) en een gratis gebruiker haalt er één. Die lus blijft
dicht — bewust: de drempel verlagen tot wat gratis haalbaar is, zou de vraag
om een beoordeling precies laten samenvallen met het moment waarop het slot
dichtgaat, en dat is wat de aantekening bij die constante juist wilde
vermijden.

**De deelkaart zou ook met 27 woorden niet gevuurd hebben.** De drempel stond
op 25, dus 93% van je woorden beheersen — en met een `bump` van 0,22 per goed
antwoord kost elk woord ongeveer vier juiste herhalingen. Daarom nu 20: 74%,
nog steeds verdiend, en haalbaar. Voor wie betaalt verandert er vrijwel niets.

**En de trechtermeting zag de muur niet.** `TREDEN` ging van negen naar tien
waarden met 8 erbij; zonder dat werd de belangrijkste stap van de hele
trechter nergens geteld. `gratisop.test.ts` legt de twee nu naast elkaar.

### Wat dit buiten de repo kost

Ik heb dit eerder "één constante" genoemd. Dat was het niet. Bijgewerkt in de
repo: de app-teksten in zes talen, de voorwaarden, de licentieovereenkomst,
de zes winkelteksten, de website, het antwoord op richtlijn 4.2 en de
controlelijst in `store/lancering/kanaal.md` — die stond zelf met het oude
getal naar de bron te wijzen die hem weerlegde.

**Wat jij moet doen, en wat niet meer te repareren valt:**

| Waar | Wat |
|---|---|
| App Store Connect | de beschrijving in zes talen overtypen uit `store/listing.<taal>.md` |
| App Store Connect | de licentieovereenkomst vervangen door `store/appstore-eula.md` |
| App Store Connect | de review-schermafdrukken bij de drie aankopen opnieuw: `npm run reviewshot` |
| Play Console | de volledige beschrijving in zes talen, zelfde bron |
| Beide | winkelschermafbeeldingen tonen nu acht open lessen: `npm run screenshots` |
| **De reclamefilms** | **zeggen ingesproken "de eerste vier lessen zijn gratis". Niet te repareren zonder opnieuw opnemen.** `store/lancering/reclamefilm.md` draagt nu een waarschuwing bovenaan. |
| Socialkaarten | de kaart `4-gratis` heeft het getal in de PNG. Opnieuw genereren of niet meer gebruiken. |
| Al geplaatst | de lanceermail en de berichten in de groepen zeggen vier. Deels te bewerken, deels niet. |

Niets hiervan blokkeert de app zelf — die klopt nu. Het is de buitenkant die
achterloopt tot je ze bijwerkt.

## 12 november: de trechtermeting is gebouwd, en staat uit

De meting uit `growth-audit/08-metrics-experiments.md` is er. Negen tellers,
een eigen tabel in de bestaande D1, een route op de eigen worker, en
`npm run cijfers` om het terug te lezen. **En hij staat uit** -- één regel in
`src/engine/telbesluit.ts`. Die regel is geen vergetelheid, zie hieronder.

### Wat er geteld wordt

| Teller | Wanneer |
|---|---|
| `start` | de app is open, hoogstens één keer per dag per toestel |
| `welkom_af` | het welkomstscherm is doorlopen |
| `aanbod_zien` / `aanbod_later` | het eenmalige abonnementsaanbod, en wie "later" koos |
| `les_af:1` t/m `les_af:74` | hoe diep iemand in het pad kwam, in negen treden |
| `gratis_op` | het slot bereikt: de laatste gratis les af |
| `paywall_zien` | het abonnementsscherm geopend |
| `koop_start` | een aankoop gestart bij de winkel |
| `deel_zien` | de deelkaart getoond |
| `beoord_zien` | om een winkelbeoordeling gevraagd |

Wat er meegaat is de dag (niet het tijdstip), de taal, het soort toestel en
het versienummer. Geen gebruikers-id, geen apparaat-id, geen sessie, geen ip,
niets van het kind. De server telt op en bewaart alleen het totaal.

### Twee dingen die ik kleiner heb gemaakt dan gevraagd

**`les_af:<lesid>` is `les_af:<trede>` geworden.** De verkenning vond dat
`privacy.ts` belooft dat de app *niets van het oefenen* naar een server
stuurt, en "hruf-3 was op 18 november af" is precies dat. Een trede zegt
alleen hoe ver iemand kwam, en dat is wat de trechter nodig heeft.

**`deel_klik` bestaat niet.** `engine/delen.ts` belooft: *"De app ziet niet of
er iets verstuurd is, aan wie, of hóe vaak."* Een teller op die knop legt dat
laatste letterlijk vast. Alleen `deel_zien` dus -- onze eigen kaart op ons
eigen scherm. Ik had dit gemeld en geen antwoord gehad; bij een belofte die
zwart op wit staat is de voorzichtige kant de juiste, en `deel_zien` bewijst
nog steeds wat de audit nodig had: dat die kaart nu onbereikbaar is.

### Waarom hij uit staat

Het aanzetten is geen technische handeling. Het verandert wat de app over
zichzelf verklaart op vier plaatsen buiten deze repository, en **een onjuiste
privacyverklaring is bij Apple een afwijzingsgrond op zichzelf** -- zwaarder
dan deze meting ooit waard is.

| Wat | Nu | Wordt |
|---|---|---|
| **Apple App Privacy** | *Data Not Collected* | *Usage Data → Product Interaction*, **Linked: nee**, **Tracking: nee** |
| **Google Data Safety** | verzamelt geen gegevens | **verzamelt: ja, deelt: nee**, *App activity → App interactions* |
| **`docs/APPLE-1.3.md`** | "we do not count installs, sessions, screen views" | die zin wordt onjuist; het *antwoord* op vraag 1 blijft nee (geen SDK, geen derde partij) |
| **`privacy.ts`, veld `updated`** | de oude datum | de datum van de wijziging, zes keer |

Let bij Google op één vraag: *"Is deze gegevensverzameling optioneel?"*
Zolang de trechter altijd loopt is het eerlijke antwoord **vereist**, en dat is
op een app onder het Families-beleid een zichtbaar label. Wil je "optioneel"
kunnen aanvinken, dan hoort er een uit-schakelaar bij Instellingen -- dat is
een productbesluit en het hoort vóór het invullen genomen te worden.

Wat in de Kinderen-categorie verboden is, is analytics van **derden**. Dat
blijft nee: er komt geen SDK bij, de tien productie-afhankelijkheden
veranderen niet, en het eindpunt staat in onze eigen worker naast
`/aanmelden`. Dat onderscheid draagt het hele antwoord, dus laat het nooit via
een dienst van buiten lopen.

**De verklaring kan niet uit de pas lopen.** `i18n/privacy.ts` leest dezelfde
constante en schrijft de ene of de andere alinea, in alle zes de talen.
Nagelopen door de schakelaar om te zetten: dan valt er precies één test om --
de wacht zelf -- en schuiven alle zes de talen mee naar de versie die
beschrijft wat er weggaat. Staat hij uit, dan belóóft de app dat er niet
geteld wordt én telt hij niet.

### Wat de cijfers wel en niet zijn

Een ondergrens. Wat offline gebeurt gaat verloren (geen wachtrij, met opzet:
een dag die klopt is hier meer waard dan een totaal dat klopt). Het eindpunt
is open, want de app kan geen geheim dragen -- de witte lijst begrenst wát er
geteld kan worden, niet hoe vaak. En `aanbod_zien` en `beoord_zien` tellen
getoonde kaarten en geen mensen.

Lees dus de verhoudingen tussen de stappen, en vergelijk weken met weken.
`npm run cijfers` drukt het zo af.

### Opdrachten

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run cijfers } else { "darija-kids niet gevonden onder $HOME" }
```

De tabel staat nog niet op de echte database. Dat gaat zo, en het is een
handeling naar buiten, dus doe hem zelf:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run schema } else { "darija-kids niet gevonden onder $HOME" }
```

De route en de tabel zijn lokaal nagelopen met een echte worker: een geldige
telling komt erin, een tweede telt op, en een verzonnen naam, een niet-
bestaande trede, een SQL-injectie in het naamveld en een datum in 1999
schrijven alle vier niets. Alle vier kregen 200, want een foutcode laat een
app opnieuw proberen op iets wat al gelukt kan zijn.

## 10 november: de audit, en drie dingen die hierboven niet meer kloppen

In `growth-audit/` staat een volledige doorlichting: product, techniek,
conversie, marketing, prijs, concurrentie, plan, meting. Negen documenten, met
bij elke bewering of hij **BEWEZEN**, **WAARSCHIJNLIJK**, **HYPOTHESE** of
**ONBEKEND** is. Wie één ding leest: `growth-audit/09-executive-summary.md`.

De korte uitkomst, omdat hij de vraag omdraait: **de conversie is niet het
probleem, het volume is dat.** 5 betaalde plannen op 149 downloads is 3,4%, en
dat is voor een consumentenapp van vijf weken normaal tot goed. Er zijn drie
downloads per dag. MRR is ongeveer € 38.

En de app kan niet uit zichzelf groeien, want beide ingebouwde
groeimechanismen zitten achter de betaalmuur:

| Mechanisme | Drempel | Gratis plafond | Bereikbaar? |
|---|---|---|---|
| WhatsApp-deelkaart | 25 onthouden woorden | **7 woorden** | **nee** |
| Verzoek om winkelbeoordeling | 3 diploma's | **0 haalbaar** | **nee** |

Nagerekend uit `MIJLPALEN` in `src/engine/delen.ts` en
`DIPLOMAS_VOOR_VRAAG` in `src/engine/beoordeling.ts:42`, tegen
`GRATIS_LESSEN = { hruf: 3, groeten: 1 }` in `src/engine/store.ts:35`. Vier
lessen van de 74 staan open: 7 woorden, 13 letters, nul diploma's.

### Wat hieronder niet meer klopt

**1. Het jaarabonnement verkoopt wél.** Op 22 oktober staat hier dat er nog
geen jaarabonnement omzet had opgeleverd. Dat was toen waar en is het niet
meer: ASC In-App Purchases op 10 november geeft **9 maand en 4 jaar**. Bijna
een derde van de kopers kiest het duurste plan.

**2. Dit is geen Nederlands product.** Per territorium: **Nederland 9,
Duitsland 2, Frankrijk 2.** Dat is 31% van de aankopen van buiten Nederland,
en in Duitsland is nooit iets gedeeld. Daar komt Qatar bij: op 9 november een
e-boek van QAR 63,00 en een proefperiode op het maandabonnement, allebei
volledig koud.

Dat maakt de onvertaalde klankbeschrijvingen van het alfabet duurder dan ze
leken. `src/content/alphabet.ts` heeft geen taalvariant — `ContentPack` kent
geen `letters`-veld — dus een Duitse of Franse gebruiker leest daar
Nederlands. 28 letters × 5 talen. Twee keer eerder gemeld, nog steeds open.

**3. De negatieve weekbalk is geen gat in de betaalketen.** De opbrengstgrafiek
over 26 weken toont één negatieve week van ongeveer US$ −50. In het totaal zit
niets onverklaard: **US$ 114 / US$ 163 = 69,9%**, en dat is exact de
70/30-verdeling van Apple. Het is dus waarschijnlijk één terugbetaling binnen
een kloppend geheel. **Wát het was staat nog open** — op te zoeken onder
*Payments and Financial Reports* — dat is **Reports** in de bovenbalk van App
Store Connect, niet Business — week 2–8 november.

### Wat alleen jij kunt opzoeken, en het kost een half uur

1. **Proefconversie.** ASC → Subscriptions → Trial conversion. Dit is het
   enige echte conversiecijfer dat vandaag al bestaat en nog niemand heeft
   bekeken. Het beslist of drie dagen proef werkt.
2. **De negatieve weekbalk**, zie hierboven.
3. **Play: installaties tegen eerste keren openen.** De tabel van 3 november
   zegt 39 acquisities, 17 eerste keren openen én 38 maandelijks actieve
   toestellen. Die drie kunnen niet alle drie waar zijn. Opent werkelijk maar
   de helft, dan is dat het grootste lek in het hele dossier.
4. **Hoeveel mailadressen** er via het ouderscherm zijn aangemeld.

### De vijf prioriteiten

| # | Wat | P | Werk |
|---|---|---|---|
| 1 | Eerstelijns trechtermeting — anoniem, geen derden (Kinderen-categorie) | **P0** | 1–2 dagen |
| 2 | Campagneparameters op elke winkellink | **P0** | 2 uur |
| 3 | Gratis deel naar `{ hruf: 8, groeten: 5 }` — zet beide groeiloops aan | **P1** | 1 dag |
| 4 | Dagelijkse herinnering standaard aan (`store.ts:512` staat op `false`) | **P1** | 1 uur |
| 5 | Positioneren als kindercursus in plaats van als Darija-app | **P1** | 1 dag, geen code |

Nummer 2 is het eerste dat ik zou doen, en niet omdat het de grootste impact
heeft: het is de enige fout hier die zich blijft herhalen en niet te
herstellen is. De vijftien groepen van 3 november zijn niet meer toe te
rekenen; de volgende vijftien hoeven dat niet te zijn.

Nummer 5 kan nu voor het eerst. Apple wees 1.0 twee keer af omdat de
ondertitel zei dat de app voor kinderen is terwijl hij niet in de
Kinderen-categorie stond (`docs/APPLE-2.3.8.md`). Hij staat er nu in. Die
beperking is weg en is nog niet opgepakt.

**Er is in deze ronde niets aan de app gewijzigd**, geen prijs aangepast en
geen winkelinstelling aangeraakt. Dit was diagnose.

## 5 november: handelaarsstatus, voor februari

Google vraagt om een verklaring onder de Digital Services Act. **Het antwoord
is "This is a trader account".** Venship is een ingeschreven eenmanszaak met
een btw-nummer die abonnementen en een e-boek verkoopt; dat valt onder de
definitie die Google zelf geeft -- *acting for purposes relating to their
trade, business, craft, or profession*. Non-trader zou een onjuiste verklaring
zijn, en Google legt hem naast de gegevens bij het betaalprofiel.

Niet antwoorden is geen optie: vanaf februari gaan apps zonder voltooide
verklaring uit de EU.

**Wat eraan vastzit, en wat je vooraf bekijkt.** De DSA wil dat een koper weet
bij wie hij koopt, dus de contactgegevens komen op de Play-pagina te staan. Bij
een eenmanszaak is dat het opgegeven adres, en dat is vaak het huisadres. Het
venster laat je de gegevens nakijken voordat je afrondt -- doe dat, en kijk
specifiek welk adres publiek wordt. Een zakelijk adres of postbus lost het op,
maar dat moet vooraf geregeld zijn.

Daarna vraagt Google per app nog een eigen bevestiging plus een
voorwaardenlink, onder **App content**:
`https://darijaforkids.eu/voorwaarden`.

**En Apple heeft dezelfde verplichting**, onder *Business* in App Store
Connect. De app staat live in de EU, dus daar geldt dezelfde deadline. Na te
kijken of dat al compleet is.

Dit komt terug bij de tweede app -- zie `docs/TWEEDE-APP.md`.

## 3 november: een Facebook-campagne, en de stand ervoor

**Vandaag is er voor het eerst bewust en op grote schaal gedeeld in
Facebookgroepen**, met de films en de teksten uit deze week. Tot nu toe
gebeurde dat verspreid en ongedateerd, waardoor elke beweging in de cijfers
achteraf aan van alles toegeschreven kon worden. Dit is de eerste ingreep met
een datum eronder.

Daarom staat hieronder de stand van vlak ervóór. Niet de optelsommen -- die
lopen vanzelf op en zeggen weinig -- maar het tempo per dag, want dat is wat
een campagne hoort te veranderen.

**De uitgangspositie, gemeten over 27 oktober tot 1 november:**

| Per dag | |
|---|---|
| Vertoningen | 50,0 |
| Paginabezoeken | 3,8 |
| Downloads | 3,0 |
| Opbrengst | $10,80 |

| Verhouding | |
|---|---|
| Bezoek per vertoning | 7,6% |
| Download per bezoek | 78,9% |
| Opbrengst per download, cumulatief | $1,05 |

**De tellers op het moment van delen:**

| Apple (1 nov) | | Play (3 nov) | |
|---|---|---|---|
| Vertoningen | 1460 | Installaties | 38 |
| Paginabezoeken | 233 | Toestelacquisities (28 dgn) | 39 |
| Eerste downloads | 149 | Eerste keren openen (28 dgn) | 17 |
| Herdownloads | 6 | Maandelijks actieve toestellen | 38 |
| In-app aankopen | 12 | Omzet | € 6,99 |
| Opbrengst | $156 | Install base | 84,4% |
| Actieve plannen | 5 | | |
| Betaalde plannen | 5 | | |
| Updates | 75 | | |

**Wanneer kijken, en waarnaar.** Een Facebookpost doet zijn werk in twee tot
drie dagen en heeft daarna een staart van een week. Meet dus op **10 november**
(een week) en op **17 november** (twee weken), en zet er telkens het aantal
dagen onder zodat het tempo vergeleken wordt en niet de optelsom.

Vier dingen zeggen iets, in deze volgorde:

1. **Vertoningen per dag.** Dit is het enige wat een campagne direct raakt.
   Gaat dit niet omhoog, dan is de post niet gezien en heeft de rest geen
   betekenis.
2. **Bezoek per vertoning.** Stond op 7,6% en zakte al weken. Komt er publiek
   via een gedeelde link, dan hoort dit juist omhoog te gaan -- die mensen
   klikken gericht. Blijft het laag terwijl de vertoningen stijgen, dan komt
   de groei uit de winkel zelf en niet uit Facebook.
3. **Downloads per dag.** Stond op 3,0.
4. **Betaalde plannen.** Stond op 5. Dit is het traagste getal van de vier: de
   proef duurt drie dagen en een deel van de mensen twijfelt langer. Hieraan
   meten binnen een week heeft geen zin.

**Waar je het opzoekt.** Niet in een teller op de website: `darijaforkids.eu`
meet alleen bezoeken aan die site, en een download gebeurt in de winkel. Daar
komt bij dat de posts rechtstreeks naar de winkels linken, dus er loopt
nauwelijks iemand langs de site.

Het staat in de consoles zelf. Bij Apple onder **Acquisition → Sources**: daar
worden vertoningen en downloads uitgesplitst naar App Store Search, App Store
Browse, **Web Referrer** en **App Referrer**. Wie vanuit Facebook op een link
klikt komt binnen als een van die laatste twee -- App Referrer vanuit de
Facebook-app, Web Referrer vanuit een browser. Bij Google onder **Grow users →
Acquisition reports**, met een uitsplitsing naar zoeken, verkennen en externe
verwijzers.

Dezelfde dagvertraging geldt daar, dus de dag zelf staat er nog niet op.

**Wat deze meting niet kan.** Vijftien groepen uit elkaar houden. `Sources`
laat zien dát er verkeer van buiten kwam, niet uit welke groep of welke post.
Daarvoor zijn campagnelinks nodig -- het tabblad **Campaigns** onder Acquisition
bij Apple, de URL-bouwer bij Google. Zonder die links is het enige verdere
bewijs het verschil in tempo rond deze datum. Wil je dat de volgende keer
wél hard kunnen maken, dan is daar gereedschap voor in allebei de consoles --
zie de notitie over campagnelinks in `docs/CODES.md`.

## 3 november: minder downloads, veel meer geld

| | 20 okt | 26 okt | **1 nov** |
|---|---|---|---|
| Vertoningen (Apple) | 742 | 1150 | **1460** |
| Productpaginabezoeken | 170 | 210 | **233** |
| Eerste downloads | 108 | 131 | **149** |
| In-app aankopen | 7 | 10 | **12** |
| Opbrengst | $54 | $102 | **$156** |
| Actieve plannen | 3 | 4 | **5** |
| Betaalde plannen | 2 | 3 | **5** |
| Updates | 1 | 70 | **75** |

Per dag:

| | 13→18 okt | 18→20 okt | 20→26 okt | **27 okt→1 nov** |
|---|---|---|---|---|
| Downloads per dag | 8,6 | 8,0 | 3,8 | **3,0** |
| Opbrengst per dag | $1,20 | $0,00 | $8,00 | **$10,80** |

**De downloads zakken door en de opbrengst versnelt.** Dat is geen
tegenstelling maar precies waarvoor 1.5 gebouwd is. Per download:

| | 20 okt | 26 okt | **1 nov** |
|---|---|---|---|
| Opbrengst per download | $0,50 | $0,78 | **$1,05** |

Cumulatief verdubbeld in twaalf dagen. Marginaal is het sterker: de 41
downloads sinds 20 oktober brachten $102 op, ofwel $2,49 per stuk, tegen $0,50
voor alles daarvoor.

**Betaalde plannen gingen van twee naar vijf.** Het oude cohort zette 2 van de
108 om (1,9%); sindsdien kwamen er drie bij op 41 downloads (7,3%). Vier keer
zo goed — maar dat getal is een bovengrens, want er staan ook 75 updates
tegenover: een deel van die drie kan net zo goed een bestaande gebruiker zijn
die 1.5 binnenkreeg en het aanbod voor het eerst zag. Welke van de twee het is,
valt met deze aantallen niet uit elkaar te trekken. Dat het aanbod werkt staat
wel vast.

**Vijf actieve plannen tegen vijf betaalde:** er zit er nu geen meer in zijn
proefperiode. En *monthly recurring revenue* staat voor het eerst op een
getal in plaats van op *Not Enough Data*: $8. Bij vijf plannen zegt dat nog
niets over de hoogte, alleen dat de teller loopt.

**De laatste twee aankopen waren samen $54**, dus $27 per stuk. Een
maandabonnement levert netto $5,30 op en een e-boek $11,40; daar zit dus iets
groters bij, en een jaarabonnement is de enige kandidaat. Dat zou het eerste
zijn.

**Het bereik zakt nu ook.** 72 → 68 → 50 vertoningen per dag. De doorklik
blijft laag (7,6%), maar wie wél doorklikt downloadt in 79 procent van de
gevallen — terug op het niveau van de eerste week. Bij negentien
paginabezoeken in vijf dagen is dat een ruw getal.

**En Play loopt nu echt niet mee.** Op 3 november: 38 installaties, 39
toestelacquisities over 28 dagen, en een omzet van € 6,99 -- precies één
maandabonnement, onveranderd sinds 22 oktober. In twaalf dagen geen enkele
nieuwe betalende klant, terwijl Apple er drie bij kreeg. Android is daarmee 20
procent van de downloads en 5 procent van de opbrengst.

Twee dingen die daar wél goed staan: *Publishing overview* meldt geen
onuitgegeven wijzigingen, dus 1.5 is volledig uit, en de **install base staat
op 84,4%** -- van wie hem installeerde heeft ruim vier op de vijf hem nog. Het
betaalscherm jaagt dus niemand weg; dat was het risico van deze release en het
is er niet.

**Eén getal daar is het nakijken waard: 39 toestelacquisities tegen 17 eerste
keren openen.** Klopt dat, dan installeert meer dan de helft de app en opent
hem nooit -- een ander en ernstiger probleem dan tegenvallend bereik, want dat
gebeurt vóór het betaalscherm. Te scheiden onder *Grow users → Store
performance*: veel bezoekers en weinig installaties wijst op de listing, weinig
van allebei op het bereik. Op 22 oktober stond dat veld nog op een streepje,
dus het kan ook een meting zijn die net begonnen is.

**En de belastinggegevens voor Ierland staan er nog open** bij het
betaalprofiel. Bij € 6,99 omzet kost dat niets, maar het blijft staan tot het
ingevuld is. Je vindt het onder *Manage account → Play apps settings →
Monetization settings → Payments profile*, in de sectie *Settings* achter
*Manage settings*. (Hier stond "zie de notitie bij 24 oktober"; die notitie
bestaat niet — nagelopen op 24 november, Ierland komt in dit bestand verder
nergens voor.)

**Wat dit verandert aan de volgorde.** De diagnose van 28 oktober blijft staan
-- het zoekresultaat is waar het breekt -- maar de urgentie verschuift. Een
bezoeker is nu vijf keer meer waard dan in september, en dat maakt elke vorm
van bereik vijf keer rendabeler dan ze toen was. De makerscode is daarmee niet
alleen een goed idee maar het best renderende ding op de lijst, want die brengt
warm publiek en dat converteert op tientallen procenten in plaats van op zeven.

## 28 oktober: de warme golf is op

| | 13 okt | 18 okt | 20 okt | **26 okt** |
|---|---|---|---|---|
| Vertoningen (Apple) | 365 | 598 | 742 | **1150** |
| Productpaginabezoeken | 85 | 141 | 170 | **210** |
| Eerste downloads | 49 | 92 | 108 | **131** |
| In-app aankopen | 4 | 7 | 7 | **10** |
| Opbrengst | $48 | $54 | $54 | **$102** |
| Actieve plannen | — | — | 3 | **4** |
| Betaalde plannen | — | 2 | 2 | **3** |
| Updates | — | — | 1 | **70** |

Per dag, tussen de metingen:

| | 13→18 okt | 18→20 okt | **20→26 okt** |
|---|---|---|---|
| Vertoningen per dag | 46,6 | 72,0 | **68,0** |
| Downloads per dag | 8,6 | 8,0 | **3,8** |
| Bezoek per vertoning | 24,0% | 20,1% | **9,8%** |
| Download per bezoek | 76,8% | 55,2% | 57,5% |

**Het bereik houdt stand en de downloads halveren.** Achtenzestig vertoningen
per dag, bijna evenveel als de week ervoor, maar 3,8 downloads per dag tegen
8,0. Het breekt op één plek: van vertoning naar paginabezoek. Dat was 24
procent, toen 20, en nu 9,8.

De stap daarna doet het nog steeds goed — 57 procent van wie de pagina opent
downloadt, cumulatief 131 van de 210. **De pagina overtuigt dus nog net zo
goed als eerst; er komt alleen een heel ander soort mens langs.**

Dat is wat er gebeurt als de eerste golf op is. De eerste honderd downloads
kwamen van bekenden die een link volgden en toch al nieuwsgierig waren; een
vertoning was toen bijna een bezoeker. Wat er nu bij komt, ziet de app ergens
in een lijst staan en kijkt verder. Voor die mensen beslist niet de
winkelpagina maar wat er in het zoekresultaat zelf staat: het pictogram, de
naam, de ondertitel en de eerste twee schermafdrukken.

**Dat verschuift waar het werk ligt.** Tot nu toe was de diagnose "niemand
ziet ons". Dat klopt niet meer: ruim duizend vertoningen. Het is nu "ze zien
ons en klikken niet". Zoekwoorden brengen vertoningen, en die zijn er al —
wat er mist is de reden om te tikken. De schermafdrukken en de ondertitel
staan dus hoger op de lijst dan de zoekwoorden uit `store/keywords.md`,
en allebei kunnen ze alleen mee met een nieuwe versie.

**De opbrengst is bijna verdubbeld: $54 → $102.** Dat is +$48 op drie
aankopen, oftewel zestien dollar per aankoop — meer dan een maandabonnement
($5,30) en meer dan een e-boek ($11,40) netto opleveren. Er zit dus iets
groters bij, en het eerste betaalde jaarabonnement is de waarschijnlijkste
kandidaat. Na te kijken onder Sales per product, zoals op 22 oktober.

Vier actieve plannen tegen drie betaalde: er zit er één in zijn proef, en
*conversion to paid* staat op twee.

**Zeventig updates op 131 installaties.** Ruim de helft van de bestaande
gebruikers draait nu 1.5, dus het betaalscherm bij de eerste start begint
echt te meten. Op 20 oktober stond die teller nog op één.

**Play blijft vlak.** Rond de 35 gebruikers, al een week, terwijl Apple er in
zes dagen 23 downloads bij deed. Wel voor het eerst iets buiten de Lage
Landen: Frankrijk en Italië staan er allebei met één.

## 24 oktober: build 11 ligt bij Apple

| | |
|---|---|
| App Store | **1.5 · build 11 — live sinds 24 oktober**, *Ready for Distribution* |
| Play | **1.5 · versiecode 10 — live sinds 24 oktober 19:49**, 100% uitgerold |

Daarmee is 1.5 voor het eerst bij allebei de winkels aangeboden. Tot nu toe
serveerde de App Store nog 1.4 uit build 10 van 3 oktober, en dat is waarom
Apple maar één enkele update-download op 108 installaties meldde.

**Drie dingen gingen onderweg mis, alle drie nu vastgelegd:**

1. De eerste bouw kwam uit commit `0b729a7` van 3 oktober, 96 commits achter.
   De `git pull` was niet gelukt en het script bouwde gewoon door. Dat stopt
   nu (`scripts/lib/stand.mjs`); zie de notitie bij 22 oktober.
2. Het wolkje in de Xcode-werkbalk en het menu *Integrate* openen Xcode Cloud,
   niet de upload. Dat liep vast op een melding die als een fout in de app
   leest. Staat in `docs/MAC.md` bij C6.
3. De Apple-sessie in Xcode was verlopen — de vorige upload was 3 oktober.
   *Unable to authenticate* naast *No App Store Connect access for the team*,
   twee regels voor hetzelfde adres. Staat in `docs/MAC.md` onder *Als er iets
   misgaat*, met de Transporter-omweg erbij.

**Gedaan in App Store Connect.** Versie 1.5 bestond daar nog niet -- een
geuploade build hangt nergens aan tot je de versie zelf aanmaakt met het ⊕
naast *iOS App*. Daarna build 11 gekozen, de tekst uit
`store/wat-is-nieuw-1.5.md` per taal erbij, en ingestuurd.

**Apple deed het dezelfde dag.** Ingestuurd om 13:42, voor 19:18 stond de
versie op *Ready for Distribution* -- dat is de status ná publicatie; bij
*Manually release* had er *Pending Developer Release* gestaan. 1.5 stond dus
automatisch vrij, en het betaalscherm bij de eerste start is vanaf nu wat een
nieuwe iPhone-gebruiker ziet.

Vijf uur en een half van insturen tot in de winkel. Bij 1.4 duurde dat een dag;
daar viel niets uit af te leiden, en nu dus ook niet.

**Play stond vier dagen in beoordeling en werd op 24 oktober goedgekeurd.**
Daarna bleef 1.4 gewoon de versie die mensen kregen -- managed publishing staat
aan, en goedgekeurd is dan niet hetzelfde als live. Het verschil was zichtbaar
aan twee vinkjes: 1.5 blauw met *Goedgekeurd*, 1.4 groen met *Beschikbaar op
Play*. Na de knop *Wijzigingen publiceren* stond 1.5 om 19:49 op 100%.

Google deed er vier dagen over en Apple vijfenhalf uur, en tóch stond Apple
eerder in de winkel -- puur door die ene instelling.

**Daarmee draait 1.5 in allebei de winkels.** Het betaalscherm bij de eerste
start, de proefperiode van drie dagen en de prijs uit de winkel zelf zijn vanaf
nu wat een nieuwe gebruiker ziet, op iOS en op Android.

**Wat nu te volgen is.** Niet *day 7 download to paid* -- dat percentage zakt
mechanisch zolang het aantal downloads stijgt. Wel: het aantal betaalde
plannen, en het aantal gebruikers tegenover het aantal installaties. Play meldt
35 gebruikers op 38 installaties; zakt dat verschil hard zodra 1.5 overal
binnen is, dan vraagt het betaalscherm te vroeg. Dat is het enige echte risico
van deze release, en het is aan dat ene getal te zien.

**En wat het oplevert komt niet meteen.** De 108 bestaande iPhone-gebruikers
zien het aanbod bij de eerste start pas als ze de app bijwerken; wie nieuw
downloadt krijgt het direct. De cijfers over het betaalscherm zijn dus pas na
een week of twee iets waard.

## 22 oktober: meer ogen, evenveel downloads

| | 13 okt | 16 okt | 17 okt | 18 okt | **20 okt** |
|---|---|---|---|---|---|
| Vertoningen (Apple) | 365 | 508 | 549 | 598 | **742** |
| Productpaginabezoeken | 85 | 119 | 128 | 141 | **170** |
| Eerste downloads | 49 | 74 | 82 | 92 | **108** |
| In-app aankopen | 4 | 5 | 5 | 7 | **7** |
| Opbrengst | $48 | $48 | $48 | $54 | **$54** |
| Betaalde plannen | — | 1 | 1 | 2 | **2** |
| Actieve plannen | — | — | — | — | **3** |

**Het bereik is met de helft omhoog en de downloads staan stil.** Tussen 13 en
18 oktober kwamen er 46,6 vertoningen per dag bij, tussen 18 en 20 oktober 72.
De downloads gingen in diezelfde twee periodes van 8,6 naar 8,0 per dag. Meer
mensen zien de app, evenveel mensen halen hem.

Dat zit in de laatste stap. Van de paginabezoekers die er tussen 13 en 18
oktober bij kwamen, downloadde 77 procent; van die tussen 18 en 20 oktober 55
procent. Cumulatief staat de pagina nog altijd op 63,5 procent (108 van 170),
dus de pagina zelf is niet slechter geworden — het publiek is kouder. De eerste
golf was familie en bekenden die een link volgden en toch al van plan waren te
kijken. Wat er nu bij komt, kijkt eerst.

Zestien downloads op negenentwintig bezoekers is weinig om een conclusie op te
bouwen. Maar als dit volhoudt is het de eerste keer dat er aan de winkelpagina
zelf iets te verbeteren valt in plaats van aan het bereik, en dan zijn de
schermafdrukken en de eerste twee regels van de beschrijving aan de beurt.

**De opbrengst staat stil, en dat hoort zo.** $54 op 18 oktober, $54 op 20
oktober, zeven in-app aankopen allebei de keren. De zestien downloads uit die
twee dagen kónden nog niet omslaan: de proefperiode duurt drie dagen. Wat er
wél staat is drie actieve plannen tegen twee betaalde — er zit er dus precies
één in zijn proef. Dat is het eerste harde bewijs dat de proef draait sinds
`proef-jaar` op 20 oktober aan is gezet.

**Day 7 download to paid staat op 2 procent.** Zelfde rekenwerk als eerder
(9,09 → 5,88 → 5,26 → 4,17 → 2): de noemer vult zich met downloads die nog geen
zeven dagen oud zijn. Kijk naar betaalde plannen.

**Play blijft achter, maar minder dan het overzicht suggereert.** Het
Grow-users-blok meldt 18 toestelacquisities over 28 dagen en 19 maandelijks
actieve toestellen; het overzicht van de productieweg meldt **36 installaties**
in totaal. Dat zijn twee verschillende dingen, en het tweede is hier het
bruikbare: 27 op 18 oktober, 36 op 22 oktober, dus ruim twee per dag tegen acht
bij Apple. Ongeveer drie keer achter, niet zes — dat stond hier eerst verkeerd,
gerekend op de 28-daagse teller.

De omzet is € 6,99, en dat is precies één maandabonnement. Play heeft dus één
betalende klant.

**En 1.5 staat nog in beoordeling.** Het overzicht van de productieweg zegt
"Release 10 (1.5) in review", twee dagen na insturen. Er staan twee adviezen
bij die niets blokkeren: edge-to-edge en R8-optimalisatie.

**Op iOS is 1.5 nooit ingestuurd.** Build 11 is niet gemaakt, dus de App Store
serveert nog 1.4. Dat sluit aan bij de ene enkele update-download op 108
installaties die Apple meldt. Alles wat 1.5 aan de verkoopkant verandert — het
aanbod meteen bij de eerste start in plaats van pas bij les vijf — is dus nog
nergens live.

**Bijna alles is Nederland.** Over 14 tot 20 oktober zit 94 tot 97 procent in
Nederland, met België op één per dag en Saoedi-Arabië op één. De Franse kant
levert niets meetbaars, terwijl de films, de winkelteksten en het kanaal er in
het Frans klaarstaan.

## 20 oktober: 1.5 ingestuurd bij Play, en het gat zat in de console

| | |
|---|---|
| Play | **versiecode 10 · 1.5** ingestuurd, volledige uitrol, in beoordeling |
| Apple | 1.4 live; build 11 moet nog op de Mac gebouwd worden |
| Managed publishing | **aan** — na goedkeuring is de app nog niet live, dat is een tweede handeling |

**De belangrijkste vondst van vandaag zat niet in de code maar in Play
Console: het jaarabonnement had nooit een proefperiode.**

`app.darijaforkids.monthly` had `proef-maand`, actief, 175 landen.
`app.darijaforkids.yearly` had een streepje — geen enkele offer. En dat is net
het plan dat de app standaard voorstelt (`subscribe()` kiest 'jaar', en het
staat als beste keuze bovenaan).

Wat er dus gebeurde bij wie het jaarplan koos: het scherm zei *"Na 3 gratis
dagen wordt € 59,99 afgeschreven"*, en Google schreef meteen af. Geen drie
dagen. Dat stond live sinds 13 oktober.

Nu staat `proef-jaar` actief: Free trial, 3 dagen, 175 landen, *Never had any
subscription*. Die laatste keuze is met opzet dezelfde als bij Apple, waar een
introductieaanbieding per abonnementsgroep geldt — anders gedraagt Android zich
anders dan iOS en is dat verschil niet uit te leggen.

**Bij Apple stond het al goed**, op allebei de producten: *Free for the first
3 days*, 175 landen, geen einddatum, sinds 19 september. Het vermoeden dat het
daar ook misging was onjuist.

**Het mooiste eraan: door die offer te activeren is 1.4 ook meteen waar
geworden.** De app belooft daar drie gratis dagen, en vanaf nu geeft Google ze
ook. Dat werkte zonder app-update, voor iedereen die nu binnenkomt.

Wat 1.5 daar bovenop doet is het omgekeerde geval afvangen: wie géén recht
meer heeft op een proef, krijgt hem ook niet beloofd. Drie plekken zeiden
onvoorwaardelijk "3 dagen gratis" — het abonnementsscherm, het aanbod bij de
eerste start, en het welkom ná het betalen. Alle drie hangen nu aan wat de
winkel zei toen er besteld werd.

### Wat er nog moet

1. **Wachten op Google.** De vorige ronde duurde ruim een week.
2. **Daarna zelf publiceren.** Managed publishing staat aan; goedgekeurd is
   niet live. Dat heeft op 13 oktober al een keer voor verwarring gezorgd.
3. **iOS build 11 op de Mac**: `npm run ios -- --build 11 --versie 1.5`.

### En een fout van mij, voor de volgende keer

`npm run aab` schrijft het versienummer in `android/app/build.gradle`, en dat
bestand blijft op de bouwmachine gewijzigd achter. Toen een pull daarop
vastliep heb ik geadviseerd het mee te committen. Dat is verkeerd: dan staat de
repository op 10 en weet `docs/versies.json` niets meer dan `build.gradle` —
waar `versies.test.ts` precies op let, en waarop hij ook keurig omviel.

Na een bouw commit je `docs/versies.json`, en zet je build.gradle terug met
`git checkout android/app/build.gradle`.

## 20 oktober: de winkelpagina werkt, het bereik niet

| | 13 okt | 16 okt | 17 okt | 18 okt |
|---|---|---|---|---|
| Vertoningen (Apple) | 365 | 508 | 549 | **598** |
| Productpaginabezoeken | 85 | 119 | 128 | **141** |
| Eerste downloads | 49 | 74 | 82 | **92** |
| In-app aankopen | 4 | 5 | 5 | **7** |
| Opbrengst | $48 | $48 | $48 | **$54** |
| Betaalde plannen | — | 1 | 1 | **2** |
| Play — installs | — | — | 26 | **27** |

**Het getal dat ertoe doet: 92 van de 141.** Van iedereen die de Apple-pagina
opent, downloadt 65 procent de app. Dat is geen matige pagina die beter moet;
dat is een pagina die bijna iedereen overtuigt die hem ziet. De tekst, de
platen en de film doen hun werk.

**En dus is bereik het enige echte probleem.** 598 vertoningen in ruim twee
weken. Dat zijn er ongeveer veertig per dag, en bijna allemaal van mensen die
een link uit een kanaal of een groep volgden. Zoeken in de winkel levert vrijwel
niets op — en dat is precies het kanaal dat gratis is en zichzelf opbouwt.

**Wat géén probleem is, al ziet het er zo uit.** *Day 7 download to paid* zakt:
9,09 → 5,88 → 5,26 → 4,17 procent. Dat is geen verslechtering maar rekenwerk:
de noemer vult zich met downloads van gisteren, die nog geen zeven dagen oud
zijn en dus nooit in de teller kunnen staan. Zolang het aantal downloads per dag
stijgt, zakt dit percentage vanzelf. Kijk in plaats daarvan naar het aantal
betaalde plannen, en dat ging van 1 naar 2.

**Play blijft achter: 27 tegen 92.** Deels verklaarbaar — Play staat negen
dagen korter live. Maar niet helemaal, en dat is het nakijken waard: 17
maandelijks actieve toestellen op 27 installs is gezond, dus het ligt niet aan
de app. Het ligt aan wie hem ziet.

**De opbrengst zegt iets over wát er verkocht wordt.** $54 op 7 in-app
aankopen is gemiddeld bijna $8 netto per aankoop. Een abonnement van € 59,99
levert na btw en Apple ongeveer € 42 op, een e-boek van € 14,99 ongeveer
€ 10,50. Zeven aankopen en twee betaalde plannen betekent dus dat er meer
e-boeken dan abonnementen over de toonbank gaan. Na te kijken onder Sales, en
als het klopt is het goed nieuws: het boek is de makkelijkste eerste aankoop
en de opstap naar de rest.

> **Nagekeken op 22 oktober, en maar half waar.** Over 14 tot 20 oktober is
> de hele opbrengst één productregel: **Maand (Darijaforkids)**, US$ 7,98,
> Nederland. Geen e-boek, geen jaar. In díé week gingen er dus geen boeken
> over de toonbank. Voor de periode daarvóór houdt het wel stand: de som komt
> alleen uit op $54 als er e-boeken bij zitten (vier maandabonnementen plus
> drie boeken geeft $55, zeven maandabonnementen maar $37).
>
> **En er is nog geen jaarabonnement betaald.** Eén jaar levert in zijn eentje
> al $45 op; samen met zes andere aankopen zou de teller dan op minstens $77
> staan in plaats van op $54. Dat sluit niet uit dat er één in zijn
> proefperiode zit — drie actieve plannen tegen twee betaalde laat daar ruimte
> voor — maar betaald heeft er nog geen.
>
> Dat is opmerkelijk, want het jaar staat vóórgeselecteerd op het
> abonnementsscherm (`useState<PlanId>('jaar')`), draagt het label *best* en
> laat € 5,00 per maand zien naast € 6,99. Wie koopt, klikt dus actief weg van
> wat er klaarstaat. Met zeven aankopen is dat te weinig om een scherm op om
> te gooien; het is iets om te volgen.

## 19 oktober: een korte film over de twee oefeningen die je niet kunt fotograferen

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run bonusfilm } else { "darija-kids niet gevonden onder $HOME" }
```

Vijftien seconden, met geluid, in `store/video/<taal>/bonus-verhaal.mp4` en
`bonus-vierkant.mp4`. Staand voor een WhatsApp-status, vierkant voor een
Facebookgroep — breed is er niet bij, want dat wordt daar aan twee kanten
afgesneden.

**Waarom juist deze twee.** Schrijven met je vinger en jezelf opnemen zijn de
enige twee dingen in de app die een schermafdruk niet kan laten zien: het zijn
bewegingen. De winkelfilm laat het schrijven in 3,2 seconde langskomen; hier
houdt elk scherm 4,8 seconde aan, zodat je de letter werkelijk onder de vinger
ziet verschijnen en de opnameknop rood ziet worden.

**De spreekoefening herkent niets en keurt niets goed**, en de film laat dat
ook zo zien. Dat is geen tekortkoming maar het ontwerp: geen enkele
spraakmotor kent Darija, ze zijn allemaal op Standaardarabisch getraind, dus
een kind dat het goed zegt zou "fout" te horen krijgen. Wat er wél gebeurt:
je hoort hoe het hoort, je zegt het na, en je hoort jezelf ernaast. Zie de
uitleg boven `NaZeggen` in `src/ui/exercises.tsx`.

**Wat er technisch veranderd is.** De filmmachine maakte één film met een
vaste dienstregeling — zeven schermen, 2,8 titel, 3,2 per scherm — en die
getallen zaten door de muziek, de vinger en het ingesproken woord heen. Nu
hangt de dienstregeling aan een film (`FILMS` in `dev/intro.ts`) en wordt hij
één keer uitgerekend voordat er getekend wordt. De winkelfilm is ongewijzigd;
dat is nagekeken door hem opnieuw te laten tekenen.

Twee dingen die onderweg bleken:

- De opnameknop werd gezocht met een regex die ik zelf had bedacht. Die ving
  het Nederlands en niet het Frans, waar de knop "Enregistre" heet. Nu staan
  de echte teksten uit `src/i18n/*.ts` in `NEEM_OP` en `STOP_OPNAME` in
  `scripts/lib/profile.mjs`, naast de vier knoppen die daar al zo stonden.
- De browser heeft een nepmicrofoon nodig
  (`--use-fake-device-for-media-stream`), anders filmt hij het scherm "geen
  microfoon" in plaats van de oefening.

`node scripts/checkvideo.mjs` kan deze bestanden hier niet nakijken: die
gebruikt Chromium en de open versie daarvan speelt geen H.264 af. Met ffmpeg
zelf nagemeten: 14,9 s, 1080×1920, H.264 met AAC-stereo op 48 kHz.

**En het geluid stond te zacht.** Gemeld na de eerste versie: "ik hoor geen
geluid op m'n iPhone". Nagemeten: er zat wél een geluidsspoor in, maar op
−18,8 LUFS. Instagram, Facebook, TikTok en YouTube rekenen allemaal naar
−14 LUFS toe, en wie zachter aanlevert blijft zachter — op een telefoonspeaker
in een rumoerige kamer is bijna vijf dB het verschil tussen zacht en "er komt
niets uit".

Harder zetten kon niet met gewone versterking: de mix is in `intro.ts` al op
0,89 afgetopt, dus er zat geen dB ruimte boven. `hercodeer` in
`scripts/make-intro.mjs` doet nu een `loudnorm` in twee doorgangen — eerst
meten, dan met die gemeten waarden hercoderen. Twee doorgangen en niet één,
want in één doorgang moet hij raden hoe hard het nog wordt en schommelt hij
mee met de muziek; met de meting erbij is de uitkomst bovendien elke keer
dezelfde, en twee talen naast elkaar in een kanaal horen niet verschillend
hard te staan.

Uitkomst: **−13,9 LUFS**, alle vier de bestanden. Dit raakt ook de winkelfilm,
en dat is goed: die stond om dezelfde reden te zacht.

## 19 oktober: de downloadcijfers als commando, en wat ze zeggen

Stand op het dashboard van vandaag:

| | Play | Apple |
|---|---|---|
| Downloads | **26** installs sinds 13 okt | **82** first-time downloads (17 okt) |
| Betalend | — | 1 betaald plan, 2 actieve plannen |
| Opbrengst | — | $48 |

Die *Device acquisitions: 6* bij Play is geen tegenspraak met de 26: dat zijn
de acquisitierapporten, en die lopen een paar dagen achter. De 26 is het getal
dat telt.

**Nieuw: `npm run downloads`.** Tot nu toe stond dit getal alleen in Play
Console, achter een inlog op een scherm dat niet voor een telefoon gemaakt is.

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run downloads } else { "darija-kids niet gevonden onder $HOME" }
```

Het drukt drie getallen af, want Play heeft er drie die allemaal "downloads"
heten: **nieuwe gebruikers** (mensen), **installaties** (gebeurtenissen, dus
hoger) en **toestellen erop** (een stand, loopt terug bij verwijderen). Naast
Apple's *first-time downloads* hoort het eerste getal — allebei tellen ze
mensen.

**Waarom dit een csv uit een emmer leest en geen API aanroept.** Nagekeken: de
Play Developer Reporting API, waar `npm run crashes` mee praat, geeft alleen
vitals. De Android Publisher API heeft geen cijfers. Google zet de
installatierapporten maandelijks als csv in Cloud Storage, en dat is de enige
machinaal leesbare bron die er is.

**Eén ding moet jij nog doen, één keer.** Het serviceaccount uit
`play-api.json` mag die rapporten niet vanzelf lezen — dat staat los van de
rechten om uit te geven. In Play Console onder **Users and permissions**, bij
het adres dat het script afdrukt, het vinkje **View app information and
download bulk reports**. Google heeft daarna ongeveer een dag nodig. Zolang dat
niet staat zegt het script precies dat, met het adres erbij, in plaats van een
lege lijst.

Twee valkuilen zitten in `scripts/lib/installs.mjs` afgevangen en in
`src/site/installs.test.ts` vastgelegd: de bestanden zijn **UTF-16** (als UTF-8
gelezen krijg je geen foutmelding maar niets), en de kolomnamen zijn in de loop
der jaren hernoemd, dus ze worden op naam gezocht en niet op volgnummer. Ook
afgevangen: een emmer die niet bestaat geeft dezelfde 404 als een maandbestand
dat er nog niet is, dus de emmer wordt apart nagekeken — anders keek het script
in de verkeerde emmer en meldde dat er nog geen cijfers waren.

## 17 oktober: twee meldingen, en waarom het geen pushbericht is

De vraag was: *wordt er een bericht gestuurd met "begin nu met de volledige
versie"?* Nagekeken in de code: **nee, en dat kon ook niet.** De app gebruikt
`@capacitor/local-notifications` en niets anders. Er is geen server, geen
token, niets dat naar buiten gaat — dat is ook precies waarom de
privacyverklaring in beide winkels *Data Not Collected* mag zeggen. Een
pushbericht zou daar een server bij zetten, en die verklaring moeten
herschrijven.

Wat er wél stond: één wekker per dag, *"Yallah, even oefenen"*, uit tot een
ouder hem in Instellingen aanzet. In de praktijk dus bij vrijwel niemand aan,
want Instellingen is twee tikken en veertien regels diep.

Daar zijn vandaag twee dingen bij gekomen, allebei zonder server:

| | Wat | Waar |
|---|---|---|
| 1 | Het welkomstscherm biedt die dagelijkse wekker nu zelf aan, op de laatste stap, naast de prijs — het enige moment waarop de ouder zeker meekijkt | `src/ui/Welcome.tsx` |
| 2 | Eén eenmalig seintje als de vier gratis lessen gedaan zijn, de volgende ochtend om tien uur | `src/engine/herinnering.ts` |

Die twee horen bij elkaar en niet los. Het seintje uit 2 **vraagt zelf geen
toestemming** — een systeemvenster op het moment dat het slot in beeld komt is
een verkooppraatje met een knop erin. Het gaat alleen als de toestemming er al
is, en de enige manier waarop die er komt is 1. Zonder het welkomstscherm
bestaat het seintje alleen op papier.

Drie dingen die het seintje met opzet niet doet, en die in
`src/engine/seintje.test.ts` vastliggen omdat je ze in de code makkelijk
wegpoetst:

- **Het vraagt geen toestemming.** Alleen `checkPermissions`, nooit
  `requestPermissions`.
- **Het verkoopt niets.** Er staat *"De vier gratis lessen zijn gedaan / Wat
  erna komt staat klaar in de app."* Geen prijs, geen "nu". Apple noemt
  reclame per melding in richtlijn 4.5.4 met zoveel woorden, en dit is
  bovendien een kinderapp.
- **Het komt één keer.** `gratisOpGemeld` in de staat houdt bij dat het
  geweest is, en een gratis les mag zo vaak opnieuw als een kind wil.

En het is weg zodra er betaald is: `grant()` in `billing.ts` zegt de melding af,
want *"de gratis lessen zijn gedaan"* tegen iemand die net een abonnement nam
is op zijn best verwarrend. Dat is de enige plek waar de toegang opengaat, dus
de enige plek waar dat kan.

Hiermee staat 1.5 op acht punten. Nog niet ingediend — zie de waarschuwing van
Google verderop: zodra 1.5 de deur uit gaat, telt de beoordelingstermijn
opnieuw.

## 16 oktober: één betalend plan, en een percentage dat daalt zonder dat er iets misgaat

| | 13 okt | 14 okt | 16 okt |
|---|---|---|---|
| Vertoningen | 365 | 437 | **508** |
| Productpaginabezoeken | 85 | 101 | **119** |
| Eerste downloads | 49 | 60 | **74** |
| In-app aankopen | 4 | 4 | **5** |
| Opbrengst | $48 | $48 | $48 |

**Paid Plans: 1. Active Plans: 2.** Daarmee is de vraag beantwoord die sinds
13 oktober openstond: er is één écht betalend abonnement, en daarnaast één
actief plan dat nog in zijn proefperiode zit. De streep bij *Paying Users* was
inderdaad een verborgen klein getal en geen nul.

**En dan het getal dat alarmerend lijkt.** *Day 7 download to paid* ging van
**9,09% naar 5,88%**. Dat ziet eruit als een halvering en het is er geen:

| | Breuk | Percentage |
|---|---|---|
| 13 oktober | 1 van 11 | 9,09% |
| 16 oktober | 1 van 17 | 5,88% |

Exact dezelfde teller. Wat er veranderde is de noemer: er kwamen zes
downloads bij in dat cohort en de ene betaler werd daarmee een kleiner
aandeel. **Bij n=1 is dit percentage geen conversiecijfer maar ruis** -- het
springt van 9 naar 6 naar 4 zonder dat er iemand afhaakt. Pas vanaf een stuk
of tien betalers begint het iets te betekenen.

Dezelfde voorzichtigheid geldt voor de in-app aankopen: die gingen van vier
naar vijf terwijl de opbrengst op $48 bleef. Een aankoop zonder opbrengst is
een gestarte proefperiode -- die telt als transactie en levert nul euro op tot
de proef afloopt.

**Wat wél hard is:** de bovenkant groeit gestaag met ongeveer zeven downloads
per dag, en dat is sinds de app in juli zichtbaar werd de eerste keer dat die
lijn beweegt. Vier dagen posten leverde 143 vertoningen en 25 downloads op.

**Wat de volgende vraag wordt, en nu nog niet te beantwoorden is:** van 74
downloads zijn er twee bij een abonnement uitgekomen. Of dat betekent dat
mensen de betaalmuur niet halen of dat ze hem halen en nee zeggen, is van
buiten niet te zien -- de app meet niets. De vier gratis lessen duren langer
dan de meeste van deze downloads oud zijn, dus dit cijfer is nog niet rijp.

## De eerste cijfers — 15 oktober

Twee dagen na de lancering in allebei de winkels, van het Apple-overzicht:

| | 13 oktober | 14 oktober | erbij |
|---|---|---|---|
| Vertoningen | 365 | 437 | +72 |
| Productpaginabezoeken | 85 | 101 | +16 |
| Eerste downloads | 49 | 60 | +11 |
| Opbrengst | $48 | $48 | 0 |

**Alles aan de bovenkant groeit met ongeveer een vijfde in een dag.** Dat is
wat posten doet, en het is de eerste keer dat die lijn beweegt sinds de app
in juli zichtbaar werd.

**Twee cijfers die hier niet verward mogen worden.** Apple's eigen
*Conversion Rate* staat op 20% en dat is **vertoningen → downloads**. Het
getal dat hier eerder is genoemd -- bijna zestig procent -- is
**paginabezoek → download** (60 van 101). Allebei waar, allebei goed, en ze
meten iets anders. Wie ze door elkaar haalt, noemt op enig moment een
percentage dat drie keer te hoog is.

**De opbrengst staat stil en dat hoort.** De proefperiode is drie dagen, dus
wie op 13 of 14 oktober binnenkwam zit er nog in. De eerste afrekening van
deze golf valt rond 16 of 17 oktober. Niets uit deze week zegt al iets over
of de nieuwe downloads betalen.

**En PAYING USERS staat nog steeds op een streep.** Dat is geen nul: Apple
verbergt kleine aantallen. De $48 is het bewijs dat er betaald is -- dat
bedrag kan niet bestaan zonder iemand die het heeft overgemaakt.

**Wat er nog nagekeken moet worden:** of deze getallen een dagtotaal zijn of
een doorlopende stand. De opbrengst is op allebei de schermen exact $48, en
dat is onwaarschijnlijk voor twee losse dagen -- het ziet er dus naar uit dat
het lopende totalen zijn. Eén keer de datumkiezer op een langer bereik zetten
geeft het antwoord.

## Hij staat in allebei de winkels — 13 oktober

Gepubliceerd. Op het dashboard: *You have no unpublished changes*, laatste
productierelease **100%**, telefoons en tablets plus twee andere vormfactoren,
en een groen vinkje achter `app.darijaforkids.learn`.

| | |
|---|---|
| App Store | 1.4 (build 10), live sinds 4 oktober |
| Google Play | 8 (1.4), live sinds 13 oktober, 177 landen |
| Website | de Play-knop staat niet meer op *binnenkort* |

Drieentwintig dagen na de eerste inzending bij Play, zeven inzendingen, twee
afwijzingen en vier eigen intrekkingen verder.

**`STORE.google` staat om.** Dat was de ene regel in `src/site/links.ts`
waar de hele website op wachtte: `make-site.mjs` leest die leegte en zet
anders *binnenkort* neer in plaats van een knop. Nageteld in de gebouwde
site: nul keer "binnenkort", twee keer het Play-adres op de voorpagina.

**Wat nu niet meer waar is in dit bestand.** Alles hierboven over wachten op
Play, over werkdagen tellen en over niets aanraken, is geschiedenis. Het
blijft staan omdat de redenering klopte en nog een keer van pas komt -- bij
1.5 geldt hetzelfde: tijdens een beoordeling niets insturen.

**Wat nog wél openstaat.**

1. Het kanaalbericht. Nu `store/lancering/kanaal.md` -- de versie voor
   allebei de winkels. `kanaal-apple.md` is een noodvariant geweest voor een
   situatie die niet meer bestaat.
2. Nakijken zodra er rust is, en niet eerder: bij Target audience staat
   *"Target age is 6 - 2147483647"*. Vermoedelijk de weergave van "zes jaar
   en ouder", maar niet uitgezocht -- en zolang er iets in beoordeling was
   kostte eraan zitten de hele ronde. Dat bezwaar is nu weg.

## Wat er in 1.5 hoort — nagekeken 13 oktober

Hier stond eerst "de twee reparaties van 11 oktober". Dat klopte niet: het
zijn er zes, en de vier die er bij komen zijn belangrijker dan de twee die er
al stonden.

**Twee reparaties, al gebouwd en gepusht.** Ze zitten in de code en in geen
van beide winkels:

| Wat | Waar |
|---|---|
| Het alfabetscherm beloofde 31 letters en toont er 28 | `src/i18n/*.ts`, commit `92dcc42` |
| De beloningspil sneed de kop "Missies van vandaag" doormidden | `src/ui/Quests.tsx`, commit `a55daa3` |

**Vier knoppen die nog niet bestaan, en zonder welke promotie niet kan
werken.** `docs/LANCERING.md` §12 zet ze er al sinds de eerste versie in en
noemt ze "wat er in de app moet, en in welke volgorde". Nagekeken in de code
op 13 oktober: **geen van de vier is gebouwd.** Gezocht op `navigator.share`,
op een invoerveld voor een code in `Unlock.tsx`, en op elke vorm van een
beoordelingsverzoek -- nul treffers.

| | Wat | Waarom het niet kan wachten |
|---|---|---|
| 1 | **"Ik heb een code"** op het abonnementsscherm | Zonder dit is geen enkele school- of influencercampagne te meten, en een kortingscode per weekendschool is de kern van de route die niet van geluk afhangt. Dit blokkeert marketing het hardst. |
| 2 | **Deelkaart bij een mijlpaal** -- "Nour kent 100 woorden Darija" met een knop die naar WhatsApp deelt | WhatsApp is het kanaal met veruit de hoogste doorklik in deze gemeenschap. Dit zet dat kanaal aan het werk zonder dat de app iets verzamelt. |
| 3 | **"Laat het aan oma zien"** op het ouderscherm | Dezelfde deelkaart, andere aanleiding -- en het raakt precies de snaar waar alles om draait. |
| 4 | **Vraag om een beoordeling**, na het derde checkpoint en niet eerder | Sterren bepalen een groot deel van de installaties. Op dag één zijn het er nul, en dat blijft zo tot je het vraagt. |

**De volgorde.** Eerst 1, want die blokkeert het meest en is het kleinst.
Dan 4, want sterren beginnen pas te tellen als er een paar staan en dat duurt
weken. Dan 2 en 3, die horen bij elkaar en delen dezelfde kaart.

**En een waarschuwing die nu zwart op wit van Google komt** (de supportmail
van 12 oktober): zodra 1.5 wordt ingediend, telt de beoordelingstermijn
opnieuw vanaf die wijziging. Dus 1.5 gaat in één keer de deur uit, compleet,
en niet in stukjes.

### Goedgekeurd — Publishing overview, 13 oktober

Bevestigd op de plek die telt. Onder **Changes ready to publish** staat een
knop **Publish 19 changes**, met daarin *Production 8 (1.4) — Start full
rollout* en *Add 177 countries / regions*.

**Negentien.** Dat is precies het getal dat op 8 oktober uit Submission
activity → Submission 7 is geteld, en het is de controle die ertoe doet: er
is niets achtergebleven onder *Changes in review*. De hele inzending is rond,
inclusief de leeftijdsclassificatie en de zes winkelvermeldingen.

Elf dagen na indienen, één dag na de versnelling door support.

**De knop ernaast is de gevaarlijke.** *Remove changes* staat links van
*Publish 19 changes* en gooit alle negentien weg — dan begint alles opnieuw.
Dat is de enige manier waarop dit nu nog mis kan gaan.

De banner over *Geo-blocking regulation* is algemene EU-voorlichting en heeft
niets met deze app te maken; die mag weg met *Dismiss*.

### Play staat op *Ready to publish* — 13 oktober

Op de beginpagina van de Play Console staat in de kolom **Update status** nu
*Ready to publish*, waar daar gisteren *In review* stond. De versnelling van
support is dus binnen een dag doorgekomen.

**Wat dat betekent.** Dit is precies de overgang die hier op 1 oktober al
beschreven stond: *"Zodra het groen is verschuift het blok naar Changes ready
to publish en verschijnt er een knop Publish."* Managed publishing staat aan
(`docs/ACTIES.md`, nagekeken op 2244), dus Google zet een goedgekeurde release
niet zelf live — hij wacht op jou.

**Waar je het bevestigd ziet, en dat is de enige plek die telt:** Publishing
overview. Daar hoort nu *Changes ready to publish* te staan met een knop
**Publish**, en onder *Changes in review* niets meer. Staat daar nog wél iets
in review, dan is maar een deel van inzending 7 rond en is wachten nog steeds
het juiste.

**Twee dingen op dat scherm die alarmerend lijken en het niet zijn.**
*App status: Draft · Internal testing* betekent niet "er is niets goedgekeurd"
maar "er is nog nooit iets naar productie uitgerold" — dat verschuift pas als
jij publiceert. En *Installed audience 0* klopt gewoon: er is nog niemand die
hem heeft.

**De volgorde na Publish, en de derde stap is de stap die het vaakst wordt
overgeslagen:**

1. **Publish** op Publishing overview.
2. **Wachten tot de winkelpagina echt bestaat.** Uitrollen duurt enkele uren,
   soms tot een etmaal. Publiceren is niet hetzelfde als zichtbaar zijn.
3. **Open het adres zelf, op een Android-toestel:**
   `https://play.google.com/store/apps/details?id=app.darijaforkids.learn`
   Een 404 betekent dat hij nog aan het uitrollen is, niet dat er iets stuk is.
4. **Zeg het hier.** Dan gaat `STORE.google` in `src/site/links.ts` van leeg
   naar dat adres — dat is één regel, en de knop op de website verandert van
   *binnenkort* in een werkende Play-knop. Nu al omzetten zou de site naar een
   pagina laten wijzen die er nog niet is.
5. **Pas daarna het kanaalbericht.**

**En let op welk kanaalbericht.** Is het Apple-bericht nog niet verstuurd, dan
is `store/lancering/kanaal.md` nu weer het juiste — dat is de versie voor
allebei de winkels, en daar is `kanaal-apple.md` een noodvariant van geweest
voor een situatie die dan niet meer bestaat. Is het Apple-bericht wél al de
deur uit, dan is het korte vervolgbericht onderaan `kanaal-apple.md` wat je
stuurt.

### Antwoord van Play-support — 12 oktober: versneld in de rij

Binnen een dag antwoord, en inhoudelijker dan waar op gerekend was. Vier
dingen staan erin, in volgorde van wat ze waard zijn.

**1. "We have expedited your app to the Google Play Review Team."** Dit is het
enige dat het ticket echt heeft opgeleverd, en het is geen standaardzin. De
inzending is naar voren gehaald in de rij. Wat dat in dagen betekent zeggen ze
niet, en ze beloven ook niets.

**2. "There is currently no action required on your end and the review is
progressing."** Daarmee is de vraag beantwoord waarvoor het ticket geschreven
was: er zit niets vast, en er wordt niet op jou gewacht. Dat is precies wat je
wilde weten en het is een opluchting waard.

**3. "Our app review process typically takes up to 7 days."** Lees dit niet
als een nieuwe termijn die vandaag begint. Het is hun eigen norm, en die is al
voorbij: op 12 oktober loopt inzending 7 negen kalenderdagen. Dát is waarom
er versneld is — het ticket liet zien dat de zaak buiten de eigen norm viel.

**4. "Please refrain from submitting any further versions ... each new
submission will reset the review turnaround time, as the evaluation period is
counted from the date of the most recent change."** Zwart op wit wat hier al
sinds 3 oktober als regel gold. Bewaar die mail: het is de bevestiging dat
niets-aanraken de juiste keuze was, en het is het antwoord op elke toekomstige
aandrang om "even iets te verbeteren" terwijl er een beoordeling loopt.

**Wat het niet zegt:** geen datum, geen garantie, en geen enkele aanwijzing
dat er inhoudelijk iets mis is. Er staat één zinsdeel dat anders kan klinken
-- *"until the current review is finished and the issue is resolved"* -- maar
"the issue" is hier de vertraging waarover het ticket ging. Was er een
probleem met de app gevonden, dan had het in de Console gestaan en niet in een
bijzin.

**Wat nu verandert aan wat je doet:** alleen de frequentie van kijken. De
Play Console is nu de plek waar het als eerste zichtbaar wordt, dus daar
dagelijks even kijken is zinnig geworden in plaats van zenuwachtig. Is er
vrijdag 16 oktober nog niets, dan gaat er een kort bericht in dezelfde
supportdraad -- niet een nieuw ticket, want een draad met historie telt
zwaarder dan een losse vraag.

### Ticket gestuurd — maandag 12 oktober, werkdag zes

Inzending 7 stond maandagochtend nog steeds op *In review*. Daarmee is het
precies de dag geworden die hieronder stond: werkdag zes, het punt waarop
vragen redelijk is. De tekst uit `store/lancering/play-support.md` is
verstuurd via Play Console → Help & feedback → Contact support, onderwerp
App review / Publishing.

**Wat je op een antwoord mag rekenen.** Het eerste bericht terug is bijna
altijd een standaardtekst binnen één tot twee werkdagen: dat de beoordeling
loopt, dat doorlooptijden kunnen variëren, en dat je niets hoeft te doen. Dat
is geen afpoeier maar wel weinig nieuws. Het komt pas ergens op aan als er in
dat antwoord iets staat over een concreet onderdeel — de leeftijdsclassificatie,
de doelgroep, het privacybeleid. Lees het dan woord voor woord voordat je iets
aanraakt, want één wijziging onder App content start de klok opnieuw.

**Wat het ticket wél oplevert, los van het antwoord.** Er ligt nu een
vastgelegd spoor dat je op 12 oktober om een stand hebt gevraagd zonder de
inzending te verstoren. Komt er over een week nog niets, dan is dat het
aanknopingspunt voor een tweede bericht in dezelfde draad — dat telt zwaarder
dan een nieuw ticket.

**Wat ongewijzigd blijft:** niets aanraken. Geen *Remove changes*, geen nieuwe
bundel, niets onder App content. Een achtste inzending zet nummer 7 bij het
rijtje "Canceled" waar er al vier staan, en de klok op nul.

**En Apple hoeft hier niet op te wachten.** 1.4 staat live, de website is
sinds 11 oktober bij, en `store/lancering/kanaal-apple.md` ligt plakklaar —
met de Android-regel zonder datum erin en het vervolgbericht eronder voor de
dag dat Play wel doorkomt. Twee aankondigingen uit één goedkeuring is winst,
geen verlies.

### Play, stand zondag 11 oktober

Nog niets. Geen afwijzing, geen vraag, geen goedkeuring — inzending 7 staat
nog op *In review*, en er is sinds 3 oktober 16:20 niets aangeraakt.

Dat is teleurstellend en het is ook precies wat de tabel hieronder voorspelt.
Even nageteld, want kalenderdagen geven hier een vertekend beeld: er is op een
**zaterdag** ingediend, dus de eerste twee dagen hebben nooit meegedaan.

| | |
|---|---|
| Ingediend | zaterdag 3 oktober, 16:20 |
| Werkdagen verstreken | **vijf** — maandag 5 tot en met vrijdag 9 oktober |
| Vandaag | zondag 11 oktober, een weekend: er wordt niet beoordeeld |
| Werkdag 6 | **maandag 12 oktober** |

Vijf werkdagen op een eerste goedkeuring met negentien wijzigingen erin is dus
nog geen afwijking, maar wel het punt waarop vragen redelijk wordt. Daarom
hoeft er vandaag niets te gebeuren en morgen mág er iets gebeuren.

**Het bericht staat klaar:** `store/lancering/play-support.md` — Engelse tekst,
klaar om te plakken, met de weg erheen in de console en de werkdagentabel
eronder. Het vraagt niet om voorrang; het vraagt of er iets vastzit en of er
iets van jou nodig is. Dat is het enige dat de ondersteuning kan beantwoorden,
want zij hebben de beoordeling niet gedaan en kunnen hem niet versnellen.

**En verder: niets aanraken.** Zie de laatste alinea van het stuk hieronder.
Dat is onveranderd en het is het enige dat dit nog echt kan verpesten.

### Waarom Play zo lang duurt — nagekeken 8 oktober

Deze vraag kwam drie keer, dus hier staat het antwoord met de cijfers erbij.

**De klok loopt sinds 3 oktober 16:20.** Dat is de inzending die telt.

**Wat er in die ene inzending zit** — van het Publishing overview, 8 oktober:

| Onderdeel | Wijziging |
|---|---|
| Productie | 8 (1.4), volledige uitrol |
| Productie | 177 landen toevoegen |
| Productie | rest van de wereld toevoegen |
| Gesloten test — Alpha | 1.4, volledige uitrol |
| Gesloten test — Alpha | **Track status: Resume track** |
| Gesloten test — Alpha | testers via e-maillijst: Intern |
| Winkelvermeldingen | **zes** talen toevoegen: en-US, de-DE, es-ES, fr-FR, it-IT, nl-NL |
| App content | **Content Rating — Submit new questionnaire** |
| App content | Target audience and content bijwerken |
| App content | Privacy policy URL instellen |

**Negentien wijzigingen**, en elk is apart te beoordelen. Hier stond eerst
"negen": dat was geteld van het Publishing overview, waar de lijst afgekapt in
beeld staat. Het getal komt van de inzending zelf — Submission activity →
Submission 7 — en dat is de plek waar je het hoort te lezen.

Daar zitten de zwaarste soorten tussen: een nieuwe
leeftijdsclassificatie-vragenlijst, een land-uitbreiding naar 177 markten, zes
nieuwe taalvermeldingen, en het hervatten van een stilgezette baan. Bij een app
die onder handhaving staat wordt daar niets van door een robot afgetikt.

**Nog een punt om na te kijken zodra 1.4 erdoor is**, en nu dus niet: bij
Target audience staat *"Target age is 6 - 2147483647"*. Dat getal is de
grootste waarde die in een 32-bits geheel getal past, dus vermoedelijk is het
hoe de console "zes jaar en ouder, zonder bovengrens" weergeeft. Niet
uitgezocht — eraan zitten kost de lopende beoordeling.

**Daar komt de geschiedenis bij.** Submission activity toont zeven inzendingen
in twaalf dagen: 1, 2, 5 en 6 ingetrokken, 3 en 4 afgewezen, 7 in beoordeling.
Elke keer dat er iets werd ingestuurd terwijl er al iets liep, ging de vorige
terug in de rij. Dat was bij 6 → 7 een bewuste keuze — één ronde op 1.4 in
plaats van twee achter elkaar — maar het telt wel mee in hoe Google deze app
inschaalt.

**En het is een eerste goedkeuring, geen update.** Dat is de reden dat de
cijfers die je overal leest ("1 tot 2 dagen") hier niet gelden. Die gaan over
updates van een app die al gepubliceerd is. Voor een eerste publicatie in een
gevoelige categorie — en een app voor kinderen is dat, via het Families-beleid
— zijn doorlooptijden van twee tot drie weken gedocumenteerd.

Eén ding dat meezit: dit is een **Organization account**. De verplichte
veertien dagen gesloten test gelden alleen voor persoonlijke accounts.

**Wanneer je je zorgen mag maken:** niet vóór maandag 12 oktober. Dat is dag
negen. Pas dan is contact opnemen via de Play Console redelijk, en dan heb je
met het Publishing overview meteen het verhaal: één inzending die sinds
3 oktober loopt, zonder dat er sindsdien iets is aangeraakt.

**Wat je tot die tijd niet doet**, en dit is het enige dat dit nog echt kan
verpesten: *Remove changes*, een aangepaste bundel, of iets wijzigen onder App
content. Dat laatste is zelf een wijziging die beoordeeld moet worden. Een
achtste inzending zet nummer 7 bij dat rijtje "Canceled" en de klok op nul.

**Twee dingen die alarmerend lijken en niets blokkeren.** *App status: Draft*
betekent dat de app nog nooit is goedgekeurd, niet dat er niets klaarstaat —
Productie staat Active in 177 landen. En *"Let anyone sign up to test your app
— 1 of 4 complete"* gaat over een open testbaan, een aanbeveling.

**Eén ding om na te kijken zodra 1.4 erdoor is**, en nu dus nadrukkelijk niet:
op het Publishing overview staat bij en-US, de-DE én es-ES alle drie *Default
store listing*. Er kan er maar één de standaard zijn. Dat is óf een
eigenaardigheid van het label, óf iets dat niet klopt — niet uitgezocht, want
eraan zitten kost je de lopende beoordeling.

**De les voor 1.5:** stuur kleiner in. Een bundel met alleen de nieuwe versie
erin wordt sneller beoordeeld dan een bundel waar ook landen, talen en een
baanstatus in zitten. De landen en de talen staan er na deze ronde al; die
hoeven nooit meer mee.

### Play wacht op Google, niet op jou

Nagekeken op het Publishing overview, 4 oktober: **Changes ready to publish is
leeg** — *"Changes that are ready to publish will appear here once they're
approved by Google"*. Onder **Changes in review** staan versiecode 8 (1.4), de
177 landen én *Resume track*.

Er is dus nog geen publiceerknop. Pas als Google goedkeurt, schuiven die
regels naar boven en bestaat de winkelpagina.

### De bijna-fout met de winkelknop, en wat eraan gedaan is

`npm run live -- --google` is gedraaid terwijl die Play-pagina nog niet
bestond. Het script schreef dat adres zonder één vraag in `links.ts` en zette
er 78 pagina's mee. Er is niets naar buiten gegaan — niet doordat er iets op
lette, maar doordat er toevallig gevraagd werd of die pagina wel openging.

`live.mjs` kijkt nu elk winkeladres zelf na voor het iets wegschrijft, en
schrijft niets bij een 404. Alleen 404 en 410 gelden als dood: bij het testen
gaf een proxy 403 terug, en de eerste versie las dat als een dode pagina — die
zou op een bedrijfsnetwerk een goed adres hebben afgekeurd.

Er is ook `--google uit` en `--apple uit` bijgekomen, zodat één winkel terug
kan zonder de andere mee te nemen. Daarmee was het terugzetten één opdracht in
plaats van twee, en de controle draaide meteen goed mee:

    De winkeladressen nakijken…
      Apple   gaat open

Die regel is op een echt netwerk gedraaid. De 404-weg is nog niet in het echt
langsgekomen.

### Wat ik hiervandaan niet kan nakijken

De uitgaande netwerktoegang van deze werkomgeving staat uit (zie Marokko 360
verderop), dus ik kan **de stand bij Google Play niet ophalen** en ook de
App Store-pagina niet zelf controleren. Alles hierboven komt uit de mail en uit
wat er in de repo vastligt, niet uit een eigen meting.

### Dit raakt de boeken, niet de app

De lancering gaat over allebei. Deel 8 t/m 15 zijn op 3 oktober uitgebreid,
dus **de zips en pdf's in de winkel lopen achter op de tekst**. Dat moet nog
voor de aankondiging; de twee commando's staan bij "De boeken" hieronder.

## Waar het op staat — 3 oktober, 13:40

Allebei de winkels hebben nu 1.4 liggen, en voor het eerst is dat in allebei
hetzelfde nummer.

| | |
|---|---|
| App Store | **1.4 (build 10) — Waiting for Review**, ingediend 3 oktober 13:33, op *Manually release* |
| App Store, live | 1.0 blijft staan tot 1.4 erdoor is |
| Google Play, productie | **versiecode 8 (1.4) — in beoordeling**, 178 landen, volledige uitrol |
| Google Play, gesloten test | versiecode 8 (1.4) — in beoordeling |
| Google Play, beleid | afwijzing van 2 oktober staat open; zie hieronder waarom dat geen nieuw probleem is |

Versiecode 7 is niet weggegooid maar **vervangen**. Weggooien kan niet zolang een
release in beoordeling is -- die knop staat er wel en is grijs. Een nieuwe
release aanmaken kan wél, en bij het insturen vraagt Play of je de lopende
beoordeling opnieuw wilt starten. Dat is gedaan: wat je opgeeft is een
beoordeling van een paar uur oud op **1.3**, en wat je ervoor terugkrijgt is één
ronde op 1.4 in plaats van twee rondes achter elkaar.

### Nagekeken op een echt toestel — 3 oktober

Het rapport vóór lancering is nooit verschenen, ook niet nadat versiecode 8 op
de testbaan was ingestuurd en daar netjes op *In review* stond. Waarom niet is
niet uitgezocht; het vermoeden is dat Google die testrobots niet laat lopen
zolang een app onder handhaving staat. Niet belangrijk genoeg om op te wachten,
want de vraag die dat rapport moet beantwoorden -- gaat de app open op een
echte Android -- is op de Galaxy Tab zelf beantwoord: **hij opent en ziet er
goed uit**, met dezelfde `.apk` als de bundel die in de winkel ligt.

Daar is `npm run opstoestel` voor gemaakt (`f40bb3b`): `adb` staat op Windows
niet in het PATH, en de oude versie moet er eerst af omdat een bundel uit de
Play Store door Google ondertekend is en een eigen `.apk` door onszelf.

### De afwijzing gaat alleen over versiecode 4 — nagekeken 3 oktober

Op *Policy status* staan twee rode regels. Dat zijn geen twee problemen: de
tweede ("Not adhering to Google Play Developer Program policies") is de
paraplu waaronder Google de handhaving hangt, zonder eigen oorzaak. De eerste
is de echte, en die noemt onder *Reviewed app bundles* precies één bundel:

    4 (1.2)   Inactive   Target SDK 36   First published Sep 29, 2026

Met als reden: *"Crashes: Your app crashes after opening."* Dat is de
MainActivity-crash die op 2 oktober gevonden, gerepareerd en op de Galaxy Tab
bevestigd is. Er is dus niets nieuwers kapot, en versiecode 7 en 8 dragen
allebei de reparatie.

**Niet in beroep gaan.** De pagina biedt het aan met vijf tot acht dagen
wachttijd, en een beroep zegt: jullie hadden het mis. Google had het niet mis.
De weg terug is een versie die niet meer crasht, en die ligt er. Google zegt
er zelf bij wat wel helpt: *"Make use of test tracks to thoroughly test your
app's quality"* — precies wat versiecode 8 nu doet.

### Twee fouten die vandaag gevangen zijn

**Een `.at(-1)` in het leerpad** (`37225ad`). `bundelcheck` sloeg alarm
halverwege de winkelbouw: die functie bestaat pas vanaf Chrome 92, en
`minSdkVersion` 24 laat een WebView van Chrome 51 toe. De app zou opengaan en
meteen omvallen — dezelfde categorie als de afwijzing die openstaat. De lijst
met te nieuwe functies staat nu in `scripts/lib/tenieuw.mjs`, met twee lezers:
`bundelcheck` op de gebouwde bundel en `oudewebview.test.ts` op de bron, in
elke testronde.

**De releasenotities gingen niet mee** (`0b729a7`). `naartrack` zocht ze op met
`bundel.versionName` — maar het antwoord van Google op een upload draagt alleen
`versionCode`, `sha1` en `sha256`. Dus zocht het script naar
`wat-is-nieuw-undefined.md` en meldde dat er geen notities waren. Versiecode 8
staat daarom zonder teksten op de testbaan; dat is cosmetisch, maar bij de
productierelease is het de tekst die elke bezoeker leest. De naam komt nu uit
`docs/versies.json`.

### Wat er nog te doen is

1. **Rapport vóór lancering** van versiecode 8 lezen (Test and release →
   Testing → Pre-launch report).
2. Is dat schoon: **versiecode 7 weggooien en versiecode 8 naar productie**,
   mét de zes teksten. Eén beoordelingsronde in plaats van twee, en de versie
   die de winkel weer in gaat is meteen 1.4.
3. Goedkeuring afwachten in allebei de winkels, dan vrijgeven.
4. `npm run live -- --google` voor de Play-knop op de site.
5. De communicatie uit `store/lancering/`.

**Niet meegegaan met de iOS-inzending:** de drie abonnementen met de Franse
teksten. Die stonden op *Prepare for Submission* en de inzending telt één item.
Geen probleem — de producten zelf zijn goedgekeurd en verkopen door, alleen hun
Franse vertaling ontbreekt, dus een Franse koper ziet de Engelse tekst. Gaan
mee in de volgende ronde.

## Waar het vanavond op staat — 2 oktober

Beide winkels hebben een inzending liggen, en voor het eerst is dat bij allebei
dezelfde, gerepareerde code.

| | |
|---|---|
| Google Play | versiecode 7 (1.3) — productie én gesloten test, in beoordeling |
| App Store | 1.1 (build 9) — ingediend, op *Automatically release* |
| App Store, live | 1.0 (build 7) sinds vanavond |

**Wat er in de lucht hangt tot 1.1 erdoor is.** Build 7 staat live met de knop
die het e-boek aan het toestel gaf in plaats van aan de app: op een iPhone
opent die lichess.org. Gerepareerd op 1 oktober 17:19 (`3946200`), en build 9
is daarná gebouwd, dus 1.1 lost het op. Tot die tijd raakt het alleen wie het
jaarabonnement of het boek koopt.

**Wat er klaarligt voor de volgende ronde** (build 10, versiecode 8), nog in
geen enkele winkel:

- **Een startscherm in vier stappen** (`b72d38f`, `cf8a9b2`): taal, dan wie je
  bent (naam en een dier uit tien), dan hoe je meeleest (Arabisch schrift, de
  klanken in ons alfabet, of allebei), dan hoe het eruitziet (een van vier
  kleuren, en licht of donker). Daarvoor was het één talenlijst, en daarna stond een kind in een
  app die er voor iedereen hetzelfde uitzag — met een uil die het niet gekozen
  had en "Leerling" waar zijn naam hoort. Elke keuze gaat meteen de staat in;
  alleen `langPicked` gaat aan het eind om.
- **Een kleur die van jou is.** Saffraan, zellige, terracotta of munt, op de
  knop waarmee je verder gaat, je voortgangsbalk en je avatar zelf. Níét
  op groen-is-goed en rood-is-fout: die betekenen iets, en een kind dat zijn
  eigen "goed" op oranje zet kan daarna niet meer zien of hij het goed had.
  Nagerekend op 2 oktober: de zwakste is terracotta met 5,55 op 1 tegen de
  knoptekst, waar 4,5 de norm is. `kleurkeuze.test.ts` rekent het na en legt de
  bolletjes in de app naast de tokens in `index.css`. Saffraan krijgt geen
  stempel op de wortel, dus een oude opslag ziet er precies zo uit als altijd.
  Nagekeken op schermafdrukken van 390 pixels in allebei de standen en
  goedgekeurd.
- **De diplomaplank** (`f84402f`). Een module afmaken gaf tot nu toe een vinkje
  op een pad dat alleen het kind ziet. Nu geeft het een diploma, en daar hoort
  een handtekening en een woordje van een ouder of leerkracht bij — dat is het
  enige in de app dat een ouder iets te doen geeft. De plank wordt bij elke
  start bijgewerkt en niet alleen aan het eind van een les, want anders begint
  de plank van iemand die de app al een jaar heeft bij de unit die hij hierna
  doet.
- **De les ziet er anders uit** (`5b67b7c`): wie het fout had, zag niet wat het
  dan wél was. Zes standen voor een antwoord in plaats van twee, en de rand om
  "dit was het juiste antwoord" haalde 2,28 op 1 — onder de norm, op precies
  het moment dat een kind iets moet leren.
- Na het betalen kom je op `/profiel?welkom=1` uit, waar naam en avatar bij
  elkaar staan (`621fb63`).
- **Drie sloten die er niet waren** (`1ebc487`). "Alles wissen" had geen
  ouderpoort: twee tikken en de voortgang van maanden was weg. De poort bleef
  open nadat de app van het scherm af was geweest — een app op een tablet gaat
  niet dicht maar weg, dus "één keer per sessie" was in de praktijk één keer en
  daarna nooit meer. En terugzetten nam de taal van het andere toestel mee, dus
  wie een bestand van een Frans neefje terugzette moest zijn eigen taal
  terugzoeken in een menu dat hij niet meer kon lezen.
- **"Voortgang opslaan" doet nu iets** (`b936d9c`). Die knop deed niets in
  allebei de winkelbuilds: Capacitor zet geen `WKDownloadDelegate` en geen
  `DownloadListener`, dus een webweergave laat een download stil vallen. Op het
  web nog steeds een bestand, in de app een venster met de tekst en een
  kopieerknop, en "Tekst plakken" om hem terug te zetten.
- **De drie gratis dagen staan in de vraag erover** (`b56ef7c`). Het plaatje
  zei "Start 3 dagen gratis", de vraag eronder "met de eerste dagen gratis" —
  zonder getal, op de ene plek waar iemand het nazoekt voordat hij betaalt.

### De vijf oppervlakken, verbouwd en nagekeken — 3 oktober

Vijf ontwerpers hebben elk één oppervlak van de app herbouwd, elk in een eigen
werkmap, en vijf critici hebben het daarna stukgeslagen tegen de harde grenzen.
Alle vijf kwamen uit op "nemen, met aanpassing", en die aanpassingen zijn
gedaan en nagemeten voordat er iets de boom in ging.

| Waar | Wat | Wat de criticus eruit haalde |
|---|---|---|
| Het leerpad (`d14db12`) | 26 stukken weg waar er nul waren; de titel naast de knoop in plaats van eronder, en daardoor kon de hele weg getekend worden. Bladzijde 9 tot 11 procent korter | De ring om "hier sta je" stond er in beweging helemaal niet vol (gemiddeld 0,336); groen beloofde twee keer een stuk weg dat niemand gelopen had; de tegelvloer verspringt een halve tegel bij elke bladzijdewissel |
| Het startscherm (`d9e1a49`) | Vier stappen met een strook zellige, een mascotte per stap en een voorbeeldkaart die meebeweegt | Het paneel kon niet scrollen — op 320 bij 568 stond de kop van drie van de vier stappen boven de rand en was er geen manier om erbij te komen |
| Het profiel (`ce7533f`) | Insignes om te willen in plaats van hangsloten; "wat je kent" in woorden | De weekgrafiek tekende nooit iets: alle zeven staven waren altijd nul pixels hoog |
| De les (`a07f9fd`) | Zat al in de boom sinds `5b67b7c` | Een weggezakt antwoord was niet meer te lezen (2,95 op 1); twee vakjes naast elkaar waren 18 pixels in hoogte gaan verschillen; de beloningspil lag over een antwoord |
| De tabbalk (`a1bbea5`) | Vijf emoji eruit, vijf lijntekeningen erin; waar je bent aan drie dingen te zien | De schuivende ruit wiste onderweg de tekens waar hij langs kwam (1,01 tot 2,26 op 1) |

Wat er onderweg nog bijkwam: er is weer **één warme schaduw** en **één vraag
of beweging uit moet**. Drie van de vijf hadden hun eigen bruin gekozen en twee
hun eigen halve lezing van "rustig" — logisch bij vijf werkmappen, en precies
wat je op het scherm ziet zonder het te kunnen aanwijzen.
`eensysteem.test.ts` valt om bij de volgende die een eigen bruin kiest, en hij
vond meteen een vierde geval dat er al stond.

**Geparkeerd tot na de lancering:** het hoogtestelsel uit het tabbalk-ontwerp
(vijf treden waar Tailwinds hele schaduwtrap naar wijst). Beter dan waar we nu
staan, en het zou de omhulsels rond `Card` overbodig maken — maar het verandert
elke kaart in de app in één keer, en dat is geen wijziging voor de dag voor een
winkelbouw.
- De plugincontrole vóór het bouwen en de klassencontrole erna.
- `docs/versies.json`, en de releasenotities die vanzelf meegaan.
- De Franse abonnementsteksten: die staan nog op *Prepare for Submission* en
  gingen niet mee met 1.1. Een Franse koper ziet tot dan de Engelse, en die
  klopt.

**Nog open, geparkeerd:** een leeftijd op het profiel. De vraag is niet of het
kan maar wat de app ermee doet; zonder antwoord daarop is het een veld waar een
beoordelaar naar vraagt en waar niets mee gebeurt.

## De app

| | |
| --- | --- |
| Inhoud | 17 units, 432 opnames, 304 woorden — af |
| Website | 8 pagina's × 6 talen, nagekeken op dode links en losse eindjes |
| Tests | 1898, groen — daar zitten de 77 van de worker al in |
| Google Play | **versiecode 7 ingestuurd op 2 oktober** — productie én gesloten test, in beoordeling. De crash is gevonden, gerepareerd en twee keer bevestigd: `watzitin` ziet de vier klassen in de dex, en de app opent op de Galaxy Tab |
| App Store | **1.0 (build 7) staat live** sinds 2 oktober, stil. **1.1 (build 9) ingediend op 2 oktober**, op *Automatically release* — met de Franse abonnementsteksten erbij |
| Uitbetalen | **rond bij allebei** — Google geverifieerd op 1 oktober |

### Goedgekeurd — 1 oktober, 16:46

*"We're pleased to let you know that your app, Darijaforkids, has been
approved for distribution."* Vierde ronde bij Apple, en de eerste die het
haalde. Build 7, versie 1.0.

**Niet vrijgegeven.** Bij het inzenden is *Manually release this version*
gekozen, dus de app staat klaar en wacht op jou. Dat is precies waarvoor die
keuze er was.

##### Vrijgegeven — 2 oktober

1.0 staat live. De status in App Store Connect is *Ready for Distribution*, en
dat is niet hetzelfde als het wachten waar hieronder over geschreven werd:
wachten heet bij Apple *Pending Developer Release*. Stil vrijgegeven, zonder
aankondiging — die komt pas als Android er ook is.

Daarmee gaat het slot van de abonnementen eraf, en dat is wat de volgende drie
stappen mogelijk maakt: de vier talen bij de drie aankopen, de proefperiode bij
Maand, en één echte aankoop. Die moeten alle drie in het gat vóór 1.1 wordt
ingestuurd — zodra een versie in beoordeling is, zijn die velden alleen-lezen.

De tekst hieronder is van 1 oktober en beschrijft waarom er toen gewacht werd.

#### Waarom niet vandaag

De meeste mensen in het kanaal zitten op **Android**, en Play beoordeelt
inzending 4 nog — reken op 5 of 6 oktober. Vrijgeven bij Apple alleen betekent
dat je je aankondiging opmaakt voor de kleinste helft van je publiek en voor
de rest een tweede keer moet komen. Eén lancering is sterker dan twee halve.

Dat is geen wachten maar werken: het slot op de abonnementen gaat er door de
goedkeuring af, en dat was tot vandaag de reden dat een hoop niet kon.

#### Wat nu wél kan, en tot vandaag niet

| | |
|---|---|
| ~~De proefperiode bij **Maand** nakijken~~ | **gedaan 2 oktober** — staat er, 175 landen, 3 dagen, net als bij Jaar |
| De vier talen bij de drie aankopen | Frans, Duits, Spaans, Italiaans — de teksten staan klaar in `store/abonnement-teksten.md` |
| Nameten op een toestel | via TestFlight kopen en kijken wat het venster van Apple zélf zegt: staat er *3 dagen gratis, daarna € 59,99*? |
| Build 8 / versie 1.1 bouwen | de FAQ-reparatie, het geluidsadvies per toestel, edge-to-edge en het nieuwe keuzescherm zitten in de code en niet in build 7 |

### De afwijzing van 29 september, en wat eraan gedaan is

| Richtlijn | Wat Apple zag | Stand |
|---|---|---|
| **2.3.10** Accurate Metadata | de App Store-beschrijving noemde Google Play | **gerepareerd**, zes talen — plus vier schermen in de app zelf |
| **3.1.2(c)** Subscriptions | de omrekening naar een maand stond duidelijker dan het afgeschreven bedrag | **gerepareerd**, zes talen, nagemeten op de iPad waar Apple keek |
| **2.3.2** Accurate Metadata | bij alle drie de aankopen stond het app-icoon in het beeldveld | **gerepareerd** — `npm run iapbeeld` maakt er drie |

#### 2.3.10 zat op meer plekken dan Apple noemde

De regel luidt voluit: *"don't include names, icons, or imagery of other mobile
platforms or alternative app marketplaces **in your app or metadata**"*. Apple
noemde de beschrijving, maar dezelfde namen stonden op vier schermen ín de app:
het koopscherm, het ouderscherm, de privacyverklaring en de voorwaarden.

Alle winkelnamen komen nu uit één bestand, `src/i18n/winkels.ts`, dat per taal
en per platform de vorm geeft die de zin nodig heeft. Nagemeten in Chromium:
dertien routes met het platform op iOS, in zes talen — nul platformnamen.

Drie dingen die daarbij boven water kwamen en geen winkelnaam waren:

- De privacyverklaring waarschuwde dat de opname bij een spreekoefening naar
  de maker van de browser gaat, *"bij Chrome: Google"*. Die spraakherkenning
  is uit de code gehaald; wat er nu gebeurt is opnemen en jezelf terughoren,
  en de opname blijft op het toestel. Een onjuiste mededeling over de stem van
  een kind is erger dan een merknaam.
- De terugvaltekst *"een abonnement afsluiten kan in de app uit de App Store of
  Google Play"* stond achter een markering die niets verbergt. Die tekst
  verschijnt op een toestel zodra de winkel niet opstart.
- *"Apple en Google zijn de verkoper"* wordt met één winkel enkelvoud.

#### Wat er op 30 september is ingediend

Vijf items in één indiening, om 11:58:

| Item | Wat eraan veranderd is |
|---|---|
| `iOS App 1.0 (6)` | zeven beschrijvingen vervangen, build 6 gekozen |
| `Volledige toegang` | de groep, ongewijzigd maar verplicht mee |
| `app.darijaforkids.yearly` | Engelse en Nederlandse tekst, eigen beeld, nieuwe review-screenshot |
| `app.darijaforkids.monthly` | idem |
| `app.darijaforkids.ebook` | idem |

De beschrijving stond in **zeven** talen, niet zes: `French (Canada)` staat er
ook, en Nederlands is Primary. Een overgeslagen taal houdt zijn oude tekst,
dus die zeven moesten allemaal. De teller onder het veld is de controle: 427
is de oude tekst, 3850 tot 3970 de nieuwe.

#### Het werd build 7

Bij het kiezen van build 6 gaf App Store Connect een fout. In plaats van er
aan te trekken is er een nieuwe archivering gemaakt en als **build 7**
geüpload; dat is de bundel die nu in beoordeling ligt. Aan de app zelf is
tussen 6 en 7 niets veranderd — dezelfde code, een ander nummer.

Dat `npm run ios -- --build <n>` het nummer stil liet vallen als er geen
`ios/`-map was, is dezelfde dag gerepareerd: het script stopt nu met een
foutmelding in plaats van met exitcode 0. Een build archiveren met het oude
nummer is precies hoe je twee keer hetzelfde bij Apple aanbiedt.

**Wat niet in build 7 zit:** de platformnamen in de FAQ op de landingspagina.
Die reparatie stond klaar maar kwam na het uploaden, en opnieuw archiveren om
één tekst zou de beoordeling met dagen terugzetten.

**De reparatie is op 1 oktober nagemeten en staat klaar voor de volgende
bundel.** Niets meer te doen aan de code; alleen archiveren.

De regel is preciezer dan "geen winkelnamen": 2.3.10 verbiedt de **andere**
winkel. Je eigen winkel noemen mag, en dat moet ook — een koper die zijn
abonnement wil opzeggen heeft die naam nodig. Nagemeten over zes talen en
allebei de platforms, met de andere winkel als zoekpatroon: **nul treffers**.

Wat er wél staat, en dat is precies goed:

| Platform | De FAQ zegt |
|---|---|
| iOS | "…in de app via **de App Store** en je zegt daar ook op" |
| Android | "…in de app via **Google Play** en je zegt daar ook op" |
| website | "…via **de App Store of Google Play**" |

Let op het lidwoord: *de* App Store, maar Google Play zonder. Dat zit in
`winkels.ts` omdat het per taal verschilt — in het Duits is het "über den App
Store" naast "bei Google Play".

Een eerdere meting hiervan gaf veertien treffers en dat was vals alarm: hij
zocht ook de eigen winkel, en `ios` zit als lettergreep in Spaanse woorden als
*ejercicios*. Zoek dus op de andere winkel, met woordgrenzen.

#### Het slot, en hoe we eruit kwamen

De aankopen stonden op **Ready for Review** in de afgewezen indiening van
28 september en waren daardoor alleen-lezen. Vijf manieren geprobeerd, alle
vijf dicht:

| Geprobeerd | Wat er gebeurt |
|---|---|
| Localisatie openen | een kijkvenster zonder invulvelden, alleen een knop *Done* |
| `Add for Review` | grijs |
| `Edit` bij de abonnementenlijst | de selectievakjes zijn uitgeschakeld |
| De beeldtegel | krijgt een blauwe rand, maar er opent geen bestandskiezer |
| Een item uit de indiening halen | alleen de app-versie heeft een actie |

Wat het wél losmaakte: **Cancel Submission**, onderaan de indieningspagina.
Het bevestigingsvenster waarschuwt alleen dat geaccepteerde items opnieuw
moeten — en er was niets geaccepteerd. Daarna stonden alle vier de items op
*Developer Rejected* en waren ze bewerkbaar.

Twee dingen die daarbij misgingen en de volgende keer tijd schelen:

1. **De app-versie alleen indienen werkt niet.** Om 11:43 ging er een
   indiening weg met één item. Apple weigert een abonnementsgroep zonder
   abonnement, én de aankopen moeten mee met de versie — anders staat de app
   straks in de winkel waar niemand iets kan kopen. Die indiening moest dus
   weer ingetrokken worden.
2. **`Add for Review` opent een keuzemenu.** Daar staat de bestaande *Draft
   Submission* én *Create New Submission*. De tweede maakt een losse
   indiening; alles hoort in dezelfde.

De volgorde die werkt: eerst alles bewerken, dan per item `Add for Review` →
de bestaande draft kiezen, dan de app-versie erbij, en pas verzenden als het
paneel **5 items** toont en de gele waarschuwing weg is.

#### 3.1.2(c): nagemeten, niet aangenomen

Apple eist niet dat het jaarbedrag er staat — dat stond er — maar dat het
het duidelijkste element is. Op de iPad Pro 11-inch waarop zij keken, in alle
zes de talen: **24px/800 voor € 59,99, 12px/400 voor de omrekening**, en het
jaarbedrag staat erboven.

#### 2.3.2: drie eigen promotieafbeeldingen

Het veld heet in App Store Connect **Image (Optional)**, 1024×1024, boven
*App Store Promotion*. Daar stond bij alle drie de aankopen het app-icoon —
dus niet uniek, en precies het ene beeld dat Apple uitsluit. `npm run
iapbeeld` maakt er drie van 1024×1024, getekend, elk anders, zonder tekst en
met de hoek linksonder leeg — daar legt Apple zelf de prijs overheen. Ze staan
in `store/iap-beelden/` en heten naar hun product-id.

Apples kortste uitweg — de promotieafbeelding gewoon verwijderen — hoeft dus
niet meer. Verwijderen mag nog steeds, als je de aankopen niet wilt promoten.

Wat er in build 5 zit en niet in build 4: het antwoord op richtlijn 4.2
(microfoon, trillen, herinnering, breder op een iPad — zie `docs/APPLE-4.2.md`)
en de twee prijsreparaties (`$4.17` in plaats van `US$ 4,17`, en de prijzen
opnieuw ophalen zodra de app weer voor staat).

**Bouwen doe je met `npm run ios`**, niet met `npx cap sync ios`. Dat zet ook
de twee regels in `Info.plist` — waaronder die voor de microfoon, en zonder
die regel sluit iOS de app af zodra een kind op de opnameknop drukt.

Het antwoord aan App Review staat klaar in `store/appstore-4.2-antwoord.md`.

### Google Play staat klaar, niet in concept — 30 september

Op het overzicht van alle apps staat bij *App status* het woord **Draft** met
*Internal testing* eronder. Dat leest als "er staat niets op productie", en
dat is het niet. Het dashboard van de app zelf zegt:

```
Production      Active · 0 active devices · 177 countries / regions
Update status   In review
```

Build 4 (1.2) staat dus op Productie in 177 landen en wacht op de review. Die
"Draft" slaat erop dat de app nog nooit is goedgekeurd, en daarom staat er
ook nog een tijdelijke naam: `app.darijaforkids.learn (unreviewed)`.

#### De twee aanbevelingen op het release-dashboard

Allebei *recommended*, geen van beide blokkeert iets.

**Edge-to-edge may not display for all users.** Google's tekst: *"Apps
targeting SDK 35 should handle insets to make sure that their app displays
correctly on Android 15 and later. [...] Alternatively, call
`enableEdgeToEdge()` [...] for backward compatibility."*

Het eerste doen we: `viewport-fit=cover` staat in de meta-viewport, en
`--rand-boven` en `--rand-onder` komen uit `env(safe-area-inset-*)` en gaan
naar de bovenbalk, de landingspagina, het oefenscherm, het paneel en de
tabbalk. `randen.test.ts` bewaakt de voorwaarde: zonder die viewport-meta
blijven die waarden altijd nul.

Het tweede — `enableEdgeToEdge()` — is hun alternatief en is cosmetisch: het
zorgt dat het er op Android 14 en lager óók zo uitziet. **Niet gedaan, en
bewust.** Op die toestellen tekenen de systeembalken nu hun eigen achtergrond
en overlapt er niets. Zet je edge-to-edge daar wel aan, dan moeten de insets
er ook kloppen, en doen ze dat niet dan schuift de bovenbalk van de app onder
de statusbalk. Dat test je met een toestel in je hand, niet blind.

**R8 optimization.** Een advies over geheugen en bestandsgrootte. Ook niet
gedaan; het raakt niets dat kapot is.

### Richtlijn 2.3.8, twee rondes — de app wordt een kinderapp

Op 25 september viel Apple over de **ondertitel**. Die is in alle zes de talen
vervangen en dezelfde build is opnieuw ingediend. Op 27 september viel hij over
de **naam** zelf: `Darijaforkids` bevat *for kids*, terwijl de app niet in de
Kinderen-categorie was ingediend. Dat risico stond al als open punt genoteerd.

Hernoemen is geen optie — dat is het merk, het domein, de socials en de
titelpagina van tweeënnegentig boeken. Dus gaat de app de Kinderen-categorie
in, en dat is ook eerlijker: bij Google Play staat hij al aangemeld als
hoofdzakelijk voor kinderen.

Het dure deel was al af (geen advertenties, geen analytics, geen externe SDK's,
en de ouderpoort bestond al). Wat ontbrak zat in de app en is nu gemaakt: acht
plekken waar een kind zich met één tik de app uit kon werken staan achter de
poort, en het handelsblok is afgedrukt in plaats van gelinkt. Eén daarvan was
geen categoriekwestie maar een echt gat: **het e-boek kopen stond achter niets**.

`src/ui/kinderslot.test.ts` bewaakt het. Het volledige verhaal, het antwoord
aan App Review en wat jij in App Store Connect aanzet, staat in
`docs/APPLE-2.3.8.md`.

**Gedaan op 27 september.** *Made for Kids* staat aan met leeftijdsband 6–8,
het korte antwoord uit `docs/APPLE-2.3.8.md` is via Reply to App Review
verstuurd, en build 5 is ongewijzigd opnieuw ingediend. Er ligt dus geen nieuw
bestand bij Apple — alleen een andere classificatie.

Apple zegt er zelf bij: *once your Made for Kids app is approved by App Review,
all subsequent updates will need to follow the Kids category guidelines*. Vanaf
de goedkeuring is build 6 dus geen keuze meer maar een voorwaarde voor 1.1.

**Build 6 is van ons, niet van Apple.** De reparaties hierboven staan klaar op
de branch. Komt build 5 erdoor, dan worden ze versie 1.1; wijst een reviewer
alsnog af op richtlijn 1.3, dan ligt het antwoord er al. Op de Mac:
`npm run ios -- --build 6`, dan archiveren.

### Handelsverificatie — gedaan

Apple heeft de handelaarsverificatie voor de Digital Services Act op
**24 september goedgekeurd**; het KvK-uittreksel was genoeg. De
handelaarsgegevens staan nu live in de App Store in de hele Europese Unie.

Daarmee is het laatste papierwerk weg dat niet over de app zelf ging. Wat er
nog tussen jou en de winkel staat is de beoordeling van build 5, en verder
niets.

### De dollarprijs op het keuzescherm — afgehandeld

In TestFlight staat er `$49.99` en `$5.99` op het keuzescherm terwijl het
betaalvenster van Apple keurig euro's toont. Daar is niets aan kapot.

In App Store Connect staat **Netherlands (EUR) € 59,99**; dat is nagekeken in
de prijzenlijst zelf. Een koper in Nederland krijgt in de uitgebrachte app
dus € 59,99 te zien, precies wat de website en de vijf winkelschermafdrukken
beloven. TestFlight vraagt de productgegevens alleen bij een dollarwinkel op,
en dat verandert niet door in App Store Connect aan de prijzen te draaien —
een prijswijziging verandert hoogstens wélk dollarbedrag er staat.

Dus: niet meer aan sleutelen. De proef die telt is de app uit de App Store op
een Nederlands account. Wie het eerder zeker wil weten, zet onderaan de
ouderpagina het blok **Winkelgegevens** open: daar staat `EUR` of `USD`
letterlijk, en dat blok zit vanaf de volgende build in de app.

Wat in App Store Connect wél nog open staat, gaat niet over jouw scherm maar
over de andere 174 landen — zie de drie open punten bij *De producten — Apple*
in `docs/LAUNCH.md`.

Dezelfde verbeteringen gaan als 1.2 naar Play, en daar is de oorzaak van de
afwijzing inmiddels gevonden. De bundel van versie 2 bevatte `?.` en `??` --
223 en 167 keer -- en dat is syntaxis van Chrome 80. Met minSdkVersion 24
beloof je Android 7, waar een WebView van Chrome 51 kan staan, en die leest
zo'n bestand niet eens in: wit scherm, geen melding. Het bouwdoel staat nu op
es2015, gelijk aan die belofte.

Versiecode 4 is op 29 september ingediend bij Google, samen met negentien
wijzigingen aan de vermelding en de verklaringen. Zeven dagen, mogelijk langer.
Managed publishing staat aan, dus na goedkeuring gaat de app pas live als Adil
erop drukt. Wat er dan moet gebeuren, en wat al is uitgesloten mocht het weer
misgaan, staat in `docs/ACTIES.md`.

De "wat is er nieuw"-tekst voor beide winkels staat in zes talen in
`store/wat-is-nieuw-1.2.md`.

### De eerste belangstelling, geteld

Op 1 oktober in het postvak nageteld, uit de berichten met onderwerp "Hou me
op de hoogte":

| | |
|---|---|
| Berichten | 12 |
| Verschillende mensen | 11 — iemand stuurde twee keer, drie minuten na elkaar |
| Wanneer | elf op woensdag 30 september, tussen 15:21 en 22:03; één de ochtend erna |
| Kanaal | 43 volgers op dag één |

Woensdag is de dag dat het WhatsApp-kanaal begon. De belangstelling kwam dus
binnen uren, en dat is het eerste harde bewijs dat dat kanaal werkt.

**Alle twaalf kwamen van een telefoon.** De handtekeningen zeggen "Outlook voor
Android" of "Verstuurd vanaf mijn iPhone"; geen enkele van een computer. Dat is
geen toeval maar het gebrek van de mailto-knop: die opent alleen iets als er een
mailprogramma is ingesteld, en op een laptop is dat vaak niet zo. Hoeveel mensen
daar klikten en niets zagen gebeuren weet niemand — daar bestaat geen spoor van.

**De namen staan hier niet.** Die horen niet in een repository: die gaat naar
GitHub, komt in elke checkout terecht en blijft in de geschiedenis staan ook als
je het bestand later weghaalt. Ze zijn als csv aan Adil gegeven voor zijn eigen
administratie.

### "Hou me op de hoogte" schrijft nu in de database

Tot 1 oktober was die knop een `mailto:`-link. Dat kost op twee manieren.

Een mailto doet niets als er geen mailprogramma is ingesteld — op een laptop
eerder regel dan uitzondering. De bezoeker klikt, ziet niets gebeuren, en is
weg; wij merkten er niets van. En als het wél werkte kwam er een mail in een
postvak: dat is geen lijst. Op de lanceerdag moet iemand die adressen met de
hand overtikken, zonder te weten welke taal ze spraken en zonder bewijs van
toestemming.

`POST /aanmelden` op de worker deed dit allemaal al — taal opslaan,
bevestigingsmail sturen, de rij pas op `bevestigd` zetten als de link is
aangeklikt. De app gebruikte die route al; de website niet. Nu wel.

Nagemeten in een echte browser op de gezette site: een geldig adres levert één
verzoek op met `{email, taal, nieuws: true, voortgang: false}`, het formulier
verdwijnt en de bevestiging verschijnt. Een adres met een typefout levert nul
verzoeken op en een foutmelding in de taal van de bladzijde.

Twee dingen die onderweg stilletjes mis hadden kunnen gaan:

- Het blok staat **twee keer** op een bladzijde en droeg zijn script twee keer
  mee, dus bond het tweede script ook het eerste formulier: één klik, twee
  verzoeken. Er zit nu een rem op.
- `display: flex` wint van de `display: none` van het hidden-kenmerk, dus het
  formulier bleef staan ná het versturen, onder "kijk in je mail".

**De boekenbladzijde heeft hetzelfde gekregen**, met een eigen onderschrift:
daar gaat het over een nieuw deel en niet over de app. De rest is gelijk, want
het is één lijst. Nagemeten in het Nederlands en het Duits: één verzoek, met de
taal van de bladzijde erin.

Wat er aan `mailto:` overblijft op de site zijn zes contactknoppen ("hoe werkt
het afrekenen") en zes kale mailadressen. Dat zijn vragen en geen aanmeldingen,
en die horen een mailto te zijn.

### De Play-winkelpagina is nog dicht

Op 30 september nagekeken in een venster zonder inlog:
`play.google.com/store/apps/details?id=app.darijaforkids.learn` geeft
**404 — Not found on this server**. De vermelding staat in de console op
Productie in 177 landen, maar buiten de console is er niets te zien.

Het adres is nagelopen en klopt: `applicationId "app.darijaforkids.learn"` in
`android/app/build.gradle`, gelijk aan `appId` in `capacitor.config.ts` en aan
wat `playStoreUrl()` bouwt.

Een 404 zegt bovendien méér dan een lege pagina. Was de app ooit gepubliceerd
en daarna beperkt, dan geeft Play een pagina met "niet beschikbaar in jouw
land". *Not found* betekent: deze vermelding is nooit naar buiten gegaan. Wat
in de console op Productie staat is de inrichting van de track, niet een
release die het publiek kan zien.

Dat is geen storing — het is managed publishing die zijn werk doet. En het is
consistent met de website, want `npm run live` meldt voor allebei de winkels
"leeg, de website zegt binnenkort". Er is dus geen bezoeker die naar een dode
knop loopt.

**Nagekeken op Publishing overview: *In review*.** *Changes ready to publish*
is leeg, er ligt dus niets op ons te wachten. Google is bezig.

Het Dashboard verklaart de rest: de tijdelijke naam is
`app.darijaforkids.learn (unreviewed)`. Dat betekent niet "nog nooit bekeken"
maar **nog nooit goedgekeurd** — inzending 3 is op 23 september wel degelijk
beoordeeld en afgewezen. Zolang er geen goedkeuring ligt draagt de app bij
Google zijn eigen naam niet, staat de winkelpagina op 404 en telt hij nul
actieve apparaten. Drie dingen die los alarmerend lijken en samen precies
kloppen.

Submission activity, voor wie de reeks wil narekenen:

| # | Ingediend | Uitkomst |
|---|---|---|
| 4 | 29 sep | **In review** — met Closed testing erbij, dat had 3 niet |
| 3 | 23 sep | afgewezen — het witte scherm, `?.` en `??` in de bundel |
| 2 | 22 sep | zelf ingetrokken |
| 1 | 21 sep | zelf ingetrokken |

Google rekent voor een app zonder goedkeuring tot zeven dagen, bij een nieuw
ontwikkelaarsaccount soms langer; reken op 5 of 6 oktober en schrik niet van
later.

Zodra het groen is verschuift het blok naar *Changes ready to publish* en
verschijnt er een knop **Publish**. Managed publishing staat aan, dus ook dan
kiezen wij de dag.

Voor de volgende keer, want dit is de stille van de drie: staat er ooit
*Changes ready to send for review*, dan is er nooit iets verstuurd. Dat blijft
eindeloos staan zonder dat er ergens iets rood kleurt.

### Klaar voor de volgende ronde — 1.1 bij Apple, 1.3 bij Play

De nummers lopen uiteen omdat de winkels niet gelijk op gaan: bij Apple is 1.0
de eerste die de beoordeling haalt, bij Play staat 1.2 al live. Het is dezelfde
bundel code, en de "wat is er nieuw"-tekst staat in zes talen in
`store/wat-is-nieuw-1.1.md`. `winkelnieuws.test.ts` bewaakt dat elk bestand
alle zes de talen heeft en dat geen taal over de 500 tekens van Play gaat —
Play kapt niet af maar weigert de release, en dat merk je pas als de bundel er
al ligt.

Deze zitten in de code maar **niet in versiecode 4 en niet in build 7**, want
die lagen al bij de winkel toen ze werden gemaakt. Ze gaan mee in de volgende
bundel.

#### De lancering gaat met build 7, niet met build 8 — besloten 1 oktober

Build 8 is gebouwd, gearchiveerd en **om 18:43 geüpload** — in Xcode Organizer
staat `1.1 (8)` op *Uploaded to Apple*. Hij wordt **niet ingediend voor de
lancering**; hij staat er om op een echt toestel te kunnen meten.

Een goedgekeurde versie zit vast aan zijn build: build 8 onder 1.0 schuiven
kan niet zonder een nieuwe beoordeling. De keuze was dus tussen lanceren met
wat goedgekeurd is, of een goedkeuring terugleggen op tafel voor een nieuwe
ronde van één tot drie dagen — met een beoordelaar die dan voor het eerst het
keuzescherm na de taalkeuze ziet, precies het soort scherm dat onder richtlijn
3.1.2 valt. Dat is de richtlijn waarop 1.0 al eens omviel.

Vier rondes gekost om hier te komen. Die winst geef je niet terug voor een
FAQ-regel waar de beoordelaar zelf overheen las.

Hetzelfde geldt bij Play, en om dezelfde reden: inzending 4 (versiecode 4,
1.2) ligt in beoordeling, en een nieuwe bundel uploaden zet die beoordeling
opnieuw. Allebei de winkels lanceren dus met wat er ligt.

**Wat de lancering daarmee draagt** en wat er in 1.1 / 1.3 gerepareerd wordt:

| In build 7 en versiecode 4 | |
|---|---|
| De FAQ op de landingsbladzijde noemt beide winkels | Apple is er deze ronde zelf overheen gegaan |
| Het geluidsadvies wijst op Android naar een schuifje dat daar niet zit | |
| Knoppen kunnen onder de balk van Android 15 liggen | de taalkeuze en de volgende-vraagknop |
| Geen keuzescherm na de taalkeuze, geen kaartje na de laatste gratis les, geen knop in de kopbalk | de weg naar het abonnement loopt alleen via een slotje |
| Het e-boek komt bij het jaarabonnement meteen vrij, ook tijdens de proef | |

Die laatste is de enige die geld kost. Drie dagen lang kan een koper het jaar
afsluiten, het boek opslaan en opzeggen. Bij een lancering met enkele tientallen
kopers is dat te overzien, en 1.1 volgt binnen een week — maar het is de reden
om 1.1 niet te laten liggen.

**Indienen: zodra 1.0 live staat.** Dan kost een afwijzing niets meer. Sinds
het besluit van 2 oktober gaat 1.0 stil live en gaat 1.1 er meteen achteraan;
de aankondiging wacht op 1.1 en 1.3 — zie *Besloten op 2 oktober* onder
**Naar go-live**. Dat haalt bovendien dit lek zo snel mogelijk uit de lucht,
zonder dat er ooit veel mensen in dat raam hebben gezeten.

**Het geluidsadvies per toestel.** De uitleg bij "er komt geen geluid uit"
wees naar het stilteschuifje aan de zijkant van een iPhone. Op Android bestaat
dat niet, en een kind dat die raad opvolgt zoekt naar een knop die er niet is.
`geluidUitUitleg`, `mixerStil` en `checkGoed` nemen nu een `stilte`-vlag en
geven per toestel het advies dat klopt: op Android het mediavolume, dat losstaat
van het belvolume. `geluidsadvies.test.ts` bewaakt de 24 combinaties.

**De schakelaar die niets deed.** *Geluid via het mediakanaal* stuurt het geluid
langs `<audio>`-elementen in plaats van door de mixer, en dat heeft één nut: het
stilteschuifje van een iPhone omzeilen. Op Android en op de website stond er dus
een knop die alleen traagheid toevoegde. `heeftStilteschakelaar()` verbergt hem
nu, tenzij hij al aan stond — anders kan niemand hem meer uitzetten.

**De platformnamen in de veelgestelde vragen.** De FAQ op de landingspagina
noemde nog beide winkels. Dat viel bij de eerste meting niet op omdat
`innerText` de inhoud van een dichtgeklapte `<details>` overslaat; met alles
opengeklapt stonden er drie platformnamen. De meting én de bewaking zijn
gerepareerd.

**De ouderpoort vraagt het nog één keer per keer dat de app open is.** Hij
kwam bij élke tik terug — drie mailknoppen, het aanmeldformulier, het beheren
van het abonnement, de twee aankopen — en wie de app aan het inrichten is doet
die som tien keer op een avond.

Weghalen was gevraagd en is niet gebeurd, want de app staat sinds 27 september
in de **Kinderen-categorie** en dat was Apple's voorwaarde om de naam
*Darijaforkids* te mogen houden. Richtlijn 1.3 vraagt daar een poort vóór een
aankoop en vóór een link naar buiten. Hij vraagt níét dat die poort bij elke
tik opnieuw komt — en een poort die zo vaak komt dat men blind doorklikt,
bewaakt helemaal niets.

Het vlaggetje staat in het geheugen van de module en nergens anders: geen
`localStorage`, dus bij elke nieuwe start van de app staat het weer op nul.
Nagemeten in Chromium: eerste keer de som, daarna gaat dezelfde knop meteen
door, en na herladen is de som terug. `poortsessie.test.ts` bewaakt die grens,
inclusief dat er niets op de schijf belandt.

**De veelgestelde vragen staan nu op de ouderpagina.** Ze stonden onderaan de
landingsbladzijde — het eerste scherm dat een kind ziet als het de app opent —
en dat zijn zeven uitklappers over prijzen, talen en welk Darija wij leren.
Die zijn geschreven voor de volwassene die betaalt, en die heeft al een eigen
bladzijde; hij staat in de voetnoot.

Op darijaforkids.eu blijven ze wél onderaan staan: daar is de bezoeker de
ouder en is het de laatste twijfel die weggenomen wordt vóór het downloaden.
`make-site.mjs` leest dezelfde `t.landing.faq`, dus de website verandert niet.
Nagemeten: nul uitklappers op het app-scherm, zeven op `/ouders`, en zeven op
`site/index.html`.

**En "Waarom je kind het onthoudt" is weg — niet verhuisd.** Ook uitleg voor
de volwassene, op het scherm waar een kind elke keer op uitkomt. Verplaatsen
naar de ouderpagina zou dubbelop zijn geweest: `t.parents.methode` behandelt
daar dezelfde vier dingen, uitgebreider. De teksten blijven in `i18n` want
darijaforkids.eu toont ze wél — nagemeten, de kop staat er nog.

**Wat daarmee overblijft, opgemeten op 390 pixels breed:**

| | |
|---|---|
| Leer Darija, de taal van thuis | 1386px — met de knop "ga verder" en het proefwoord |
| Van salam tot de souq | 2136px — de zeventien units; dit is ook voor een kind leuk |
| Gemaakt om aan een kind te geven | 970px — voor de ouder, maar dit is op een telefoon de enige zichtbare weg naar de ouderpagina |
| Yallah — beginnen? | 394px |
| voetnoot | 225px |

Samen 5111 pixels, was 6347. Van 7,5 schermen naar 6,1.

Die derde blijft dus met opzet staan: de link *voor ouders* bovenin is
`hidden sm:block` en op een telefoon dus onzichtbaar. Weghalen zou de
ouderpagina alleen nog via de voetnoot bereikbaar maken.

**En toen is die grotere vraag alsnog beantwoord: de app begint nu bij het
leerpad.** Op `/` staat de landingsbladzijde alleen nog op het web; in de app
stuurt hij meteen door naar `/leren`.

Dat is geen schrapwerk gebleken maar één voorwaarde, en het lost het hele
bezwaar in één keer op. Een verkooppagina is er om iemand over te halen de app
te nemen. Wie hem opent, hééft hem — en scrolde dan elke keer zes schermen
door iets waarvan het antwoord al ja was.

Nagemeten in Chromium met `Capacitor.getPlatform()` op ios en op android: `/`
komt uit op `/leren`, met het leerpad als eerste scherm. Zonder Capacitor komt
`/` uit op de landingsbladzijde, zoals darijaforkids.eu hem nodig heeft.
`startscherm.test.ts` bewaakt het, inclusief de `replace` — zonder die zet de
omleiding een stap in de geschiedenis en valt de terugknop van Android terug op
een bladzijde die hem meteen weer vooruit stuurt.

**Wat daarmee ook opgelost is:** het blok "Gemaakt om aan een kind te geven"
hoefde niet meer te verhuizen. Het staat op een bladzijde die in de app niet
meer vanzelf opengaat, en op de website hoort het er gewoon.

**Na het betalen verandert er nu ook iets zichtbaars.** Dat deed het niet:
sloten verdwenen, de knop in de kopbalk ging weg, en verder zag de app er
hetzelfde uit. Voor iemand die net zestig euro heeft uitgegeven is dat de
verkeerde eerste indruk — de vraag die dan opkomt is "is het wel gelukt?", en
die hoort de app zelf te beantwoorden en niet de bon in een mailbox.

De profielkaart krijgt bij een lopend abonnement een gouden rand, de avatar
een ring, en onder de naam staat **Volledige toegang** met de dag erbij. Geen
pop-up en geen felicitatie om weg te klikken: iets dat er gewoon staat, elke
keer dat je kijkt.

Er staat met opzet *lid sinds* en niet *betaald op*. De eerste dagen zijn
gratis, dus de dag waarop de toegang begon is niet de dag waarop er geld af
ging. `lidmaatschap.test.ts` bewaakt dat in alle zes de talen — dat verschil
omdraaien is een kleine onwaarheid op precies de plek waar iemand zijn aankoop
controleert.

En daarmee wordt `unlockedAt` eindelijk gelezen. Dat veld lag er sinds het
begin en werd nergens gebruikt.

**"Open het e-boek" opende lichess.org.** Niet grappig bedoeld: op de iPhone
in TestFlight ging die knop naar een schaaksite.

Wat er gebeurde: de knop deed `window.open(…, '_blank')`, en dat geeft de link
door aan het toestel in plaats van aan de app. Capacitor serveert de app vanaf
`capacitor://localhost`, dus Safari kreeg
`capacitor://localhost/ebook/darijaforkids-nl.pdf` voorgeschoteld, kon daar
niets mee, en liet het tabblad zien dat er al open stond. Een bestand uit de
app-bundel kan het toestel nooit bereiken — het zit ín de app.

**Dit zit ook in build 7**, de build waarmee gelanceerd wordt. Het raakt alleen
wie het jaarabonnement of het e-boek heeft gekocht, en dat zijn er op dag één
nul, maar het is wel het eerste wat zo iemand aanklikt.

Het boek opent nu op `/boek`, binnen de app, met een knop terug. Nagemeten in
Chromium: geen enkel nieuw venster meer, en de pdf laadt vanaf `/boek` —
583 kB, beginnend met `%PDF-`.

**Nog niet nagemeten, en het moet:** of een WKWebView (iOS) en een
Android-WebView die pdf ook werkelijk tónen in een `<iframe>`. iOS doet dat
doorgaans wel, Android heeft geen ingebouwde pdf-weergave en laat dan een leeg
vlak zien. Dat is minder erg dan een schaaksite maar nog steeds stuk, en op
Android zit de grootste helft van het publiek. Lukt het daar niet, dan is de
echte weg het boek van de worker laten komen in plaats van uit de bundel —
zoals `server/src/lezer.ts` de leesboeken al doet, en dat lost ook de twee
punten in `docs/PAYMENTS.md` op.

**De weg naar het abonnement, op elk scherm.** Er was er één: ergens tegen een
slotje aanlopen. Wie na vier gratis lessen nog eens wilde kijken wat het kost,
moest eerst een gesloten deur zoeken. Nu staat er een knop in de kopbalk —
overal waar die balk staat, dus niet in een les en niet op de
landingsbladzijde. Weg zodra er betaald is. `raakvlak.test.ts` bewaakt het
raakvlak van 44, het verdwijnen bij betaald, en dat het woord op geen enkele
breedte wegvalt.

**Het kaartje als de gratis lessen op zijn.** Wie de vierde gratis les
afmaakte kreeg zijn sterren, een knop "verder op pad", en liep daarna tegen een
slotje aan waar niemand hem voor gewaarschuwd had. Nu staat de mededeling op
het scorescherm, onder de beloningen, en wisselen de twee knoppen van plek —
"verder op pad" is op dat moment immers een knop naar een slot.

**Het e-boek pas na de proefperiode.** Het boek zit bij het jaarabonnement en
het is een pdf: wie hem één keer opent, houdt hem. Iemand kon het jaar
afsluiten, het boek opslaan en op dag twee opzeggen — nul betaald, een product
van € 14,99 mee. Nu is er een toezegging (`ebookVanaf`) en een boek (`ebook`),
en het tweede komt er alleen als de dag voorbij is én de winkel dan nog zegt
dat het abonnement loopt. Zie `docs/PAYMENTS.md` voor de twee dingen die dit
niet oplost.

**Het keuzescherm na de taalkeuze.** Nieuw, en het hoort **in 1.1 en niet in
een reparatiebuild**: een productwijziging meesturen met een afwijzingsherstel
geeft de beoordelaar een nieuwe reden om te kijken.

Het pad had één plek waar het abonnement ter sprake kwam — les vijf, waar de
gratis lessen ophouden. Dat is de goede plek voor wie aan het uitproberen is
en de verkeerde voor wie al overtuigd binnenkomt, en dat tweede is hier geen
bedenksel: wie de app krijgt van iemand die hij kent, heeft het verhaal al
gehoord voordat hij hem opende. Die moest eerst vier lessen doorlopen voordat
hij kón betalen.

Nu staat de vraag er één keer, direct na de taalkeuze, en hij blokkeert niets:
de knop *eerst de gratis lessen* is even breed als de koopknop. Kopen gebeurt
er niet — de knop gaat naar `/volledig`, waar de ouderpoort staat, de
verplichte voorwaardentekst, de prijs uit de winkel zelf en de knoppen om
terug te zetten en op te zeggen. `aanbod.test.ts` bewaakt dat het paneel zelf
niets koopt, dat het achter alle vier de voorwaarden blijft en dat allebei de
knoppen onthouden dat er geantwoord is.

Nagemeten in Chromium op 390 bij 844, in zes talen en in licht en donker:
afslaan bewaart `aanbodGezien`, het paneel blijft na herladen weg, de koopknop
landt op `/volledig`, en zonder winkelbibliotheek — de website — verschijnt het
helemaal niet.

**De zin op het welkomscherm.** Daar stond *"Je begint gratis. Na 3 dagen is
de volledige cursus vanaf € 5,00 per maand"*, in zes talen. Dat leest als een
proefperiode die bij de installatie begint en waarna de app stopt. Dat is niet
wat er gebeurt: de vier gratis lessen verlopen nooit, en de drie dagen horen
bij het abonnement en beginnen pas als iemand dat afsluit. Die zin heeft die
verwarring aantoonbaar veroorzaakt — hij kwam zo terug in een vraag — en zegt
nu wat er werkelijk is: *"De hele cursus is een abonnement: de eerste 3 dagen
gratis, daarna vanaf € 5,00 per maand. Opzeggen kan altijd."*

**Edge-to-edge.** Play Console meldde het bij versiecode 4: vanaf Android 15
tekent een app die SDK 35 of hoger target standaard tot in de hoeken, en dan
ligt er inhoud onder de statusbalk en de gebarenbalk. Vijf plekken hadden dat
nodig, en twee ervan waren meer dan een schoonheidsfoutje: de knop in het paneel
dat van onderen opkomt (de taalkeuze bij de eerste start) en de knop naar de
volgende vraag in een les. Ligt zo'n knop onder de gebarenbalk, dan komt een
kind niet verder.

Alle vijf nagemeten in Chromium met de inset op 48px tegen dezelfde bouw met
0px; `randen.test.ts` bewaakt ze.

**R8 blijft uit.** Play Console raadt het aan, maar `minifyEnabled false` was
een bewuste keuze om R8 als oorzaak van de afwijzing uit te sluiten. Aanzetten
terwijl er een reparatie in beoordeling ligt voegt een onbekende toe. Pas als
versie 4 door is, en dan als een eigen wijziging.

#### De ronde van 1 oktober, avond — gemeten, niet aangenomen

Een laatste doorloop vóór de lancering, met de meetlat erbij in plaats van een
lijstje aanbevelingen. Wat eruit kwam zit allemaal in 1.1 / 1.3.

**Een afgebroken betaling gold als een gelukte.** De zwaarste van de avond, en
niet te zien door naar de app te kijken — alleen door de plugin te lezen.
`offer.order()` wijst niet af als een betaling misgaat: de belofte lost op,
met een foutvoorwerp erin in plaats van niets. In `store.d.ts` van
`cordova-plugin-purchase` staat het letterlijk: `Promise<IError | undefined>`.
De `try/catch` eromheen ving dus niets behalve onze eigen `throw`.

Gevolg: elke afgebroken of mislukte betaling gold als gelukt en `busy` bleef
aan staan. De knop waarmee je het opnieuw probeert bleef "Bezig…" tot de app
opnieuw startte — de enige knop in de app waar geld achter zit.

Nu wordt teruggelezen wat de bestelling teruggaf. Afbreken (code 6777006,
`PAYMENT_CANCELLED`) zet de knop stil weer aan zonder rode regel: wie zich
bedenkt heeft niets fout gedaan en hoort geen storingsmelding te zien. Al het
andere toont wat de winkel zelf zei. En `busy` gaat hoe dan ook uit, ook bij
een gelukte bestelling — dat redt *Vraag om te kopen*, waarbij een ouder op
een ander toestel goedkeurt en de betaling pas uren later volgt. Juist in een
kinderapp niet denkbeeldig. `afgebroken.test.ts` bewaakt de regel én het
nummer, tegen de plugin zelf.

**Vier toegankelijkheidsfouten, alle vier nagemeten.** De kopbalk liep bij een
wortellettergrootte van 24px op elk scherm 62px buiten beeld; met `flex-wrap`
is dat op 16, 20 én 24px nul, en bij normale grootte blijft de balk 77px.
Er was geen zichtbare focusring: nu 3px, gemeten `rgb(13,148,136)` licht en
`rgb(74,222,128)` donker. De mascotte deed acht verschillende bewegingen in
twee seconden, ook voor wie minder beweging heeft ingesteld; met
`<MotionConfig reducedMotion="user">` is dat er één. En het naamveld in de
instellingen had geen naam — de titel ernaast is een `div`, geen `label`, dus
een schermlezer las alleen de plaatshouder voor, en die verdwijnt zodra je
typt. Over tien schermen gemeten: bedienbare dingen zonder naam van 1 naar 0.

**Een foutmelding die loog.** Zonder verbinding zei het aanmeldveld op de
ouderpagina dat het aan ons lag. `aanmelden()` kent nu `'offline'` naast
`'mis'`, in zes talen, met `role="status"` zodat een schermlezer het ook
hoort.

**Drie `lazy()`-regels die niets lazy maakten.** De bouw zei het zelf:
*INEFFECTIVE_DYNAMIC_IMPORT*. `Learn` en `LessonPlayer` staan vast in het
eerste stuk — het leerpad is het eerste scherm — en halen `Bonus`, `Film` en
`HistoryCard` zelf al binnen. Nu staan ze zoals ze werken: eerste stuk van
421,0 naar 417,2 kB, drie waarschuwingen weg.

**In het woordenboek verdwijnt de slotkaart bij nul treffers.** Die gaat over
woorden die je wél ziet staan, en stond tussen de vraag en het antwoord in.

**Zonder `--versie` zegt de Android-bouw nu welk nummer erin komt.** Play
weigert een versiecode die al eens geüpload is, ook een ingetrokken upload, en
dat merkte je pas ná het bouwen en ondertekenen. De waarschuwing komt nu
ervoor, met de opdracht voor het volgende nummer erbij.

**Wat bewust níét is aangeraakt.** De 16 MB `.wav` in de bundel — 432 mono-
opnamen, 16 bit, 16 kHz. Comprimeren scheelt ruwweg zes keer, maar 432
menselijke opnamen hercoderen een paar dagen voor de lancering is precies het
soort wijziging waarvoor we build 7 boven build 8 hebben gekozen. Na de
lancering, als eigen ronde, met luistercontrole.

**Wat schoon bleek.** Geen TODO, FIXME of plaatshouder in de app-code. Twee
`console.error`, allebei terecht (de foutgrens en een winkel die niet start).
De lege schermen van `/herhalen`, `/verhalen`, `/profiel` en het woordenboek
zeggen alle vier wat er aan de hand is en wat je eraan kunt doen. De
koopknoppen stonden al uit tijdens `busy`.

Stand na de ronde: **1339 tests groen in 56 bestanden**, `tsc -b --force
--noEmit` schoon, productiebouw schoon.

#### Wat er van de grote taalapps geleend is — 1 oktober, avond

De vraag was: neem inspiratie van Duolingo. Het antwoord bleek niet "er
ontbreken mechanieken" maar "er staan er drie aan die nooit afgaan".

De app had het hele arsenaal al: XP, niveaus, edelstenen, hartjes die
teruggroeien, een reeks, een dagdoel, vijf dagmissies, insignes, een
herhaalalgoritme en een dagelijkse herinnering. Drie daarvan waren dode code.

**Edelstenen gingen nergens heen.** Vijf missies leveren er eenentwintig per
dag op, plus één per reeks van vijf goede antwoorden. Ze stapelden zich op tot
een getal in de kopbalk dat niets deed. En er lagen twee bestemmingen klaar die
allebei nooit bereikt werden: `refillHearts(kosten)` werd door niemand
aangeroepen, en `addXp` kende de vriesdag wel maar nergens ging dat aantal
omhoog — die tak was onbereikbaar.

Nu kosten een volle rij hartjes 15 edelstenen en een vriesdag er 25, met
hoogstens twee op zak. **Nooit met geld**: edelstenen komen alleen binnen door
te spelen. In de kinderafdeling van Apple ligt dat gevoelig, en terecht — een
kind hoort niet tegen een muur te lopen die alleen met de portemonnee van zijn
ouder weggaat. Om dezelfde reden krijgen abonnees géén onbeperkte hartjes,
hoe goed dat ook voor de omzet zou zijn: dan is de gratis versie expres
vervelend gemaakt, en dat is precies het patroon waar een beoordelaar naar
kijkt.

**Het scherm "je hartjes zijn op" was een doodlopende weg.** Een mascotte, een
zin en één knop terug — precies het moment waarop een kind de app wegklikt.
Er staan nu drie wegen: aanvullen, herhalen (dat met `useHearts={false}`
draait en dus echt nooit een hartje kost — het stond al in de uitleg, er was
alleen geen knop) en terug. Plus de tijd tot het volgende hartje, die alleen
in een `title` op de kopbalk zat; een tooltip bestaat op een telefoon niet.

**Het dagdoel werd nooit "gehaald" genoemd.** `goalMet` stond in de engine en
werd door geen enkel scherm gelezen. Mijlpalen voor de reeks bestonden niet.
Het scorescherm van een les toont nu een eigen kader met wat déze les afsloot:
het dagdoel, de reeks op 3/7/14/30/50/100/200/365 dagen, en een vriesdag die
de reeks heel hield. Een mijlpaal krijgt het gejuich, als laatste in de rij —
hij gaat niet over deze les maar over alle dagen ervoor. En de balk in de
kopbalk wordt groen met een vinkje zodra het doel binnen is.

Twee fouten die bij het nameten bovenkwamen en meteen mee zijn: de lestip kwam
over het hartjesscherm heen, en de eerste versie van het vieren vergeleek met
de staat van vlak vóór het afronden. Dat is te laat — een goed antwoord betaalt
meteen uit, dus `addXp` loopt tijdens de les al mee, en tegen de tijd dat
`finish` draait is de reeks allang opgehoogd. Nagemeten op een echte les: reeks
op 3, een mijlpaal, en er kwam niets in beeld. Nu wordt de staat van vóór de
rónde vastgehouden, en `mijlpaal.test.ts` leest de bron.

Alles nagelopen in de browser op 390px, met een uitgespeelde les.

Stand: **1361 tests groen in 58 bestanden**, `tsc -b --force --noEmit` schoon.

#### De tweede doorloop — 1 oktober, laat

Een ronde langs de dingen die de eerste doorloop niet had gemeten: de
platformgewoontes, het krapste scherm, de formulieren en de schil om de app
heen.

**Het paneel had geen voor- en geen achterdeur.** Het was een `role="dialog"`
met `aria-modal="true"` erop, en verder niets wat daarbij hoort. Het raakt
zeven panelen tegelijk — de taalkeuze bij de eerste start, de ouderpoort, de
lestip, het keuzescherm, stoppen-met-een-les, de terugkoppeling en het wissen
van alle voortgang. De focus bleef erbuiten (een schermlezer las de bladzijde
erachter voor, die niemand meer kon bedienen), Escape deed niets, de bladzijde
eronder schoof mee met een veeg, en **de terugknop van Android ging een
bladzijde terug in plaats van het paneel te sluiten** — op Android precies
verkeerd om, want dat is de knop waarmee je álles wegklikt. Alle vier
gerepareerd in `kit.tsx`, met `src/engine/terug.ts` voor de terugknop.

Let op het detail dat er bijna in bleef zitten: `onClose` is bij elke
gebruiker een pijlfunctie in de JSX, dus een ander ding bij elke tekening.
Stond hij in de afhankelijkheden van het effect, dan werd alles continu
opnieuw opgehangen en sprong de focus telkens terug naar het begin van het
paneel — middenin het typen van de rekensom.

**Op een kleine telefoon met grote letters liep de app buiten beeld.** 320px
breed (een iPhone SE) met een wortellettergrootte van 24px (de grootste
stand). Nagemeten over dertien bladzijden: op élke bladzijde liep er iets
buiten beeld, tot 78px toe, en dan schuift de hele app opzij met de kopbalk en
de knoppen erin. Vijf oorzaken, allemaal "iets wat niet mocht krimpen of niet
mocht afbreken": een Duits woord van negentien letters dat niet afbrak
(`overflow-wrap: break-word` staat nu op `body`), `shrink-0` op de tellers in
de kopbalk, het niveaupilletje naast een unittitel, vier plekken zonder
`min-w-0` in een flex-rij, en `max-w-56` — veertien rem, wat bij 24px
wortelgrootte 336px is en dus op een scherm van 320 geen boven- maar een
ondergrens. Na afloop: 13 bladzijden × 9 combinaties van breedte, lettergrootte
en taal, alles binnen beeld.

**Twee foutmeldingen waren alleen te zien, niet te horen.** De rekensom vóór
een abonnement en de melding dat een betaling misging — achter allebei zit
geld. Nu `role="alert"`, met `aria-invalid` en `aria-describedby` op het veld.

**De rand van het scherm paste niet bij de app.** `theme-color` stond op één
waarde, de donkere, dus op een toestel in de lichte stand tekende Android een
nachtblauwe balk boven een crèmekleurige app. Nu twee waarden, vastgehouden aan
`--surface` door een test. En de instellingen voor `SplashScreen` in
`capacitor.config.ts` zijn weg: `@capacitor/splash-screen` staat niet in
`package.json`, dus ze deden niets. Het startscherm komt van de kant van het
toestel en bestaat daar al in een dag- en een nachtversie.

**Gemeten en in orde, dus niets aan gedaan.** Het opstarten: met alleen de
processor afgeremd — wat klopt voor een winkel-app, want daar staan alle
bestanden in de app zelf — is het leerpad bij 4× trager klaar in 223ms (lcp
660ms) en bij 6× trager in 424ms (lcp 1520ms). Geen knelpunt dat iemand voelt.
De toestemming voor meldingen wordt pas gevraagd nadat iemand de herinnering
zelf aanzet, niet bij het opstarten. De ontwikkelschermen `/uitspraak` en
`/opname` staan niet in de productiebouw (`"/uitspraak"`: nul treffers). Het
nep-Apple-ID `6751234567` staat alleen in een test en een commentaarregel,
nergens in de app. Twee missies tegelijk aanklikken kan niet dubbel uitbetalen,
want `setState` is synchroon. En in de productiebouw staat geen enkele
`console.log`.

**Niet te controleren vanuit hier.** De uitgaande verbindingen van deze
omgeving zijn dicht (de poort geeft 403 op CONNECT), dus de negen externe
links in de app — de vier socials, de twee Gumroad-bladzijden, de EULA van
Apple, darijaforkids.eu en de YouTube-video — zijn niet nagelopen. Dat is een
handmatig vinkje.

Stand: **1383 tests groen in 61 bestanden**, `tsc -b --force --noEmit` schoon,
productiebouw schoon.

#### De derde doorloop — 1 oktober, avond laat

Vijf vondsten, waarvan twee die alleen op Android te zien zijn en één die een
hele categorie fouten afdekt.

**Zeven kleurklassen deden niets.** Tailwind 4 maakt `text-zellige-200` alleen
aan als er een `--color-zellige-200` bestaat. Bestaat hij niet, dan is dat geen
fout en geen waarschuwing: de regel verdwijnt en het element houdt de kleur die
het al had. Zeven van zulke klassen stonden in de app — `zellige-200`,
`zellige-400`, `mint-200`, `mint-300`, `mint-700`, `saffron-700`, `khatim-300`
— en op één na allemaal `dark:`-varianten, dus precies de regels die je in de
lichte stand niet ziet missen. Het badje "incl. e-boek" viel daardoor in de
donkere stand terug op zijn lichte kleur: **2,06 op 1**.

**En negen groepen tekst waren te licht.** Gemeten over twaalf bladzijden in
allebei de standen. De grootste was `text-zellige-600`, de kleur van de
transcriptie — "salam" onder het Arabisch — op 3,74, en alleen in het
woordenboek al driehonderdvier keer. `zellige-600` en `-700` zijn daarom
allebei een trede donkerder; verder kregen de plus-en-min bij de veelgestelde
vragen, de wisknop, het sterrengetal op de profielpagina en het e-boekbadje een
eigen reparatie. **Na afloop: twaalf bladzijden, allebei de standen, alles
haalt de norm.**

`kleuren.test.ts` leest voortaan alle kleurklassen uit de bron en legt ze naast
de tokens, en controleert dat elke reeks van licht naar donker loopt. Dat is de
test die de hele categorie afdekt.

**Acht knoppen waren te klein om te raken.** De veelgestelde vragen staan sinds
deze ochtend op de ouderpagina: zeven uitklappers van 24 pixels hoog onder
elkaar. De stemkeuze in de instellingen kwam uit op 41. Van elf te kleine
raakvlakken naar drie, en die drie staan er met reden — het pijltje op
`/woorden` (36, want de strook eronder is zelf 36 en een grotere pijl verbergt
precies de knop die je wilde zien) en twee links middenin een zin, waar WCAG
2.2 zelf de uitzondering voor maakt.

**De terugknop van Android sloot het keuzescherm de app af.** Dat paneel heeft
geen `onClose` — het heeft zijn eigen twee knoppen — dus stond er geen
luisteraar op de terugknop en deed Android zijn standaardding. Op een verse
installatie is er geen bladzijde om naar terug te gaan, dus dat is de app
verlaten, bij het tweede scherm dat een nieuwe gebruiker ooit ziet. Het paneel
kent nu `onTerug` naast `onClose`: Escape en de terugknop sluiten het, een tik
náást het paneel niet. Dat verschil is er niet voor de sier — dit scherm komt
één keer voorbij, en een kinderduim die ernaast landt zou het voorgoed
wegnemen.

**En de terugknop liep zomaar een les uit.** Het kruisje vraagt "stoppen met
deze les?", de terugknop deed dat niet. Nu wel.

**Het foutscherm had een onleesbare knop.** Dat scherm is met de hand
ingetypt — geen klassen, geen variabelen, niets wat zelf nog kan omvallen — en
dat is precies waarom de kleuren er achterbleven toen de tokens donkerder
werden. Wit op `#14b8a6`: 2,49, op de enige knop van het scherm.

**Gemeten en in orde, dus niets aan gedaan.** Het wegschrijven van de
voortgang: `emit()` zet bij elke wijziging de hele staat in de opslag. Met een
jaar voortgang erin (66 kB, 504 kaarten) kost dat 3,05 ms per keer bij 6×
afgeremde processor, en er gaan 1,3 schrijfacties per beantwoorde vraag
overheen. Dat is vier milliseconde per antwoord — een kwart beeldje, niet te
voelen. Geen reden om er iets aan te forceren. En afgezien van de zeven
kleurklassen staat er geen enkele klasse in de app die de gebouwde css niet
haalt.

Stand: **1399 tests groen in 62 bestanden**, `tsc -b --force --noEmit` schoon,
productiebouw schoon.

#### De vierde doorloop — de dingen die niemand ziet tot het misgaat

Deze ronde ging over veiligheid, kapotte gegevens en wat er gebeurt als iemand
de app te hard aanpakt. Vier vondsten.

**Twee gaten waar een sleutel door kon.** `play-api.json` — de dienstrekening
van Google Play, waarmee je een update kunt uitbrengen onder iemands naam —
stond niet in `.gitignore`. De scripts vragen er met `--sleutel <pad>` naar en
dat pad wijst juist naar buiten de map, maar hem er "even bij zetten" is
precies wat je op een drukke dag doet, en `git add -A` is één toetsaanslag.
Hetzelfde voor `.env.production`: de hoofdmap negeert `.env`, `.env.local` en
`.env.*.local`, maar niet die. Allebei dicht, plus de ondertekensleutels van
Apple en de twee Google-bestanden die er zouden komen als er ooit Firebase bij
komt.

De rest van de controle was schoon: geen privésleutel en geen dienstrekening
in enig gevolgd bestand, niets van dien aard in de productiebouw, en precies
vier `import.meta.env`-waarden in de app — `DEV`, `PROD`, `VITE_DEMO` en
`VITE_POST`. Die laatste is een adres dat toch in elk netwerkverzoek staat.
`KOOP_GEHEIM` en `MAIL_SLEUTEL` blijven op de server. `sleutels.test.ts` vraagt
het voortaan aan git zelf.

**Vier van de veertien kapotte opslagen lieten de app omvallen.** `daily`,
`cards`, `lessons` of `extraCards` op `null` is genoeg: `Object.keys(null)`
werpt, en dat gebeurt in de eerste tekening van het leerpad. Het foutscherm
ving het op, dus niemand zat voorgoed vast — maar de uitweg die het biedt is
"wis alles", en dan is er een jaar voortgang weg om één kapot veld. `hydrate`
neemt een bewaarde waarde nu alleen over als hij de vorm heeft die deze versie
verwacht; alles wat nog wél klopt blijft staan. Na afloop starten alle veertien
op.

**Twee keer drukken betaalt nooit twee keer** — nagemeten in plaats van
aangenomen. Een missieknop twintig keer achter elkaar ingedrukt levert
eenentwintig edelstenen op, precies de som van alle vijf de missies. Het werkt
om één reden die nergens stond: `setState` zet de nieuwe staat er synchroon in,
dus de tweede druk leest al de uitkomst van de eerste. `dubbeltik.test.ts`
houdt dat vast. De rest van de stoeitest gaf hetzelfde beeld: vierentwintig
keer snel springen tussen bladzijden, twintig keer een paneel openen en
sluiten, twintig keer terug — geen enkele uitzondering.

**De inkt waarmee een kind een letter natekent haalde 2,99 op 1.** Die stond
met de hand ingetypt op de oude waarde van `--color-zellige-600` en bleef
achter toen die donkerder werd. De norm voor iets wat geen tekst is maar je
wél moet kunnen zien is 3, en natekenen is een van de twee dingen die deze app
met het Arabische schrift doet. Er is nu een `--inkt-tekenen` per thema;
nagemeten door de lagen echt over elkaar te tekenen en de pixel terug te
lezen: 4,11 licht en 8,00 donker. Die tweede is het bewijs dat één vaste kleur
niet kon kloppen.

**De afhankelijkheden: nul kwetsbaarheden in alles wat meegaat in de app.**
Tien pakketten, allemaal met een reden. Geen analytics-SDK, geen
crashrapportage, geen advertenties, geen volgsoftware — wat de
privacyverklaringen bij allebei de winkels eenvoudig en eerlijk houdt.

`npm audit` meldt wél drie keer "moderate", en die zijn met opzet blijven
staan. Ze komen alle drie uit één plek: `uuid` onder `xcode` onder
`@capacitor/cli`. Dat is een **ontwikkelgereedschap** dat niet in de app
terechtkomt, de fout gaat over een controle op een buffer die alleen misgaat
als je zelf een buffer meegeeft, en `npm audit fix --force` lost het op door
`@capacitor/cli` te **verlagen** naar 8.4.3 — een brekende wijziging in het
gereedschap dat allebei de winkelbouwen maakt, dagen voor de lancering. De
reparatie is hier riskanter dan de fout.

Stand: **1449 tests groen in 66 bestanden**, `tsc -b --force --noEmit` schoon,
productiebouw schoon.

#### De vijfde doorloop — zelfstandig, langs alles wat nog niet gemeten was

**Een koper kreeg te lezen dat hij moest kopen wat hij al had.** Op `/boek`
stond één tak voor "je hebt het boek nog niet", met de tekst van een lés achter
het slot erin: *"Deze unit hoort bij de volledige toegang."* Het boek gaat pas
open ná de gratis dagen — een pdf houd je zodra je hem één keer opent — dus die
drie dagen lang las een betalende klant dat hij moest kopen wat hij een uur
eerder gekocht had. De tekst voor het wachten bestond al en stond op
`/volledig`; nu staat dezelfde hier, met dezelfde datumopmaak.

**Het e-boek was liggend een strook van 48 pixels.** De leeskolom had een vaste
hoogte van `100vh - 10rem`. Op een staande telefoon klopt dat; leg hem plat en
het venster is nog 390 pixels hoog. Nagemeten hield de pdf er 48 van over, en
omdat de hoogte vastzat kon de bladzijde ook niet scrollen: een product van
€ 14,99 zonder weg eruit. Niets houdt de stand van het scherm tegen — Android
draait vrij mee en een iPad staat standaard liggend. Met
`max(37rem, calc(100vh - 10rem))` gaat 844×390 van 48 naar 410 pixels en
blijft 390×844 ongewijzigd.

**Drie bladzijden hadden geen enkele kop**: deze, "deze les bestaat niet" en
"dit verhaal bestaat niet". Op zo'n bladzijde staat verder niets, dus een
schermlezer landt op niets.

**Het ruwe prijsgetal is van de ouderpagina af.** Daar stond achter een knop
wat de winkel over de prijzen zei — met opzet, want staat daar een andere munt
dan op het keuzescherm, dan zit de fout bij ons. Maar er stond ook een kolom
met `59990000` in. Die hielp niemand en maakte van een hulpmiddel voor de ouder
een stuk ontwikkelaarsuitvoer, op precies het scherm dat allebei de winkels als
ondersteuningsadres opvragen.

**Nieuwe bewakers.** De zes e-boeken (bestaat het, begint het met `%PDF-`, is
het niet verdacht klein), de vier lettertypen, elk pad dat `index.html` en de
manifest noemen, en of er ergens nog Nederlands in een andere taal staat.

Die laatste was het nakijken waard: het typesysteem bewaakt dat elke sleutel
*bestaat*, maar niet dat de waarde iets anders is dan het Nederlands —
`titel: 'Woordenboek'` haalt de controle in alle zes de talen. Uitkomst: **684
teksten per taal, en nul die nog gelijk zijn aan het Nederlands.**

**Wat er nagemeten is en in orde bleek**, en waar dus niets aan gedaan is:

- **Offline.** Er is een service worker. Met het netwerk uit laden alle routes
  door, ook na een harde herlaad.
- **Alle eenentwintig instellingen** worden ergens gelezen en doen iets.
- **Het laadbericht** van een bladzijde is bij 1× én 6× afgeremde processor
  nooit in beeld: de stukken komen van schijf en React tekent het nooit.
- **Negentien rommelroutes** — lege parameters, vierhonderd tekens lang,
  vreemde tekens — allemaal netjes opgevangen.
- **Een naam van vierentwintig tekens** en tellers van zeven cijfers lopen
  nergens buiten beeld.
- **Liggend**: geen enkele bladzijde buiten beeld bij 844, 667 of 1024 breed,
  ook niet met de grootste letters.
- **Naar de achtergrond en terug**, vier keer middenin een les: voortgang
  bewaard, nog op dezelfde bladzijde, geen uitzondering.
- **Alle 304 woorden, 100 zinnen en 28 letters** hebben een menselijke opname.
  De spraakmachine is een vangnet dat in de praktijk nooit nodig is.
- **Wat er over de lijn gaat**: aanmelden stuurt adres, taal en twee vinkjes;
  de weekmelding zes getallen en een id. Geen woorden, geen antwoorden, geen
  naam, geen toestelgegevens — en alleen na een bevestigd adres met een
  expliciet vinkje, hoogstens één keer per dag.
- **Vensterhoogtes**: afgezien van `/boek` gebruikt niets een vaste hoogte op
  vensterbasis.

**Eén ding bewust blijven staan, voor ná de lancering.** De service worker
gebruikt één vaste cachenaam (`darija-kids-v1`). Voor alles met een hash in de
naam klopt dat — een nieuwe bouw heeft een ander adres en wordt gewoon
opgehaald. Maar de bestanden uit `public/` houden hun adres: wordt er ooit een
e-boek bijgewerkt, dan krijgt een terugkerende **webbezoeker** de oude. Dat
raakt alleen darijaforkids.eu — in de winkel-app staat de service worker uit
(`!native` in `main.tsx`) — en elke oplossing kost óf een bouwstap óf 3,4 MB
heen en weer. Dat is geen afweging voor de week van de lancering.

**En de spelletjes, met profielen van nul tot alles.** Daar kwamen vier van de
vijf spellen op het foutscherm — maar de oorzaak lag niet waar ik hem zocht:
mijn eigen proefopslag schreef kaarten zonder `id`, en dat is niet wat de app
schrijft. Met goede kaarten werkt alles, van nul tot acht geleerde woorden.
Het legde wel twee echte gaten bloot.

`poolFrom` las het woord-id uit de kaart zelf. Mist dat veld — een oudere of
beschadigde opslag — dan staat er een lijst vol `undefined` in de poel en werpt
`word(undefined)`. De sleutel van de verzameling ís het woord-id en kan dat
niet overkomen, dus die wordt nu gelezen.

En de bewaking in `Bonus.tsx` stond ná de `useMemo` die `build` aanroept.
Een `useMemo` draait tijdens het tekenen, dus `build` werd altijd eerst
aangeroepen, ook voor een opdracht waar nog te weinig voor geleerd was. Vandaag
valt dat niet om, maar de regel las alsof ze beschermde en dat deed ze niet.

**Een kaart waar niet meer mee te rekenen valt, begint nu opnieuw.** `review`
telt bij elk veld iets op; mist er één getal dan is alles erna NaN, en NaN komt
nooit meer terug. Die ene kaart blijft dan voor altijd stuk: hij komt nooit
meer terug om te herhalen. Dat is geen crash en daarom juist vervelend — het
woord verdwijnt stilletjes uit het herhaalschema van een kind. `heelOfNiets`
kijkt bij het ophalen of de zes getallen eindig zijn en laat `newCard` hem
anders opnieuw beginnen: de geschiedenis van één woord kwijt, al het andere
gered. Bij het ophalen en niet in `review` zelf, want dat is het rekenhart van
het schema.

Stand: **1496 tests groen in 69 bestanden**, `tsc -b --force --noEmit` schoon,
productiebouw schoon. Alle meetharnassen opnieuw gedraaid: contrast schoon in
beide standen, drie raakvlakken over met reden, veertien kapotte opslagen
overleefd, negentien rommelroutes opgevangen, vierendertig bladzijdeladingen
zonder fout, negen combinaties van breedte en lettergrootte binnen beeld, vier
liggende formaten binnen beeld, offline alle routes door, en de stoeitest
zonder enige uitzondering.

#### Play heeft inzending 4 afgewezen — 2 oktober

> **Crashes**: Your app crashes after opening.
> Version code 4: In-app experience

Eén echt punt. De tweede regel in Policy status ("Not adhering to Google Play
Developer Program policies") heeft geen eigen inhoud; dat is de koepelregel die
Google ernaast zet.

**Wat dit niet is.** Niet de knoppen onder de balk van Android 15 — dat was de
eerste gok en die klopte niet. Niet een afgewezen winkeltekst. Niet iets wat de
doorloop van 2 oktober al gerepareerd heeft: die raakt de opstartcode nergens,
dus **versiecode 5 heeft dit vrijwel zeker ook**.

**Wat er in de code is nagekeken, zonder resultaat:**

| | |
|---|---|
| `AndroidManifest.xml` | `android:exported` staat er, rechten zijn minimaal, niets bijzonders |
| Native bibliotheken | geen enkele — de 16 KB-paginaregel van Play raakt deze app niet |
| `minifyEnabled` | staat uit, dus ProGuard heeft niets weggesnoeid |
| Versies | Capacitor 8.5.2, AGP 8.13.0, Gradle 8.14.3, target en compile 36 — dat hoort bij elkaar |
| De opstartcode in JS | `platform()` kan niet werpen, `Grens` staat buiten `App`, de eerste start is uitgebreid nagemeten |

Eén echte vondst, maar geen crash: `res/xml/locales_config.xml` noemt nl, fr,
de, es en en — **Italiaans ontbreekt**, terwijl de app zes talen heeft. Daardoor
kan een Italiaans gezin de app niet op Italiaans zetten in de taalinstelling
van Android 13+. Dat staat los van de afwijzing en is met opzet nog niet
aangeraakt, zodat de volgende bundel met de vorige te vergelijken blijft.

**Waar het antwoord wél ligt: het Pre-launch report.** Play draait elke
geüploade bundel automatisch op echte toestellen. Crasht hij bij het openen,
dan staat de stacktrace daar, met video en toestelnaam. Play Console → *Test
and release* → *Testing* → **Pre-launch report**, en dan versiecode 4 kiezen.

**En reproduceren met een bundel, niet met een apk.** `npm run apk` maakt niet
wat Play installeert: Play bouwt gesplitste APK's uit de `.aab`. Upload
versiecode 5 naar **Internal testing** — die baan gaat niet langs de
beoordeling en raakt de afwijzing niet — en installeer hem via de uitnodiging
op de Galaxy Tab.

**Niet opnieuw indienen voordat dit begrepen is.** Een herhaalde afwijzing op
hetzelfde punt telt bij Google mee voor je accountstatus.

##### De oorzaak: `MainActivity.java` stond niet in de repository — 2 oktober

Nagespeeld op de Galaxy Tab A (SM-T510, Android 11) via de interne testbaan,
en de stacktrace laat niets te raden over:

```
java.lang.ClassNotFoundException: Didn't find class
"app.darijaforkids.learn.MainActivity" on path: DexPathList[[zip file ".../base.apk", ...]]
```

De hoofd-`.gitignore` van de map erboven gooit `android/` weg, met een
uitzondering voor `bladi/android/` — de naam die deze map vroeger had. Bij de
hernoeming naar `darija-kids` is die uitzondering niet meegegaan. Een deel van
de bestanden stond er toch in, ooit met `git add -f` erin gezet, maar de enige
Java-klasse van de app niet.

En die wordt door niets teruggemaakt. `npx cap sync` schrijft
`capacitor.config.json`, `capacitor.plugins.json` en `res/xml/config.xml`
opnieuw — dat waren de drie andere ongevolgde bestanden — maar
`MainActivity.java` komt alleen uit `npx cap add android`, en dat doe je één
keer.

**Waarom niemand het zag.** Gradle heeft niets te compileren, dus de bouw
slaagt zonder één waarschuwing. De bundel is te ondertekenen, te uploaden, en
Play neemt hem aan. Pas bij het starten zoekt Android de klasse waar het
manifest naar wijst, vindt hem niet, en sluit de app af. Het startscherm uit
het thema komt nog wel in beeld — vandaar "de logo is eventjes zichtbaar en
verdwijnt weer".

Dat verklaart ook waarom het bij versie 2 al een keer gebeurde, met exact
dezelfde zin van Google, en waarom het toen met een nieuwe bundel vanzelf weg
leek: die werd gebouwd op een machine waar het bestand lokaal nog stond.

**Wat er gerepareerd is.** De uitzondering staat nu op `darija-kids/android/`
en `darija-kids/ios/`, en `MainActivity.java` zit in de repository.
`androidbron.test.ts` bewaakt het: hij kijkt niet of het bestand bestáát — dat
deed het, op de machine waar het ooit is aangemaakt — maar of `git ls-files`
hem meeneemt, of geen negeerregel hem raakt, en of `namespace` plus
`android:name` precies uitkomen op de klasse in het bestand. Nagemeten door het
bestand uit de index te halen: dan valt de test om.

**Wat er nu moet gebeuren.** Versiecode 5 is op, want die bundel staat al op de
gesloten en de interne baan. De reparatie gaat dus in **versiecode 6**, naam
1.3.

**Bevestigd op het toestel — 2 oktober.** Versiecode 6 is lokaal als `.apk`
gebouwd en op de Galaxy Tab A (SM-T510, Android 11) gezet. Hij opent. Daarmee
is de diagnose niet langer een vermoeden: dezelfde code, hetzelfde toestel,
alleen `MainActivity.java` erbij, en de crash is weg.

Dat ging niet in één keer. `adb install` gaf eerst
`INSTALL_FAILED_UPDATE_INCOMPATIBLE` — de app die er stond kwam van Play en is
door Google ondertekend, de lokale `.apk` met onze eigen sleutel, en Android
weigert dan de vervanging. Er is dus een `adb uninstall
app.darijaforkids.learn` nodig vóór de installatie, en wat je daarna opent is
echt de nieuwe bundel. Zonder die stap test je de oude app en lijkt de
reparatie niet te werken.

##### Het tweede gat van hetzelfde soort — 2 oktober

Bij het opruimen van de eerste bleek er een tweede, met precies dezelfde vorm:
iets ontbreekt, niets klaagt, de bundel slaagt.

`npx cap sync android` vond op Windows **één** plugin waar dezelfde opdracht op
de Mac er **drie** vond. `@capacitor/haptics` en
`@capacitor/local-notifications` staan wel in `package.json`, maar stonden daar
niet in `node_modules` — `npm install` was na een `git pull` niet gedraaid.
`cap sync` slaat zo'n pakket stil over en schrijft hem niet in
`android/app/src/main/assets/capacitor.plugins.json`. Gradle leest daarna
alleen dat bestand.

Het gevolg is geen crash maar iets wat je nog moeilijker vindt: de app start,
doet alles behalve trillen, en zet nooit een herinnering klaar. Dat merk je
niet bij het bouwen, meestal niet bij het testen, en wel aan een recensie.

**Twee controles, op twee momenten.** `scripts/lib/plugins.mjs` draagt ze
allebei.

*Vóór het bouwen.* `npm run aab` vergelijkt wat er in `package.json` staat met
wat er is ingeschreven, en breekt af als er iets mist — vóór Gradle begint, dus
je wacht niet eerst een paar minuten voor niets. Het onderscheid tussen een
plugin en een gewoon pakket komt niet uit de naam (`@capacitor/core` heet ook
zo en is er geen) maar uit het veld `capacitor` in de `package.json` van het
pakket zelf: hetzelfde veld waar `cap sync` op afgaat.

*Ná het bouwen.* `npm run watzitin` kijkt nu ook in de `classes.dex` van de
bundel. Een java-klasse staat daar letterlijk als
`Lapp/darijaforkids/learn/MainActivity;`, dus er hoeft niets voor ontleed te
worden. Het script zet elke verwachte klasse ernaast — de app zelf uit
`namespace` plus `android:name`, en elke ingeschreven plugin — en weigert de
bundel als er één ontbreekt.

**Dit is de controle die de afwijzing had tegengehouden.** `watzitin` bestond
al en woog alleen het javascript. Dat was niet genoeg: het javascript in
versiecode 4 en 5 was in orde, de java was er niet. Nagemeten op twee
nagemaakte bundels, één met alle vier de klassen en één met alleen
`AppPlugin`: de eerste komt erdoor, de tweede valt af met de juiste namen
erbij.

##### En de versienummers staan nu ergens — 2 oktober

`android/app/build.gradle` wordt bij elke bouw overschreven en gaat niet
terug de repository in. Daar staat dus nog `versionCode 1`, terwijl Play er al
vijf heeft gezien. Wie uit een verse kloon bouwt leest die 1 en krijgt na het
bouwen, het ondertekenen en het wachten te horen dat het nummer al gebruikt is.

Dat is hier misgegaan: op 1 oktober is `--naam 1.1` geadviseerd terwijl 1.2 al
live stond.

`docs/versies.json` gaat wel mee. `npm run aab` schrijft er na elke geslaagde
bundel in bij, en zegt erbij dat het bestand gecommit moet worden. Beide
scripts stellen voortaan het hoogste van de twee plus één voor — en met een
echt nummer erin, niet met punthaken.

| | |
|---|---|
| versiecode 4 · 1.2 | Play productie, live |
| versiecode 5 · 1.3 | gesloten en interne test |
| versiecode 6 · 1.3 | lokaal gebouwd, opent op de Tab, niet geüpload — twee plugins ontbraken |
| versiecode 7 · 1.3 | gebouwd uit `c5eb94c`, 22,8 MB, vier klassen nagekeken |

##### Versiecode 7 is de bundel die eruit moet — 2 oktober

Gebouwd uit `c5eb94c`, nadat `npm install` de twee ontbrekende plugins had
binnengehaald. `npm run watzitin` zet er vier vinkjes neer:

```
  ✓ de app zelf                    app.darijaforkids.learn.MainActivity
  ✓ @capacitor/app                 com.capacitorjs.plugins.app.AppPlugin
  ✓ @capacitor/haptics             com.capacitorjs.plugins.haptics.HapticsPlugin
  ✓ @capacitor/local-notifications com.capacitorjs.plugins.localnotifications.LocalNotificationsPlugin
```

De dex is 8311 kB. Dat getal is het hele verhaal: in de bundels die Play
afwees zat die klasse er niet in, en niets in de bouw zei daar iets over.

**Geüpload en bevestigd — 2 oktober.** `npm run track` heeft hem op de gesloten
test gezet (edit 02257643510154281970, versiecode 7), nadrukkelijk zonder hem
ter beoordeling te sturen: de bundel stáát er, en daar gaat het om, want
daarmee begint Google vanzelf aan het rapport vóór lancering.

Dezelfde bundel is als `.apk` op de Galaxy Tab gezet en opent. Twee
bevestigingen dus, los van elkaar: de klassen zitten er aantoonbaar in, en het
toestel start hem.

##### Waarom er nooit een rapport vóór lancering kwam — 2 oktober

Het rapport bleef leeg: *"Upload artifacts to generate pre-launch reports."*
Net als bij versiecode 5. In de console staat waarom, bij de release zelf:

> **1.3** — *Not yet sent for review.* 1 version code → 7

`npm run track` legde de wijziging vast met `changesNotSentForReview=true`, en
daar stond een redenering onder die geloofwaardig was en niet klopte: het
rapport zou van de geüploade bundel komen en geen beoordeling nodig hebben, dus
niet insturen was juist de bedoeling — eerst lezen, dan insturen.

Een release die niet is ingestuurd staat stil. Google doet er niets mee, de
testers krijgen hem niet, en er valt niets te rapporteren. Twee bundels lang is
er gewacht op een rapport dat niet kon komen.

**Wat er gerepareerd is.** `npm run track -- --insturen` stuurt hem meteen in.
De vlag blijft met opzet uit als standaard — insturen is een handeling naar
buiten en die hoort gevraagd te worden — maar wie hem weglaat leest nu dat de
release stilstaat, met de opdracht erbij, in plaats van de belofte van een
rapport. `track.test.ts` bewaakt dat: de stilstaande tak mag het woord "rapport"
niet beloven.

Insturen op een testbaan is licht. Het raakt de winkelvermelding niet en
productie blijft staan waar hij staat.

En nog een oude val uit de weg: `naartrack.mjs` stelde `--versie 3 --naam 1.2`
voor, een nummer dat Play allang gezien heeft. Net als `watzitin.mjs` leest hij
nu `docs/versies.json`.

##### De weg vooruit bij Play, concreet — 2 oktober

De Publishing overview liet zien waarom er niets bewoog, en het was erger dan
een stilstaande release. **Managed publishing** staat aan, en er stonden
**negentien** wijzigingen te wachten — waaronder:

> **Production** → `4 (1.2)` → *Start full rollout*

Dat is de afgewezen bundel. Insturen zou hem ongewijzigd opnieuw ter
beoordeling sturen én uitrollen naar productie, en onder managed publishing
sleept één afwijzing de andere achttien mee onderuit.

Splitsen kan niet: *Save for later* is uitgeschakeld, omdat de
winkelvermeldingen en App content de hele app raken.

**Wat de releasepagina van `4 (1.2)` toevoegde.** Geen *Edit*, alleen *Discard
release* — en: *Percentage of install base on this release: **0.00%***. Samen
met zes winkelvermeldingen die nog als "Add language" in de wachtrij staan,
betekent dat: **de app is op Google Play nooit uitgekomen.** Er staat niets
live. Weggooien kost dus niemand iets.

**De volgorde is daarmee:**

1. `4 (1.2)` weggooien met *Discard release*.
2. Production → *Create new release* → *Add from library* → **versiecode 7**,
   naam 1.3, met de notities uit `store/wat-is-nieuw-1.3.md`.
3. Publishing overview nakijken: onder Production hoort `7 (1.3)` te staan.
4. *Submit changes for review* — alles in één keer: productie, de gesloten
   test, zes vermeldingen, leeftijdsclassificatie, Data safety, privacybeleid.

Goedkeuring betekent dan meteen live.

**Gedaan op 2 oktober, 17:1x.** Alle vier de stappen. De afgewezen release is
weggegooid, versiecode 7 staat als productierelease klaar met de notities uit
`store/wat-is-nieuw-1.3.md`, en de negentien wijzigingen zijn ingestuurd. De
balk *"Some recent changes were rejected"* is weg; er staat nu *Changes in
review*.

Eén waarschuwing bij het aanmaken, en die is onschuldig: *"There is no
deobfuscation file associated with this App Bundle."* In
`android/app/build.gradle` staat `minifyEnabled false`, dus er wórdt niets
verhuld en er valt niets te ontsleutelen. Google zegt alleen dat het aan kán.
Dat is hier ook de verstandige keuze: R8 herschrijft klassenamen, en deze dag
is verloren gegaan aan een klasse die niet gevonden werd.

##### De notities gaan voortaan vanzelf mee — 2 oktober

`store/wat-is-nieuw-1.1.md` en `-1.2.md` stonden er al, netjes per taal. Ze
werden nergens gelezen: zes talen met de hand overtikken in de console is zes
kansen om er een te vergeten, en niemand die het nakijkt. Erger nog, Play kapt
een te lange tekst niet af maar weigert hem — ná de upload.

`npm run track` leest nu `store/wat-is-nieuw-<versienaam>.md`, pakt het bestand
dat bij de bundel hoort, en stuurt de notities mee. Is er een taal langer dan
500 tekens, dan breekt hij af vóór de upload en zegt welke. `nieuws.test.ts`
bewaakt dat alle drie de bestanden dezelfde zes talen hebben en binnen de grens
blijven.

**Wat er nog moet.** `npm run track -- --insturen` draaien, en dan wachten op
het rapport. Dat lezen is het enige punt in deze hele weg waar klikken
onvermijdelijk is; er is geen API voor de inhoud ervan. In Play Console: *Test
and release* → *Testing* → **Pre-launch report**. Eén vraag: opent de app daar.

`npm run crashes -- --versie 7` kan ertussendoor, maar zegt voorlopig niets:
die cijfers komen van toestellen van gebruikers, en die zijn er nog niet. Het
script zegt dat zelf ook als het niets vindt.

##### Versiecode 5 staat op de gesloten test — 2 oktober

Precies wat er bij versie 2 ook al had gemoeten. `npm run track` zet de bundel
op de alpha-baan: geen beoordeling, geen risico voor de winkelvermelding, en
Google begint er vanzelf een rapport vóór lancering van te maken — hij
installeert de app op een rij echte toestellen en klikt erdoorheen.

Dat liep eerst op een 403 bij het vastleggen. Het serviceaccount
`play-publisher@…` mocht klaarzetten maar niet uitbrengen. In Play Console bij
*Gebruikers en rechten* → *App-rechten* → **Releases** staan nu twee rechten
aan: *Release apps to testing tracks* en *Manage testing tracks and edit tester
lists*. *Release to production* blijft met opzet uit — publiceren naar
productie hoort een bewuste handeling in de console te zijn.

##### Wat er wél gerepareerd is, 2 oktober

Twee echte defecten, allebei in het Android-manifest, allebei gevonden bij het
uitpluizen van deze afwijzing. Geen van tweeën verklaart de crash — dat zeg ik
er met opzet bij — maar allebei zijn ze een reden waarop Play afwijst.

**`SCHEDULE_EXACT_ALARM` zat in de app zonder dat wij erom vroegen.**
`@capacitor/local-notifications` zet dat recht in zijn eigen manifest, en bij
het samenvoegen komt het in de onze terecht. Google beperkt het tot wekkers,
timers en agenda-afspraken; wie het aanvraagt zonder zo'n reden moet het in
Play Console verantwoorden of wordt afgewezen. Een app die één keer per dag
een herinnering stuurt komt er niet voor in aanmerking. Dat is precies het
soort punt dat onder de koepelregel *"Not adhering to Google Play Developer
Program policies"* valt.

Het staat er nu met `tools:node="remove"` uit. Dat kan zonder iets te breken:
de plugin vraagt op Android 12 en later eerst `canScheduleExactAlarms()` en
valt bij nee terug op `setAndAllowWhileIdle`. De herinnering komt dan rond de
gekozen tijd in plaats van op de seconde, en dat is wat er bedoeld werd.
Nagelezen in `LocalNotificationManager.kt` 357-378, en vastgelegd in
`manifest.test.ts` — inclusief een test die omvalt zodra de plugin het recht
niet meer aanvraagt, zodat de verwijdering er dan weer uit kan.

**Italiaans ontbrak in `locales_config.xml`.** Vijf talen stonden er, de app
heeft er zes. Daardoor kon een Italiaans gezin de app niet op Italiaans zetten
in de taalinstelling van Android 13+.

**Wat hier niet te verifiëren is.** Deze omgeving heeft geen Android-SDK
(`ANDROID_HOME` is leeg), dus het samengevoegde manifest is hier niet te
bouwen. Na de volgende `npm run aab` staat het resultaat op de Windows-machine
in `android/app/build/intermediates/merged_manifests/release/AndroidManifest.xml`;
daar hoort `SCHEDULE_EXACT_ALARM` niet meer in te staan.

Dit raakt Apple niet: daar is build 7 goedgekeurd, dus de app opende bij die
beoordelaar gewoon. Dat maakt het waarschijnlijk iets aan de Android-kant of
aan één toestel, en niet een JS-fout die overal zou optreden.

#### Build 9 staat bij Apple — 2 oktober 08:34

In Xcode Organizer staat `1.1 (9)` op *Uploaded to Apple*, gearchiveerd uit
`842351d`. Daar zitten allebei de doorlopen van 1 en 2 oktober in. Build 8 is
daarmee definitief van tafel.

Hij is **niet ingediend**, en dat moet ook niet voordat 1.0 (build 7) is
vrijgegeven: een nieuwe inzending nu zet die goedkeuring opnieuw op de rol.

Van `842351d` naar de stand van dat moment scheelt één commit, en daar zit
geen app-code in — alleen het bouwscript dat zijn eigen commit meldt, een test
daarbij en dit document. Build 9 hoeft dus niet opnieuw.

**En bij Play ligt de bundel klaar.** Daar zijn op 2 oktober eerst drie
bundels gebouwd van code van 1 oktober 08:16 — die machine liep 94 commits
achter en dat is bij het bouwen nergens aan te zien. Na `f39adb0..842351d` en
een laatste ronde staat er nu:

```
  app-release.aab
  22.8 MB
  uit 462d03d  02-10 08:46  De commit staat nu ook onderaan, naast de bundel die eruit kwam
  versionCode 5 · versionName 1.3
```

Daarmee is allebei de kant klaar om in te dienen zodra dat mag. Dat laatste
blok drukt `maak-aab.mjs` voortaan zelf af, juist omdat die regel bovenaan
achter Gradle wegscrolt.

#### Build 8 is achterhaald — gebruik build 9 en versiecode 5

Build 8 is op 1 oktober om 18:43 geüpload en staat in Xcode Organizer op
*Uploaded to Apple*. Hij is nooit ingediend, en dat moet ook niet meer: hij is
gebouwd vóór de doorlopen van 1 en 2 oktober en mist alles wat daarin is
gerepareerd.

**Niets van wat na 1 oktober 18:43 in de code is gekomen zit in een bundel bij
een winkel.** Niet in build 7 (die lanceert), niet in build 8, en niet in
versiecode 4. Het zit alleen in de tak en in `main`.

Voor de volgende ronde dus:

```bash
npm run ios -- --build 9 --versie 1.1
```

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run aab -- --versie 5 --naam 1.3 } else { "darija-kids niet gevonden onder $HOME" }
```

Build 9 en niet 8, want Apple weigert een buildnummer dat al geüpload is — ook
als die build nooit is ingediend. Versiecode 5 om dezelfde reden bij Play: 4
ligt er al.

**En bij Play `--naam 1.3`, niet 1.1.** De twee winkels tellen apart: bij Apple
is dit 1.1, want 1.0 is daar net goedgekeurd; bij Play is het 1.3, want 1.2
staat er al op Productie. Dezelfde 1.3 staat in de kop van
`store/wat-is-nieuw-1.1.md`. Play weigert een lagere naam niet — alleen de
versiecode moet omhoog — dus dit gaat nergens piepen. Het staat dan gewoon
verkeerd in de winkel, bij iemand die net 1.2 had.

Hier is op 2 oktober een bundel mee gebouwd met `--naam 1.1`. Die is dus goed
op versiecode maar verkeerd op naam, en moet opnieuw. Opnieuw bouwen kost
negenentwintig seconden; het versienummer in de winkel terugdraaien kost een
release.

**Trek eerst binnen, en zet `build.gradle` daarbij terug.** Op 2 oktober zijn er
drie bundels gebouwd van code van de dag ervoor: Windows stond 94 commits
achter en de Mac 65. Een bundel met het goede versienummer en de oude code ziet
er bij het bouwen precies hetzelfde uit — zelfde aantal MB, zelfde "BUILD
SUCCESSFUL" — dus dat merk je nergens aan.

En een `git pull` valt daar om, want `maak-aab.mjs` schrijft `versionCode` en
`versionName` in `android/app/build.gradle`, en dat bestand wordt gevolgd. Git
weigert dan binnen te halen omdat je wijzigingen zouden verdwijnen. Zet dat ene
bestand dus terug voordat je trekt; het bouwscript schrijft het er meteen weer
in uit `--versie` en `--naam`.

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { git -C $p checkout -- android/app/build.gradle; git -C $p pull origin main } else { "darija-kids niet gevonden onder $HOME" }
```

Op de Mac speelt dat terugzetten niet: `ios/` staat niet in de repository, dus
`ios-plist.mjs` raakt geen gevolgd bestand.

**En je hoeft het niet meer te onthouden.** `npm run aab` en `npm run ios`
beginnen nu allebei met de commit waaruit ze bouwen, en kijken na bij `origin`:

```
Gebouwd uit: 842351d  02-10 05:58  STAND: trek eerst binnen, en zet build.gradle daarbij terug
Bij met origin/main.
```

Sta je achter, dan staat er in plaats daarvan hoeveel commits, wat dat betekent
en wat je eraan doet. Het breekt het bouwen niet af — soms bouw je met
voordacht een oudere stand — maar dan heb je het zelf gekozen.

Dat nakijken gaat met een echte `git fetch`, en dat is het hele punt: de
lokale `origin/main` is net zo oud als de laatste keer dat er getrokken is.
Op de machine waar dit misging stond die op dezelfde commit als `HEAD`, dus
een vergelijking zonder ophalen had gezegd dat alles bij was.

De "wat is er nieuw"-tekst in `store/wat-is-nieuw-1.1.md` is op 2 oktober
bijgeschreven en dekt nu allebei de rondes: de reparaties van vóór 1 oktober
én wat een gebruiker merkt van de doorloop daarna. Zes talen, alle zes onder de
500 tekens van Play (de langste is 500, Spaans).

#### De zesde doorloop — wat er in de weg zat, niet wat er lelijk uitzag — 2 oktober

De opdracht was deze keer nadrukkelijk niet "maak het mooier" maar "maak het
beter te gebruiken". Alles hieronder is gemeten voordat er iets veranderde, en
opnieuw gemeten daarna.

**Het leerpad was tien schermen lang geworden.** Nagemeten met een profiel van
veertig afgeronde lessen — twee derde van de cursus, de stand waarin de meeste
gebruikers het grootste deel van hun tijd doorbrengen: 10 560px hoog, de
volgende les op y=8285, dus 7 885px scrollen om te zien waar je bent. Elke
sessie opnieuw. Afgeronde units klappen nu dicht (kop, balk, percentage en het
aantal lessen blijven staan; één tik opent weer), units die bezig of nog dicht
zijn blijven open. Na afloop: 5 096px, volgende les op y=2821, 2 421px
scrollen. Daarbovenop noemt de kaart "Ga verder" nu de les waar hij heen gaat,
met de unit erachter — dat beantwoordt "waar ben ik" zonder te scrollen.

**Het woordenboek liep achter je vingers aan.** Met de processor zes keer
vertraagd — ongeveer een goedkope Android: 29 341px pagina, 3 161 knopen, het
eerste woord na 2 572ms, en elke aanslag in het zoekveld 200 tot 564ms, want
bij elke letter mochten 304 kaarten weer weg. Nu bouwt de lijst zich op in
stukken van veertig: 4 490px, 522 knopen, eerste woord na 1 388ms, eerste
aanslag 279ms. Alle 304 woorden blijven bereikbaar door te scrollen. Het
zoekveld plakt bovendien onder de kopbalk, want wie doorscrolde was twintig
schermen van het veld vandaan. Daarvoor meet `TopBar` zichzelf: 77px op een
gewone telefoon, 163px op een kleine met de grootste letterinstelling.

**Herhalen zei "kom later terug".** Een lege wachtrij is precies het moment
waarop iemand die wil oefenen die tab opent. Nu valt hij terug op de twaalf
woorden die het minst vastzitten. En de dubbele knop onderaan is weg: twee
knoppen naar dezelfde plek op één scherm is geen keuze maar twijfel.

**Met het geluid uit kreeg je onbeantwoordbare vragen.** `say()` doet niets als
de schakelaar uitstaat, en dan staat er "wat hoor je?" met een zwijgende knop
en vier antwoorden: alleen gokken, en gokken kost een hartje en zet het woord
verkeerd in de planning. Vier oefensoorten zaten zo in elkaar. Ze wisselen nu
om naar de leesvariant met dezelfde antwoorden; het dictee als los spel valt
weg, zoals de spreekronde dat al deed. Nagemeten over 64 schermen: met geluid
aan vier luisterschermen, met geluid uit nul.

**Een les kon eindeloos doorgaan.** Elke fout hing een kopie van die vraag
achteraan de rij — ook de fout op de kopie. Met hartjes loopt dat dood, maar
`hearts` is juist de schakelaar die een ouder voor een jonger kind uitzet, en
dan is de enige uitgang het kruisje dat de les weggooit. Eén herkansing per
vraag: een ronde van twaalf wordt er hoogstens vierentwintig.

**Het scorescherm bracht je naar het pad in plaats van naar de volgende les.**
Dat is het vaakst gelopen stukje van de app. De bovenste knop begint nu die
les en zegt welke; "verder op pad" staat eronder.

**Drie dingen in de opslag die stilletjes schade doen.** Een kaart voor een
woord-id dat wij hernoemen of weghalen laat `word(id)` werpen, en dat gebeurt
in de lijst op /herhalen — één zo'n kaart haalde de hele bladzijde onderuit.
Hetzelfde geldt voor een zin-id, maar dan pas ná de tik op "Start herhaling".
Allebei vallen ze er nu bij het inlezen uit. En `bestStreak` kan lager staan
dan `streak` als dat ene veld kwijtraakt; dan staat er "41 / 0" op /profiel en
is iemand met eenenveertig dagen ook zijn drie vlambeloningen kwijt.

**Elke bladzijde begint nu met één `h1`.** Nagelopen over vijftien bladzijden:
op elf stond er geen. VoiceOver en TalkBack beginnen allebei bij die kop. En
de achttien onderwerpknoppen in het woordenboek stonden op zesendertig pixels;
die halen nu de vierenveertig van Apple en Google.

**Arabische lestitels werden afgesneden.** Zeven lessen van de alfabet-unit
heten naar hun letters ("ا ب ت ث"). Die stonden in het lettertype van de
koppen, dat geen Arabische vormen heeft, met een regelafstand die niet klopte.

**Eén ding gemeten en niet gedaan.** Alle zes de talen zitten in één brok van
229 kB (86 kB ingepakt), terwijl iemand er één gebruikt. Ze los inladen scheelt
ongeveer 72 kB ingepakt. Nagemeten wat dat in tijd doet: met de processor zes
keer vertraagd start de app met één taal in 1 435ms en met zes in 1 532ms,
mediaan over zes metingen — ongeveer 100ms, en op een gewoon toestel een
zesde daarvan. In de app staan die bestanden bovendien op het toestel zelf,
dus de 72 kB kost daar niets. Daar staat tegenover dat `useT()` overal
synchroon is: los inladen vraagt een wachtscherm vóór de eerste tekening, en
offline moeten alle zes gewoon in de servicewerker blijven zitten. Voor 100ms
op de traagste telefoon is dat de verkeerde ruil. Opgeschreven zodat de
volgende die ernaar kijkt niet opnieuw hoeft te meten.

**Vijf kaarten knepen hun tekst plat naast de knop.** `flex-1` in een rij met
`flex-wrap` is `flex: 1 1 0%`: de tekstkolom vraagt nul breedte, dus alles
"past" naast elkaar en de rij breekt nooit af. Nagemeten op 390px: 91 pixels
voor de bonuskaart, 158 voor de slotkaarten, en 64 voor de afsluiter van
/profiel — veertien woorden over elf regels. Geen van alle liep buiten beeld,
dus het krapte-harnas zag er niets van. Met een basis: 275 tot 287 pixels.

**En een val in `index.css` die daaronder lag.** `.ar` en `.btn3d` staan buiten
elke laag, en Tailwind zet zijn klassen in `@layer utilities` — een regel
zonder laag wint altijd van een regel in een laag. Daardoor deed de `hidden
sm:block` op de Arabische unitnaam niets (die naam at op een Duits scherm van
320px 70 van de 248 pixels op), deden drie `leading-*` niets, en vloeiden de
randkleuren van vijf antwoordknoppen niet over hoewel ze `transition` dragen.
De displayklasse staat nu op een omhulsel, de dode klassen zijn weg, en
`.btn3d` noemt de kleuren. `.ar` is met opzet niet alsnog in een laag gezet:
dan zou `leading-tight` ineens gaan werken, en dat snijdt Arabisch af.

**De kopbalk loog tegen wie terugkwam.** `streak` wordt alleen in `addXp`
bijgewerkt, dus na veertig dagen weg stond er nog steeds 🔥 12 — tot je het
eerste antwoord gaf en hij zonder een woord naar 1 sprong. `reeksNu` toont hem
zoals hij vandaag is: vandaag of gisteren geoefend telt, eergisteren met een
vriesdag ook, en anders staat er 0. Nagemeten met vijf profielen, voor en na.

Stand na deze doorloop: **1612 tests groen in 80 bestanden**, `tsc -b --force
--noEmit` schoon, productiebouw schoon. Alle meetharnassen opnieuw gedraaid na
afloop: contrast schoon in beide standen, negen combinaties van breedte en
lettergrootte binnen beeld, veertien kapotte opslagen overleefd, de
rommelroutes opgevangen, offline alle routes door, de stoeitest zonder
uitzondering, en de tekstsweep over zes talen en drie schermmaten schoon.

### Nog na te kijken bij Google Play — kijken, niet wijzigen

Drie dingen die pas opvallen als het te laat is. **Zolang inzending 4 in
beoordeling ligt zijn het alle drie leesopdrachten.** Dat is niet
voorzichtigheid om de voorzichtigheid: een wijziging onder *App content* is
zelf een wijziging die beoordeeld moet worden, en die kan de lopende
inzending verlengen of opnieuw laten beginnen. Staat er iets echt verkeerd,
dan is dat die dagen waard. Staat het goed, dan kost eraan zitten je precies
die dagen voor niets.

**Ze staan waarschijnlijk al ingevuld.** Play laat een release niet naar
Productie zolang een verplicht onderdeel van *App content* onbeantwoord is, en
inzending 4 staat op Productie. De vraag is dus niet óf er een antwoord staat
maar of het het goede is.

1. **App access.** Play Console → App content → App access. De app heeft geen
   inlog, en dan is het antwoord *All functionality is available without
   special access*. Zou het leeg staan, dan wijst een reviewer af omdat hij
   denkt dat hij ergens niet bij kan.
2. **Managed publishing.** Publishing overview → Manage. **Staat aan**,
   nagekeken op 30 september — dat is ook de verklaring voor de 404 op de
   winkelpagina.
3. **Target audience and content.** Play Console → App content → Target
   audience and content. Dit is Google's versie van de vraag waarop Apple
   afwees: voor welke leeftijden is de app. Staan er kinderleeftijden, dan
   geldt het Families-beleid — geen advertenties van derden, geen trackers.
   De app voldoet daaraan; het moet alleen kloppen met wat er staat.

#### Waar je het vindt

Begin hier, en log in met het account waar de app onder staat:

```
https://play.google.com/console
```

Klik Darijaforkids aan. Dan **het zoekveld bovenin de console** — niet het
linkermenu. Typ er het woord in en hij springt naar de bladzijde:

| Typ dit | Waar je uitkomt |
|---|---|
| `App access` | het veld met *All functionality is available without special access* |
| `Target audience` | de leeftijden, en of het Families-beleid geldt |
| `Publishing overview` | daar staat *Managed publishing* onder **Manage** |

Het zoekveld boven het menu, omdat Google dat linkermenu de afgelopen jaren
een paar keer heeft omgegooid. Werkt het zoeken niet, dan staan de eerste twee
in het linkermenu onder **Policy and programs → App content** — maar kijk dan
eerst of de kop bij jou anders heet voordat je gaat zoeken.

#### Waarom hier geen commando bij staat

Nagemeten op 1 oktober, in het discovery-document van de Android Publisher
API (`androidpublisher.googleapis.com/$discovery/rest?version=v3`):
**honderdvijfenveertig methodes, en geen enkele raakt App access, Target
audience, de leeftijdsclassificatie of managed publishing.** Gezocht op
`access`, `audience`, `rating`, `content` en `declar`; het enige onderdeel van
*App content* dat de API kent is Data safety, en dat alleen als POST — er is
niet eens een GET om terug te lezen wat er staat.

`play-vermelding.mjs` kan dus de hele winkelvermelding in zes talen
versturen, en deze drie velden niet. Dat is geen gat in het script maar een
gat in de API. Het staat hier opgeschreven zodat niemand het nog eens
uitzoekt.

### De proefperiode: in de app beloofd, in de winkels nog niet aangetoond

> **Achterhaald op 23 november.** De proefperiode gaat uit het aanbod; zie
> *23 november: de proefperiode eruit* bovenaan dit bestand. Wat hieronder
> staat beschrijft hoe het tot die dag was en waar de twee aanbiedingen in de
> consoles te vinden zijn — dat tweede is nog waar.


De app zegt in zes talen dat de eerste **drie dagen gratis** zijn, en dat
opzeggen binnen die drie dagen niets kost. Dat getal staat op één plek in de
code — `TRIAL_DAYS` in `src/engine/billing.ts` — maar de **echte**
proefperiode zit niet in de code. Die zit in het winkelproduct:

| | Waar het aan moet staan |
|---|---|
| App Store Connect | het abonnement → **Introductory Offer** → *Free Trial*, 3 dagen |
| Play Console | het abonnement → basisplan → **Aanbieding** → *Gratis proefperiode*, 3 dagen |

**Nergens in dit bestand staat dat die twee aanbiedingen daadwerkelijk zijn
aangemaakt.** `docs/PAYMENTS.md` en `docs/PLAY.md` beschrijven hoe het moet;
of het gebeurd is, is niet vastgelegd. Dat is de ene openstaande vraag die
geld kost zodra de app live is.

Wat er misgaat als het er niet staat: de koper leest "drie dagen gratis",
drukt op kopen, en de winkel schrijft meteen € 59,99 af. Dat levert
terugbetalingen op, eenster-beoordelingen in de eerste week, en bij Apple een
afwijzing op **3.1.2** — dezelfde richtlijn waarop 1.0 al eens is afgewezen,
toen om de omrekening naar een maand.

Omgekeerd kan het ook: staat de proefperiode er wél en zou je hem niet willen,
dan zet je `TRIAL_DAYS` op 0 en passen de teksten zich aan. Maar de twee
moeten hetzelfde zeggen.

**Op 1 oktober vastgesteld bij `app.darijaforkids.yearly`: de proefperiode
staat er, voor alle 175 landen.** In de tabel onder *Subscription Prices*
staat een kolom **INTRODUCTORY OFFERS (175)** met op elke regel *Free for the
first 3 days*. De app en de winkel zeggen dus hetzelfde, en wat hier eerder
stond — dat het blok ontbrak — was een leesfout van twee schermafdrukken met
een gat ertussen.

Waar je het vindt: bij het abonnement → **View all Subscription Pricing** →
tabblad **Introductory Offers**. Hier stond eerder dat die kop niet bestond en
dat het een kolom in de prijzentabel was. Dat was op 1 oktober de enige plek
waar het te zien was; op 2 oktober is het een eigen tabblad, naast *Win-Back
Offers*, *Offer Codes* en *Promotional Offers*. Aanmaken gaat met de blauwe ⊕
daar.

**Op 2 oktober nagekeken bij `app.darijaforkids.monthly`: staat er ook.** Sep
19, 2026 tot *No End Date*, 175 landen, *Free for the first 3 days* — dezelfde
regel als bij Jaar. Beide abonnementen beloven dus wat de app belooft, en
`TRIAL_DAYS` in de code zegt hetzelfde.

**En op 2 oktober gezien op het aankoopvenster zelf**, wat het enige echte
bewijs is. Op een iPhone, in de app uit de App Store, op *Per maand*:

| Op Apple's venster | |
|---|---|
| Gratis proefperiode van 3 dagen — vanaf vandaag | de aanbieding bestaat |
| € 6,99 per maand — vanaf 05-10-2026 | 2 oktober plus drie dagen |
| Gezinsabonnement | Family Sharing staat aan, zoals het koopscherm belooft |
| Nederlands, 4+ | de juiste vertaling en leeftijd |

Daarmee is het niet langer een aanname dat de app en de winkel hetzelfde
zeggen. Het staat er, in Apple's eigen venster, dat Apple uit het product
maakt.

**Nog niet nagekeken:** de gratis proefperiode bij de twee abonnementen in Play
Console. Drie van de vier zijn aangetoond.

**Het scherm van de app is geen bewijs.** `Unlock.tsx` en `Welcome.tsx` tonen
`TRIAL_DAYS`, en dat is een vast getal in de code; de app leest de prijsfasen
van het aanbod niet uit. Er staat dus "3 dagen gratis" op het koopscherm of de
winkel die proef nu kent of niet. Wat je wél kunt geloven is het
**aankoopvenster van Apple zelf**, dat over het scherm van de app heen komt:
dat venster maakt Apple uit het product. Staat er *3 dagen gratis, daarna
€ 59,99* in, dan bestaat de aanbieding. Staat er alleen € 59,99, dan niet.

Dat is meteen de test die `docs/PAYMENTS.md` al voorschreef — afsluiten met
proefperiode, opzeggen tijdens de proefperiode — en hij kan via TestFlight op
een echte iPhone, ook nu de versie in beoordeling ligt.

**De volgorde voor de lanceerdag blijft staan**, want hij geldt voor de drie
die nog niet zijn nagekeken: eerst aantonen dat de proef bestaat, dan pas
vrijgeven. Hij staat nu als stap 0 in `docs/GO-LIVE.md`.

#### En wat het trechtermodel nu is

> **Achterhaald op 23 november, en op één punt aantoonbaar onjuist.** Het
> trechtermodel hieronder is dat van toen: vier gratis lessen, daarna een proef
> van drie dagen. Allebei zijn vervallen — zie de aantekening boven `magLeren`
> in `src/engine/store.ts` en de twee koppen van 23 november bovenaan dit
> bestand.
>
> De zin aan het eind van deze paragraaf — *"wie een harde betaalmuur bij de
> download wil, moet van een gratis app met aankopen naar een betaalde app"* —
> is niet alleen achterhaald maar onjuist, en dat is het nalezen waard, want
> hij heeft dit besluit maanden tegengehouden. Het klopt niet: de app is nog
> steeds gratis te downloaden met aankopen erin, en de muur staat op het eerste
> scherm in plaats van in de winkel. `Poort` in `src/App.tsx` is er tien regels
> voor. Een betaalde app zou je pakketnaam, je beoordelingen en je
> gezinsdeling kosten; dit kostte een redirect.

Het is geen betaalmuur vóór de download, en dat is met opzet:

1. **Downloaden is gratis.** Beide winkels, geen bedrag vooraf.
2. **Vier lessen zijn gratis en blijven gratis** — `GRATIS_LESSEN` in
   `src/engine/store.ts`: drie stukken alfabet en de eerste les groeten,
   samen een minuut of twaalf. Geen account, geen e-mailadres, geen kaart.
3. **Daarna de abonnementskeuze**, met drie dagen gratis. Die drie dagen
   starten is wél een betaalhandeling: de winkel vraagt om de pas en om Face
   ID of een wachtwoord. Wie niet binnen drie dagen opzegt, betaalt € 59,99
   per jaar of € 6,99 per maand.

Een betalende gebruiker is dus: downloaden → vier lessen → proef starten →
niet opzeggen. Wie een harde betaalmuur bij de download wil, moet van een
gratis app met aankopen naar een **betaalde app** — een ander product in beide
winkels, een nieuwe beoordeling, en het einde van "de eerste vier lessen zijn
gratis" als uitnodiging. Dat is een productkeuze, geen instelling.

### Negen opdrachten die geen pad en geen waarde meer vragen

| | |
|---|---|
| `npm run inloggen` | één keer, wrangler bij Cloudflare |
| `npm run deploy` | de worker uitrollen |
| `npm run schema` | de migraties toepassen (mag altijd opnieuw) |
| `npm run koopgeheim` | nieuw geheim, en het hele Gumroad-adres op je klembord |
| `npm run mailsleutel` | de sleutel van de mailpartner, nagekeken vóór hij wordt opgeslagen |

Brevo nog niet ingericht? `docs/BREVO.md` loopt het in vijf stappen door —
inclusief waarom dit niet vanuit Cloudflare kan, en welke drie DNS-regels er
wél in het Cloudflare-dashboard horen.
| `npm run bestellingen` | wie wat kocht, en of een sleutel rondgaat |
| `npm run intrekken` | een sleutel intrekken, en met `-- --terug` weer teruggeven |
| `npm run proefkoop` | een aankoop naspelen, om het portaal na te lopen |
| `npm run logboek` | welke geheimen er staan, en meekijken met de worker |

Ze draaien alle negen vanuit de projectmap. Wil je er niet eerst heen, gebruik
dan `npm --prefix <de projectmap> run <naam>` — dat werkt vanuit elke map en
kan dus niet op de verkeerde plek terechtkomen.

`npm run schema` past de migraties toe die nog niet gedraaid hebben. Wrangler
houdt in de tafel `d1_migrations` bij welke dat zijn, dus een tweede keer doet
niets. Een wijziging aan de database is voortaan een nieuw genummerd bestand:
`npm run schema -- --nieuw <naam>` maakt hem, en `--hier` probeert hem eerst op
de lokale kopie.

Ze draaien allemaal vanuit `darija-kids` — geen `cd server` meer. Dat was
niet luxe: `cd C:\...\darija-kids\server` is een keer letterlijk geplakt,
met de puntjes erin, en `npm run deploy` in de thuismap klaagt dan over een
ontbrekende `package.json`.

Om dezelfde reden vraagt `npm run live -- --google` zelf om het Apple ID in
plaats van het in de opdracht open te laten. Er staat nergens in dit project
nog een blok om te plakken met iets tussen punthaken; `documentatie.test.ts`
valt als er weer een verschijnt.

### Wat alleen jij kunt doen

1. ~~**Apple: prijsbasis op Nederland.**~~ **Zo gelaten, met opzet.** De
   prijzen zijn aangemaakt met de Verenigde Staten als uitgangspunt en de
   eurolanden zijn daarna met de hand bijgewerkt. Nederland staat goed op
   € 59,99 en € 6,99. Wat scheef bleef: Montenegro op € 49,99 en Marokko op
   $ 59,99, meer dan een Amerikaan betaalt.

   Marokko is op 30 september bewust zo gelaten. Wie er iets aan wil doen
   gebruikt *Recalculate prices* vanuit Nederland en zet Marokko daarna met
   de hand lager.
2. ~~**Apple: naam en beschrijving van de abonnementen.**~~ **Gedaan op
   30 september**, in het Engels en het Nederlands, voor alle drie de
   aankopen. Frans, Duits, Spaans en Italiaans staan klaar in
   `store/abonnement-teksten.md` en zijn winst, geen voorwaarde — Engels is
   wat de 174 landen buiten Nederland zien.

   Wat hier stond klopte trouwens niet helemaal: het slot zit niet aan de
   versie maar aan de **indiening**. Staan de aankopen daarin op *Ready for
   Review*, dan zijn ze alleen-lezen, en dat gaat er alleen af door de
   indiening in te trekken. Zie hierboven.
3. **Apple: royaltyvaluta.** De bankrekening staat goed — *Bank Currency*
   is EUR — maar *Royalty Currencies* staat op **USD**. Apple rekent de
   opbrengst dus eerst om naar dollars en stort die op een eurorekening: twee
   keer wisselen, twee keer marge.

   **Dat is niet te wijzigen.** Onder de drie puntjes bij de rekening staat
   één optie: *Replace with New Account*. De royaltyvaluta van een bestaande
   rekening ligt vast. Dezelfde rekening opnieuw invoeren en dan EUR kiezen is
   de enige weg, en dat kost een nieuwe verificatie.

   **Geprobeerd op 30 september, afgebroken.** De stappen zijn: bankland en
   valuta (stonden al op Netherlands en EUR), dan IBAN en BIC, dan meteen het
   scherm *Certification* met de machtiging. **Nergens een keuze voor de
   royaltyvaluta.** Bij *Account Number* hoort trouwens niet de hele IBAN maar
   alleen het binnenlandse deel, anders komt er "This value is too long".

   Bij Cancel gebeurt er niets: de oude rekening blijft staan.

   Wat het kost om het zo te laten: Apple rekent de opbrengst om naar dollars
   en de bank rekent terug naar euro's. Twee keer een wisselmarge van grofweg
   een tot twee procent. Op een omzet van tienduizend euro is dat honderd tot
   tweehonderd euro per jaar — vervelend, geen ramp.

   **Bericht verstuurd op 30 september** via *Contact Us* onderaan App Store
   Connect, met de vraag of zij de royaltyvaluta aan de bestaande rekening
   kunnen wijzigen zonder de rekening te vervangen. Antwoord afwachten.

   Komt er nee, dan is het bij de eerstvolgende keer dat de rekening tóch
   vervangen moet worden het moment om het opnieuw te proberen — niet eerder,
   want een vervanging kost een nieuwe verificatie en die legt de uitbetaling
   stil.

4. ~~**Apple: DAC7.**~~ **Al gedaan op 22 september.** Het staat niet bij
   *Tax Forms* maar onder **Compliance**, en niet onder die naam: de regel
   heet *Directive on Administrative Cooperation – 7th Amendment*. Dat ís
   DAC7 — status Active, 27 landen. Bij Tax Forms zoeken levert niets op,
   want daar staan alleen de Amerikaanse, Braziliaanse en Mexicaanse
   formulieren.

5. ~~**Google: bankrekening en belastinggegevens.**~~ **Allebei klaar.** Dit
   was het laatste wat tussen een verkoop en een uitbetaling in stond.

   **Bankrekening geverifieerd op 1 oktober**, één dag na het toevoegen.
   Google bevestigde het per mail: *"Your bank account is verified — you can
   now start making and receiving payments from your bank account."* De
   rekening staat dus niet meer op *Verification pending*.

   Het is sneller gegaan dan de drie werkdagen waar hierboven op werd
   gerekend; er is geen testbedragje nodig geweest. Dat scheelde waarschijnlijk
   dat de tenaamstelling klopte — `Venship` bij Google en `Venship` bij de
   bank, vooraf nagevraagd. Bij een naam die niet matcht loopt het mis, en dat
   hoor je pas dagen later.

   Het betaalprofiel staat niet onder *Developer account* maar onder
   **Settings → Payments profile**, binnen de Play Console zelf. De
   verdiensten staan er al in euro's, dus de dollarwissel die bij Apple
   speelt is hier geen punt.

   **Belastinggegevens: gedaan op 30 september.** Het Amerikaanse formulier
   staat op *Approved*, een W-8BEN op naam van de eigenaar, geldig tot
   31 december 2029. Alle drie de regels onder *Tax forms and withholding
   rates* staan op **0% · Claimed**: other copyright, services en motion
   picture. Taiwan is leeg gelaten; dat geldt alleen voor verkopers met een
   vestiging daar. *Tax reporting* staat op paperless.

   Vier dingen die in dat formulier misgaan als je niet oplet:

   - **Individual**, niet *non-individual / entity*. De vraag luidt "What type
     of account is Venship?" en verleidt tot entity, maar hij gaat over
     fiscale status. Een eenmanszaak is geen aparte rechtspersoon. Entity
     leidt naar een W-8BEN-E die om een ondernemingsnummer vraagt dat er niet
     is.
   - Het veld *Name of individual who is the beneficial owner* wordt door
     Google voorgevuld met `Venship`. Dat moet de **persoonsnaam** zijn;
     `Venship` hoort in het veld eronder, *DBA (doing business as)*.
   - **Verdrag geclaimd**: *Yes, I am eligible for a reduced withholding rate*,
     land Nederland, en dan bij *Special rates and conditions* zowel **Other
     copyright royalties** als **Services or other business income** aanvinken,
     elk op **0%** met het bijbehorende verklaringsvinkje eronder. Royalty's
     zitten in het Nederlands-Amerikaanse verdrag in **artikel 13**, niet in
     artikel 12 (dat is het OESO-modelnummer). Zonder deze claim houdt de IRS
     30% in op de Amerikaanse omzet.
   - *Activities and services performed in US* → **No**, met het vinkje dat het
     werk volledig buiten de VS gebeurt. Verkopen áán Amerikanen is geen
     activiteit ín de VS; *Yes* haalt het verdragsvoordeel meteen weer weg.

   De *unchanged status affidavit* is overgeslagen. Die laat het formulier
   terugwerken op eerdere uitbetalingen, en die zijn er niet — het jaarveld
   stond voorgevuld op 2020, toen het account nog niet bestond.

## De boeken

**Sba de Atlasleeuw** — twaalf delen, dertig bladzijden per deel, af. De
vormgeving volgt de v2-proef: woordkaart op de plaat, het woord in kapitalen,
het Arabisch eronder, "Zeg het hardop!".

Elk deel heeft één geschilderd tafereel dat het hele boek draagt — de poort
van Fes, de souq van Marrakech, de bergen in de sneeuw — en dat staat al in
`store/prentenboek/platen/<deel>/achtergrond.jpg`. De tekeningen op de
bladzijden zelf zijn nog vectoren. Wil je er per bladzijde een geschilderde
plaat bij, zet die dan neer als `platen/<deel>/<nummer>.jpg`; de zetter pakt
hem dan boven de achtergrond. De 144 opdrachten daarvoor staan in
`store/prentenboek/platenlijst.md`, en dat is de enige post in dit project die
nog echt geld kost.

### De redactie van de verhalen

Op 25 september is er een eerste redactieslag gedaan op de tekst zelf, en die
begon met kijken in plaats van schrijven. De diagnose, met cijfers:

| | |
|---|---|
| Hoofdstukken | 202 |
| Woorden per hoofdstuk, deel 1 t/m 6 | 260 – 390 |
| Woorden per hoofdstuk, deel 7 t/m 15 | ~200 |
| Slotzinnen langer dan 28 woorden | 24 |
| Alinea's waarin het boek over zichzelf praat | 34 |

De latere delen zijn dunner en hun hoofdstukken eindigen anders. Deel 1 sluit
af op een klap — *"Nee," zei ze.* · *De mantel was rood.* · *Alleen de sleutel
niet.* Deel 13 sluit af op een samenvatting in de voltooide tijd: *"Nadia heeft
daar haar hele leven les over gegeven…"* De verteller staat dan niet meer in de
scène maar kijkt er dertig jaar later op terug, en dat is waarom het vlakker
leest.

**Wat níét is aangeraakt: de verteller die zegt wat hij niet weet.** Van die
vierendertig alinea's zijn de meeste geen fout maar het handelsmerk van deze
reeks — *"Aziz is die dag doodgegaan en dit hoofdstuk is kort, want Driss heeft
er kort over gedaan."* · *"Dat respecteert dit boek."* · *"Dit hoofdstuk is er
voor hen en het is het kortste van dit deel, omdat er over hen het minste
bekend is, en dat is zelf het punt."* Die weghalen zou het boek zijn stem
kosten.

Wat wél weg moest is de verteller die zegt wat je moet vóélen. Vijf alinea's,
steeds dezelfde vorm: een rake zin, en daarachter een zin die je vertelt dát
hij raak is. *"Het ging twee kanten op. Dat is het enige wat dit hoofdstuk wil
zeggen."* Die tweede zin is eraf; de eerste stond er al.

**De 24 lange slotzinnen zijn nagelezen; er zijn er vier veranderd.** Lengte
bleek niet het probleem. *"Tala stond op het plein met haar handen langs haar
lichaam en haar oren gloeiend, en om haar heen begon iedereen weer te praten
over een muur en een buurman"* is dertig woorden en precies goed: de wereld
gaat door terwijl zij staat te branden. Twintig van de vierentwintig zijn zo,
en die zijn met rust gelaten.

De vier die wel moesten, hadden dezelfde kwaal als hierboven: een etiket voor
de zin. *"Sanaa heeft daar de rest van haar leven aan teruggedacht als aan de
belangrijkste les die ze ooit heeft gekregen, en ze heeft hem zo doorverteld:
geloof de man die er is geweest…"* De spreuk is prachtig; het etiket
"belangrijkste les" ervoor vertelt de lezer wat hij moet vinden. Dat is eraf.

**En er zat een echte fout tussen.** Deel 13 eindigde met *"…een adres van een
neef in Utrecht, en dat is het volgende en laatste deel van dit boek"*. Maar
deel 14 is *Zwart op wit*, 2011, Anir en zijn oma; Utrecht is deel 15. Die zin
sloeg deel 14 over én noemde het verkeerde deel het laatste, in alle zes de
talen. Nu: *"Daar begint het laatste deel van dit boek."*

Wat er nog ligt: de compressie in deel 7 t/m 15, waar scènes tot samenvatting
zijn ingedikt — deel 1 heeft 390 woorden per hoofdstuk, deel 13 nog 197. Dat is
echt schrijfwerk en geen redactie, en het is de enige post in de tekst die
uren per deel kost.

**Let op bij elke tekstwijziging:** elke Nederlandse alinea is vastgeklonken
aan vijf vertalingen, met een test op het aantal alinea's per hoofdstuk. Eén
zin aanscherpen is dus zes keer werk. En de boeken zijn al te koop, dus na een
wijziging moeten de zips en pdf's opnieuw (`npm run winkel`) en de leesuitgaven
opnieuw de bak in (`npm run lezen -- --r2`).

**De sleutels van Marokko** — vijftien delen. Bladzijden per deel:

| Deel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Blz | 33 | 42 | 35 | 29 | 31 | 46 | 31 | 34 | 33 | 31 | 30 | 30 | 29 | 30 | 27 |

Alle vijftien delen zijn uitgeschreven, en alle vijftien staan in **zes
talen**: Nederlands, Frans, Duits, Spaans, Italiaans en Engels. Dat zijn
negentig boeken.

### Deel 8 t/m 15 opgetrokken — 3 oktober

De diagnose van 25 september hierboven noemde het al: deel 1 tot en met 6
stonden op 260 tot 390 woorden per hoofdstuk, deel 7 tot en met 15 op ongeveer
200. Dat verschil zat niet in de lengte maar in de soort tekst. De eerste delen
lieten iets gebeuren; de laatste vatten samen dat het gebeurd was. En een paar
delen hadden twee hoofdstukken die hetzelfde uitlegden onder een andere titel.

Deel 8 tot en met 15 staan nu op scènes, met de dubbele hoofdstukken langs hun
eigen titel uit elkaar gehaald. In cijfers:

| Deel | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Woorden, was | 2713 | 2753 | 2643 | 2381 | 2497 | 2337 | 2370 | 2386 |
| Woorden, nu | 4447 | 3718 | 3620 | 3139 | 3190 | 3182 | 2976 | 3058 |
| Per hoofdstuk, nu | 342 | 286 | 302 | 262 | 266 | 265 | 248 | 255 |

Dat zijn alinea-woorden, dus de tekst zelf en niet de code eromheen; nagemeten
tegen de versie van vlak vóór elke optrek-commit.

Zes van de acht zitten daarmee in de band van deel 1 t/m 6 (260 – 390 woorden
per hoofdstuk). **Deel 14 en 15 liggen er met 248 en 255 net onder.** Dat is
niet weggepoetst door er alinea's bij te zetten om een getal te halen: die
twee delen zijn de korte, stille delen aan het eind van de reeks — het ene
gaat over een vrouw die haar naam leert schrijven, het andere over een jongen
met vierentwintig woorden — en daar hoort geen extra tekst in. Wat ze nodig
hadden was scènes in plaats van samenvattingen, en dat hebben ze nu.

Daarmee staan alle vijftien delen op hetzelfde soort tekst, en is de reeks op
dit punt af. Elke uitbreiding is in alle zes talen meegegaan, want anders valt
de build — dat is precies waar `sleutels-talen.test.ts` voor is. Het heeft
tussen de 2 en de 3 oktober de hele reeks aan vertalingen opnieuw door de
molen gehaald.

**Wat dit betekent voor wat al te koop is:** de zips en pdf's van deel 8 t/m 15
liggen nu achter op de tekst. Voor de lancering moet dus nog:

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run winkel } else { "darija-kids niet gevonden onder $HOME" }
```

```powershell
if (-not $p) { $p = (Get-ChildItem $HOME -Recurse -Depth 5 -Filter darija-kids -Directory -ErrorAction SilentlyContinue | Select-Object -First 1).FullName }; if ($p) { npm --prefix $p run lezen -- --r2 } else { "darija-kids niet gevonden onder $HOME" }
```

### Marokko 360 — derde reeks, nog niet gepubliceerd

Er staat een derde reeks op de website: **Marokko 360**, een naslagwerk in
zeventien delen voor 12 jaar en ouder, met zoveel woorden als *nog niet
gepubliceerd* erbij en zonder koopknop. `bieb.test.ts` houdt dat eerlijk:
zolang `HOOFDSTUKKEN.filter(publiceerbaar)` leeg is, kan er niets van in de
winkel belanden. De delenindeling staat wel in alle zes talen.

Er is één hoofdstuk geschreven — **Walili: de stad die bleef toen Rome
wegging** — en dat staat op `concept`.

#### Het netwerk stond nooit dicht: het script keek de verkeerde kant op

Hier stond tot 5 oktober dat de uitgaande toegang van de werkomgeving uitstond
en dat Adil daar een instelling voor moest omzetten. **Dat klopte niet, en die
conclusie heeft dagen standgehouden.**

`npm run bronnen` gaf voor elke bron 403. Vier bronnen die alle vier hetzelfde
antwoord geven lezen als "het netwerk staat dicht" — en dat is opgeschreven
zonder het tegen te meten. Wat er werkelijk aan de hand was: een omgeving die
het verkeer door een proxy stuurt zet dat adres in `HTTPS_PROXY`. `curl` leest
die variabele vanzelf, **Node's `fetch` niet**. Die ging er rechtstreeks
langs, en wat er dan terugkomt is geen nette foutmelding maar een gewone 403.

Zichtbaar gemaakt door hetzelfde adres twee keer op te halen:

    node fetch: 403
    curl:       200

`scripts/lib/proxy.mjs` start het proces nu opnieuw met `--use-env-proxy`
zodra er een proxy is. Zonder proxy gebeurt er niets, dus op een gewone laptop
merk je er niets van.

**De les hiervan is niet "fetch is lastig".** Het is dat vier identieke
foutmeldingen op een gedeelde oorzaak wijzen, en dat een gedeelde oorzaak
dichter bij huis ligt dan bij vier verschillende websites tegelijk.

#### Wat elke bron nu werkelijk doet

Gemeten op 5 oktober, met het netwerk open en de proxy goed:

| Bron | Wat er gebeurt | Wat eraan moet |
|---|---|---|
| `ucl-insap-project` | 200, maar de pagina is JavaScript en levert alleen een titel | met een browser ophalen |
| `unesco-836` | 403 met een Cloudflare-controle (`cf-mitigated: challenge`) | via een archief; de controle staat er met opzet en daar werken we niet omheen |
| `unesco-836-evaluatie` | 200, maar het archief van UNESCO geeft *Rate limit reached* | later opnieuw, rustig aan |
| `wmf-volubilis` | 404; `/node/14142` bestaat niet meer en `/project/volubilis` stuurt door naar een adres dat ook 404 geeft | nieuw adres, of via een archief |
| `fentress-limane-2019` | geen adres — het is een boek bij Brill | iemand moet het inzien |

**`wmf-volubilis` houdt niets tegen**: geen enkel blok in het hoofdstuk
verwijst ernaar. Dat is in `bronnen.ts` bij de bron zelf aangetekend, met wat
er gemeten is, in plaats van de bron stilletjes weg te halen.

#### De browser kan nu wél door de proxy heen

Chromium viel om met `ERR_CERT_AUTHORITY_INVALID`: hij kende de CA van de
proxy niet. Opgelost zoals het hoort — `libnss3-tools` erbij en de twee
Anthropic-CA's uit `/root/.ccr/ca-bundle.crt` met `certutil` in de
browserdatabase gezet. **Niet** door TLS-controle uit te zetten.

Dat is niet alleen voor deze bronnen nuttig: elk script in dit project dat een
browser gebruikt kan daarmee ook buiten de deur kijken.

#### Wat er nog nodig is, en van wie

1. **`web.archive.org` bij de toegestane domeinen.** Dat is naar verwachting
   de route naar allebei de bronnen die nu vastzitten: de UNESCO-pagina achter
   de Cloudflare-controle, en de verdwenen WMF-pagina. Niet nagemeten, want
   dat adres is op dit moment geblokkeerd.
2. **Het boek.** Fentress & Limane (red.), *Volubilis après Rome: Les fouilles
   UCL/INSAP, 2000–2005*, Brill, Leiden. Blok 5 — de chronologie van verlaten,
   opnieuw bewoond en tot in de negende eeuw — rust daar als enige op. Een
   universiteitsbibliotheek, Brill online, of interbibliothecair leenverkeer.
   Het jaartal 2019 in de bronverwijzing is zelf nog niet bevestigd.

`npm run bronnen -- --stand` laat op elk moment zien wat er nog tussen hier en
een gepubliceerd hoofdstuk staat, zonder iets op te halen.

## De winkel

Open, voor één van de drie. Zie `docs/WINKEL-INRICHTEN.md`.

| Product | Prijs | Status |
| --- | --- | --- |
| De sleutels van Marokko | € 34,99 | **te koop** — `venshipper.gumroad.com/l/sleutels` |
| Sba de Atlasleeuw | € 34,99 | **te koop** — `venshipper.gumroad.com/l/sbadeleeuw` |
| Het e-boek | € 14,99 | bestanden klaar, product nog aanmaken |

### De openingsactie — en wat je op 30 november moet doen

Op de website staat sinds 1 oktober een doorgehaalde **€ 49,99** naast de
€ 34,99, met een insigne "Openingsactie" en de regel *"Introductieprijs tot en
met 30 november 2026. Daarna € 49,99."* in alle zes talen.

Die doorhaling mag, maar alleen in deze vorm. Een doorgehaald bedrag dat leest
als "dit was duurder" moet volgens artikel 6a van de prijsindicatierichtlijn —
in Nederland het Besluit prijsaanduiding producten — de laagste prijs van de
dertig dagen ervoor zijn. De reeksen hebben nooit € 49,99 gekost. Daarom staat
er bij de doorgehaalde prijs *prijs na de actie* en niet *normale prijs*, en
daarom staat de einddatum eronder: het is een introductieprijs, geen
afprijzing.

**Daar hangt wel een afspraak aan.** Op 30 november moet de prijs bij Gumroad
ook echt naar € 49,99, anders is de aankondiging alsnog onwaar en handhaaft de
ACM daarop. Wil je dat niet, zet de actie dan vóór die dag van de website af:

```
npm run site
```

na één wijziging in `src/site/shop.ts` — `na` leeg bij beide reeksen in
`NA_ACTIE`. Dat haalt het insigne, de doorhaling en de datumregel alle drie
tegelijk weg; de prijs zelf blijft staan.

Gumroad is de *merchant of record*: zij zijn juridisch de verkoper, innen de
btw in elk EU-land, leveren het bestand en doen de terugbetalingen. Op het
afschrift van een koper staat hun naam, en daarom staat dat ook op de
afrekenpagina. Het kost 10% + $0,50, plus 2,9% + $0,30 aan kaartkosten — bij
€ 34,99 houd je ongeveer € 29,70 over. Komt de koper binnen via hun eigen
etalage (*Discover*), dan is het 30% vlak.

`npm run winkel` zet alle tweeënnegentig boeken, maakt er drie zips van en
schrijft `store/winkel/producten.md`: per product de titel, de prijs, het
bestand en de tekst voor de productpagina. `node scripts/make-winkelplaat.mjs`
maakt de beelden erbij — per product een omslag, een duimnagel en een plaat
met alle titels erop.

Zolang een link in `src/site/shop.ts` leeg is, staat er op de website
"Binnenkort" en geen dode knop. De drie producten gaan dus los van elkaar
open.

**De handelaarsgegevens staan op de website**, en niet alleen een
KvK-nummer: Venship, het adres en het e-mailadres staan op de afrekenpagina,
in de voorwaarden, in de privacyverklaring en op de ouderpagina.

**Het telefoonnummer staat er met opzet niet bij** — wel in de app en in de
consoles van Apple en Google, waar de handelaarsverificatie van de Digital
Services Act aan hangt. Op een openbare bladzijde leest een 06-nummer naast
een bedrijfsnaam als een eenmanszaak die je op zijn fiets kunt bellen, en de
mailbox op het eigen domein doet daar hetzelfde werk. Het mag ook: de
e-commercebepaling vraagt gegevens voor snel, rechtstreeks en effectief
contact "met inbegrip van het e-mailadres", en een telefoonnummer staat daar
niet bij. Bij verkoop op afstand geldt "indien beschikbaar", en de verkoper is
daar Gumroad respectievelijk de winkel — niet Venship. Er staat een test op,
zodat niemand het als omissie "repareert". Dat is wat de Digital Services Act van een verkoper aan
consumenten vraagt, en het is dezelfde informatie die Apple heeft
goedgekeurd — dus als er één ding verandert, verandert het op vier plekken
tegelijk (`traderTable` in `scripts/make-site.mjs`).

**Het begin van De sleutels staat gratis op darijaforkids.eu/leesboeken**, in
zes talen, zonder account en zonder e-mailadres: de eerste drie hoofdstukken
van *De olijvenbrand*, ruim elfhonderd woorden, en het houdt op vlak vóór er
iets misgaat.

Het staat er nu ook **met stem**. Eén knop op de boekenpagina vouwt het begin
open, met dezelfde voorleesbalk als na het afrekenen. Dat is met opzet: een
pdf laat niet horen wat je koopt — die download je, opent in een ander
programma, en zwijgt. De pdf staat er nog wel naast voor wie liever
downloadt (`npm run sleutels -- --deel 1 --tot 3`).

Sba heeft met opzet geen gratis deel: dat is een twaalfde van de reeks en in
vijf minuten uit.

### Het portaal

De worker draait: `darijaforkids-post.motispiritsound.workers.dev`, met de
database erachter en alle zes de tafels erin. Op darijaforkids.eu/portaal meld
je je aan met je e-mailadres, krijg je een link, en zie je daarna je gekochte
reeksen. Geen wachtwoord — zie `server/src/portaal.ts` voor waarom niet.

Hij hangt aan zijn eigen adres: **post.darijaforkids.eu**, aangelegd door
`npm run deploy` zelf. Dat staat als route in `server/wrangler.toml`, en omdat
het domein op de nameservers van Cloudflare draait zet wrangler de DNS-regel
er zelf bij. Het adres op `workers.dev` staat voorlopig nog aan om op te
testen; zodra het eigen adres antwoordt mag `workers_dev = false`.

**De rem op het versturen van mail.** Het portaal stuurt een inloglink naar
elk adres dat iemand invult. De rem daarop stond per lid — zestig seconden
tussen twee links — en die stapt een vreemde zo voorbij: vul elke keer een
ánder adres in, dan is het elke keer een nieuw lid en mag het meteen weer. Zo
kon de worker gebruikt worden om onbeperkt post te versturen onder onze naam.

Wat dat kost is niet de mail zelf maar de afzender: de ontvangers melden hem
aan als spam, `info@darijaforkids.eu` raakt geblokkeerd, en daarna komt de
inloglink van iemand die wél betaald heeft ook niet meer aan. En de dagelijkse
ruimte bij Brevo is in minuten op.

Er is nu een teller per plek en per uur (tafel `mailteller`, twaalf mails),
vóór álle paden die mail versturen. Het antwoord aan de bezoeker verandert er
niet door — anders is dit een manier om te vragen welke adressen bestaan.

**Draai daarom `npm run schema` vóór de volgende `npm run deploy`**, anders
zoekt de worker een tafel die er niet is.

Twee dingen die nog moeten voordat het werkt voor een echte koper:

1. **Gumroad laten melden dat er verkocht is.** Eén veld invullen, onder
   Settings → Advanced → Ping. Het adres dat daarin hoort drukt deze opdracht
   compleet af — er valt niets in te vullen:

   ```bash
   npm run koopgeheim
   ```

   Hij verzint een nieuw geheim, stuurt het naar Cloudflare en geeft het hele
   adres. Draai je hem nog eens, dan werkt het oude adres niet meer.

   Zonder die melding blijft de bibliotheek van een koper leeg terwijl hij wél
   betaald heeft, en dat is de ergste soort bug: hij lijkt op diefstal.

   `/koop` neemt sinds kort ook de kale ping van Gumroad aan — een gewone
   formulierpost, met het geheim in het adres, want Gumroad kan geen eigen
   koppen sturen. Het vertaalt zelf het productadres naar de reeks, raadt de
   taal uit het land van de koper, en herkent de proefmelding uit het
   instellingenscherm. Hoe je het controleert staat in `server/LEES-MIJ.md`.
2. **Zelf een keer het hele rondje lopen**: kopen, mail, aanmelden, inloggen,
   en kijken of het boek er staat.

De mail die de koper dan krijgt is in zijn eigen taal. Die taal wordt geraden
uit het land dat Gumroad meestuurt, en de reekstitel in die mail is de titel
die ook op zijn boek staat — "The Keys of Morocco" en niet "De sleutels van
Marokko", want dat laatste staat nergens in zijn zip. Dat was tot 25 september
niet zo: elke koper kreeg een Nederlandse mail. Het zit nu in `MAILS` bij de
andere mails, met een test per taal.

### De omslagen en de titels

Naast elke reeks op de boekenpagina staat de omslag van deel 1. Die tekent de
zetter al mee in de pdf, en `--omslag` schrijft hem weg als plaatje — maar dat
was één keer gedaan, in het Nederlands, en die ene omslag stond naast alle zes
de taalversies. Een Franse bezoeker las "Les clés du Maroc" met daarnaast een
omslag waarop "DE SLEUTELS VAN MAROKKO · De olijvenbrand · DEEL 1 VAN
VIJFTIEN" stond.

`npm run omslagen` maakt ze alle twaalf: twee reeksen × zes talen. Er hoefde
niets getekend te worden. `make-site.mjs` pakt `site-assets/boeken/<taal>/` en
valt terug op `site-assets/boeken/` — daar blijft het Nederlands staan, zodat
een taal zonder eigen omslag er wel een houdt.

**De titels komen nu uit de boeken zelf.** Ze stonden dubbel: de verhalen
hadden hun vertaling en `src/site/delen.ts` had er nog een, met de hand
overgeschreven. Achtenvijftig van de honderdvijfendertig liepen uit elkaar —
en niet alleen in een woordje. Op de Spaanse pagina stond *Sba y el médico de
la medina* terwijl het boek *la doctora* heet: een ander personage. De winkel
beloofde boeken die onder die naam niet bestaan. `delen.ts` leest nu uit
`src/content/`, met het Nederlands als terugval, en er staat een test op die
valt zodra een deel in een taal onvertaald blijft.

### De platen bij de delen

Op de boekenpagina staat in de uitklaplijst per deel een geschilderd tafereel
met de titel erop: 1200 × 675, linksboven een kaartje met de reeksnaam, de
titel en het deelnummer met de plaats erachter. Daarmee is die lijst een
etalage geworden in plaats van twaalf regels tekst.

| | |
| --- | --- |
| Sba de Atlasleeuw | twaalf delen × zes talen — staan erop, `npm run deelplaten -- --taal alles` |
| De sleutels van Marokko | vijftien delen × zes talen — `npm run sleutelplaten` |

De tweeënzeventig platen voor Sba staan in `site-assets/sba/<taal>/` en gaan
mee met de site.

Voor Sba komt het tafereel uit `store/prentenboek/platen/<deel>/` en alleen de
tekst uit de inhoud; verandert er een titel, dan zet je ze opnieuw in plaats
van ze opnieuw te tekenen. `--groot` geeft 1600 × 900, om ergens te delen.

Bij De sleutels ligt dat anders dan bij Sba. Daar bestaan vijf platen, met de
hand gemaakt, en het tafereel *zonder* tekst is er niet meer — alleen het
eindresultaat met het kaartje er al op. Vertalen kon dus niet door opnieuw te
zetten.

`npm run sleutelplaten` legt daarom een nieuw kaartje over het oude: dezelfde
plek, één vaste maat die ruimer is dan de grootste van de vijf zodat er niets
van het Nederlands onderuit steekt, en de titel in de taal die je leest. De
accentkleur per deel — turkoois voor Fes, roest voor Marrakech, brons voor
Ceuta — wordt uit de plaat zelf gelezen, één pixel uit de balk links, want hij
staat nergens opgeschreven. Het Nederlands blijft het origineel en wordt niet
overgezet.

Op die platen staat *De sleutel tot de geschiedenis van Marokko* — enkelvoud,
terwijl de reeks De sleutels van Marokko heet. Dat is bekeken en zo gelaten:
het is een ondertitel en geen reekstitel, en zo gelezen klopt hij. Niet
"verbeteren". In de andere vijf talen staat de vertaling daarvan
(`plaatOndertitel` in `src/site/copy.ts`).

**Deel 6 tot en met 15 hebben geen geschilderd tafereel, en toch een plaat.**
Daar staat nu een getekende banner in de stijl van de reeks: het nachtblauw van
de omslagen, de zellige-band boven en onder, en rechts de kaart van Marokko met
de plek van dít deel erop — Essaouira, het Rif, de Hoge Atlas. Alles uit
`scripts/lib/historie.mjs`, dezelfde bibliotheek die de omslagen en de kaarten
in de boeken tekent, dus het is geen los ontwerp maar hetzelfde boek uitgeklapt
naar zestien bij negen. De accentkleur is het rood van de omslagpil.

Dat is géén illustratie van het verhaal. Wil je die, dan is dat de opdracht in
`store/sleutels/beeldenlijst.md`, en dat is de enige post in dit project die
nog echt geld kost. Komt er een geschilderd tafereel bij, zet het dan als
`site-assets/sleutels/nl/deel-NN.webp` neer en voeg het nummer toe aan
`GESCHILDERD` in `scripts/make-sleutelplaat.mjs`.

Dat lijstje is er met reden en niet uit gemak: de Nederlandse map is tegelijk
bron en bestemming. Zou het script afleiden "ligt er een bestand", dan leest de
volgende ronde zijn eigen banner als een tafereel en zet er nóg een kaartje op.
Dat is precies één keer gebeurd.

### De lezer op de website

Na het inloggen staat er per gekochte reeks een knop *Lezen en luisteren*.
Daarachter zit het boek als tekst, in zinnen geknipt, met een voorleesbalk
erboven: de stem van het toestel zelf leest voor en de zin die klinkt licht
op. Geen opnames — die kosten geld, en dit onderdeel mocht niets kosten tot
er iets verdiend wordt.

De stem staat op alle drie de plekken waar tekst staat:

| | |
| --- | --- |
| Het gratis begin op `/leesboeken` | drie hoofdstukken, zonder account |
| De sleutels van Marokko, na het inloggen | vijftien delen, zes talen |
| Sba de Atlasleeuw, na het inloggen | de voorleestekst onder elke plaat |

Bij Sba is de bladzijde een plaatje en de tekst komt er los bij (bladzijde nul
van hetzelfde deel). Zonder die tekst zou een prentenboek zwijgen, en dat is
juist het boek waar een ouder hardop voorleest aan een kind dat nog niet zelf
leest.

De bladzijde ziet eruit als een bladzijde uit een boek en niet als een
webpagina: crèmekleurig papier, een schreefletter, alinea's met een inspringing
in plaats van witregels, en niet breder dan achtendertig regels tekst. Het
tafereel van het deel staat erboven. De voorleesbalk blijft onder de sitekop
hangen, ook op een telefoon.

**De stem komt van het toestel, en dat is te horen.** Wij leveren geen opnames
mee — de browser spreekt met de spraakstem die er staat. Op Windows en Android
is dat meestal een nieuwe, natuurlijk klinkende stem; in Safari op een iPhone
of iPad mag een bladzijde alleen bij de oude compacte stem, en die klinkt
blikkerig. De stem van Siri is niet aan webpagina's beschikbaar, dus daar is
met code niet omheen te komen. Wat er wél gedaan is:

- de nieuwere stemmen komen vooraan in het keuzelijstje (`klank()` in
  `src/site/lezer.js` zet ze op volgorde);
- staat er alleen een oude bij, dan zegt de lezer zelf dat er in de
  instellingen van het toestel een betere te downloaden is (`leesStemTip`);
- en op de boekenpagina staat het er vóór het afrekenen bij, in zes talen
  (`boekLuisterStem`) — niet als waarschuwing bovenaan, maar onder de drie
  stappen.

De vertellers heten Amir en Yassine bij de mannenstemmen en Yousra en Sarah
bij de vrouwenstemmen — vier, twee om twee. Dat zijn onze namen op de stemmen
van het toestel; welke echte stem eronder zit verschilt per apparaat.

Welk geslacht een stem heeft staat nergens in de Web Speech API, dus het wordt
uit de naam geraden — twee lijsten met namen in `src/site/lezer.js`. Die gok
ging twee keer mis op dezelfde manier: een stukje tekst dat toevallig in een
langer woord zit. `man` zit in "German (Germany)", waardoor in het Duits élke
stem een man was en Katja de naam Amir kreeg; `male` zit in "female"; en
`paul` zit in "Paulina". Nu wordt eerst de taalnaam weggeknipt en moet elke
naam een heel woord zijn. Honderdachtendertig echte stemnamen uit Windows,
macOS, iOS en Android zijn erlangs gelegd: geen enkele meer verkeerd, en geen
enkele meer onbekend.

`npm run portaalcheck` loopt dat hele rondje na in een echte browser, met de
antwoorden van de worker erbij verzonnen. Geen database, geen mail, geen
internet nodig. `npm run sitecheck` doet hetzelfde voor de website: dode links,
ontbrekende ankers, en elk stukje javascript in de bladzijden wordt ontleed.
Die twee hangen aan `npm run site` en `npm run build`, dus een dode link laat
de bouw vallen in plaats van dat iemand hem later tegenkomt.

**De boeken in de bak — de helft staat erin.** De lezer haalt elk boek apart
op uit R2. Die bak bestaat, en de negentig leesboeken van De sleutels staan
erin: vijftien delen in zes talen, samen twee megabyte. Dat rondje is nagelopen
op het echte adres — inloggen, *De olijvenbrand* openen, en de stem leest voor.

Wat er nog in moet zijn de prentenboeken van Sba. Die zijn bladzijden als
plaatje en moeten eerst geschoten worden:

```bash
npm run boeken -- --platen
```

Twaalf delen × zes talen × eenendertig bladzijden, ruim tweehonderd megabyte,
**ruim een uur** — ongeveer de helft schieten, de helft versturen. De
voorleestekst gaat vanzelf mee. Tot die tijd opent Sba niet in de lezer; de
pdf uit de winkel werkt gewoon, en de lezer zegt dat er ook bij.

Elk deel gaat de deur uit zodra het geschoten is en komt dan in
`store/bladen/gedaan.json`. Valt hij om — en over ruim tweeduizend bestanden
valt er een keer iets om — draai dan gewoon dezelfde opdracht opnieuw: wat er
al in staat wordt overgeslagen. Met `--opnieuw` doet hij alles nog een keer.

`npm run boeken` is de opdracht die dit allemaal doet en zelf kijkt wat er
nodig is: zonder vlaggen doet hij de leesboeken én de platen, met `--lezen` of
`--platen` alleen dat ene. Hij zoekt eerst een browser (de al geïnstalleerde
Edge is ook Chromium en wordt gepakt), zodat het niet halverwege afbreekt op
een download van honderdvijftig megabyte.

Moet de bak ooit opnieuw worden aangemaakt — een nieuw Cloudflare-account, een
andere naam — dan doet `cd server` plus `npm run maak-bak` dat: bak aanmaken,
binding aanzetten, uitrollen. Staat R2 in dat account nog uit, dan zegt de
opdracht zelf waar je dat aanzet. Dat aanzetten is het enige in dit project dat
echt met de muis moet; het vraagt niet om een betaalmethode.

### Het ledenbestand

Wie zich aanmeldt komt in de tafel `lid`. Het vinkje voor de nieuwsbrief staat
daar los van de twee verplichte, want gebundelde toestemming is geen
toestemming.

Eén ding om te onthouden voor de dag dat je die eerste nieuwsbrief stuurt:
**het vinkje alleen is geen grond om te mailen.** Iedereen kan bij het
aanmelden het adres van een ander invullen. De bevestiging is de klik op de
link in de mail — die kan alleen wie bij die mailbox kan. In de code zit daar
één functie voor, `nieuwsbrieflijst()` in `server/src/portaal.ts`, en die zet
die twee voorwaarden bij elkaar. Gebruik die, en geen zelfgeschreven query.

### Wat hier nog moet

1. **Je eigen boek kopen.** Met je eigen kaart, voor de volle prijs. De zes
   dingen om op te letten staan in `docs/WINKEL-INRICHTEN.md` onder *Zelf
   bestellen*. Het telt bovendien mee: voor Gumroad Discover heb je minstens
   één verkoop nodig.
2. **Het e-boek aanmaken**, en zijn adres in `LINKS` zetten. De twee reeksen
   staan er al.
3. **Een sectie op je Gumroad-profiel**, anders is `venshipper.gumroad.com`
   een lege pagina.

## De socials

Alle vier staan er en staan met hun logo op de startpagina.

| | |
| --- | --- |
| YouTube | youtube.com/@darijaforkidsapp |
| Instagram | instagram.com/darijaforkidsapp |
| Facebook | de pagina op nummer 61594495868221 |
| TikTok | tiktok.com/@darijaforkidsapp |

Zodra de Facebook-pagina genoeg volgers heeft mag er een gebruikersnaam op.
Dat is één regel in `src/site/links.ts`.

## Naar go-live

### Besloten op 2 oktober: stil live, daarna pas aankondigen

De aankondiging wacht niet op de goedkeuring van 1.0 maar op de versie die je
ook echt wilt laten zien. Concreet: 1.0 gaat zonder een woord de App Store in,
1.1 gaat er meteen achteraan, en pas als allebei de winkels op de nieuwe versie
staan gaat de communicatie los.

Drie redenen, in volgorde van gewicht.

**Het e-boek lekt in build 7.** Daar komt het boek bij het jaarabonnement
meteen vrij, ook tijdens de proef van drie dagen: afsluiten, boek opslaan,
opzeggen. Stil live gaan betekent dat vrijwel niemand in dat raam zit. Met een
aankondiging zet je juist een deur open op het moment dat hij nog openstaat.

**Een afwijzing op 1.1 kost dan niets.** En 1.1 is geen stempeltje: build 7
heeft met opzet géén keuzescherm na de taalkeuze, géén kaartje na de laatste
gratis les en géén knop in de kopbalk. Die drie voegt 1.1 toe, en dat is
precies richtlijn 3.1.2 — degene waarop 1.0 al een keer omviel. Met 1.0 live
blijft de app staan terwijl die discussie loopt; nu zou een afwijzing betekenen
dat er niets in de winkel staat.

**Een echte aankoop test je pas in productie.** Sandbox is niet productie. Het
abonnement, het herstellen, de proefperiode en het moment waarop het e-boek
vrijkomt: één keer goed doorlopen met een eigen Apple ID voordat er iemand
meekijkt.

Wat ertegen pleit, voor de eerlijkheid: Apple geeft een nieuwe app een kort
zetje in de vindbaarheid, en dat besteed je dan in een week zonder verkeer.
Klein en moeilijk hard te maken voor een nichetitel. En stil is niet
onzichtbaar — hij is vindbaar in zoeken, dus er komen een paar installaties op
build 7.

De volgorde:

1. **Winkelpagina nalopen.** Hij wordt openbaar op het moment dat je vrijgeeft.
2. **1.0 vrijgeven.** Geen aankondiging, geen socials, geen mail.
3. **De abonnementen afmaken, vóór je 1.1 indient.** Zolang er een versie in
   beoordeling ligt zijn de aankopen alleen-lezen; nu 1.0 is goedgekeurd staat
   dat slot open, en indienen van 1.1 zet het er weer op. Dit is dus het enige
   raam voor de vier talen uit `store/abonnement-teksten.md` en voor de
   proefperiode bij **Maand**. Allebei staan ze al maanden op de lijst, en
   allebei kosten ze een kwartier.
4. **Downloaden uit de App Store** op een eigen iPhone, en één echte aankoop
   doen: abonnement, opzeggen, herstellen, en kijken wanneer het e-boek
   vrijkomt.
5. **1.1 (build 9) indienen** — op *Automatically release*, niet handmatig.
   De regel "altijd handmatig" bestond om te voorkomen dat een winkel je
   lanceerdag bepaalt; die dag hangt nu niet meer aan het vrijgeven, en hoe
   eerder 1.1 live staat hoe korter het e-boeklek openstaat.
6. **Play met rust laten** tot inzending 4 erdoor is. Versiecode 5 nu uploaden
   zet die beoordeling opnieuw, en dat is de enige manier waarop dit plan
   misgaat.
7. Zodra 4 erdoor is: **versiecode 5 (1.3) uploaden.**
8. Pas als allebei de winkels op de nieuwe versie staan: **Play-pagina openbaar
   maken, de website omzetten, en dan communiceren.**

Google is sowieso de trage van de twee, dus dit kost geen dag extra — het
gebruikt de wachttijd die er toch al was.

De hele dag staat uitgeschreven in **`docs/GO-LIVE.md`**: de volgorde, de
commando's, en alle berichten klaar om te plakken. Die berichten horen bij
stap 7, niet bij stap 2. Wat je daarvóór nog moet doen, staat hier.

De volgorde die een aankondiging mogelijk maakt: eerst laten goedkeuren, dan
vasthouden, dan pas vrijgeven. Een winkel die bij goedkeuring meteen
publiceert, bepaalt zelf je lanceerdag — en dan staat de app al in de winkel
terwijl de eerste teaser nog moet komen.

1. ~~**Play op handmatig.**~~ **Staat aan** — nagekeken op 30 september. Dat is
   ook meteen de verklaring waarom de winkelpagina 404 geeft terwijl de
   release op Productie staat: een goedgekeurde release blijft staan tot jij
   op publiceren drukt.
2. **Apple op handmatig.** Bij het inzenden van de versie: *Manually release
   this version*. Niet "automatically".
3. De app zelf spelen: op een iPhone via TestFlight, op de Galaxy Tab via Play.
   De punten om op te letten staan in `docs/MAC.md` §D.
4. Vrijgeven: eerst Apple (de goedkeuring is er dan al, publiceren duurt een
   paar uur), Play erachteraan. Play is binnen het uur zichtbaar. Let op dat
   dit sinds 2 oktober stap 2 én stap 7 is geworden: Apple gaat stil live met
   1.0, en Play pas als 1.3 erdoor is — zie het besluit hierboven.
5. De website omzetten met één commando, als allebei de winkeladressen echt
   opengaan:

   ```bash
   npm run live -- --apple 6751234567 --google
   ```

   Dat vult `STORE` in `src/site/links.ts` en zet de site opnieuw: het blok
   "binnenkort" verdwijnt, de balk onderaan wordt een downloadknop, en de twee
   winkelknoppen worden echt. Het Apple ID staat in App Store Connect bij
   *App Information*; het Play-adres weet het script zelf. Klopt er iets niet,
   dan brengt `npm run live -- --uit` je terug.

## Waar het van afhangt

Niets meer aan papierwerk. De handelaarsverificatie voor de Digital Services
Act is op 24 september goedgekeurd en je handelaarsgegevens staan live in de
App Store in de hele Europese Unie. Dat was het enige dat een betaalde app in
de EU kon tegenhouden zonder dat het op een bouwfout leek.

Wat overblijft zijn twee beoordelingen die allebei al lopen: **1.0 (build 7)**
bij Apple, ingediend 30 september, en **inzending 4** bij Play, ingediend
29 september. Apple doet er doorgaans één tot drie dagen over, Play tot zeven
bij een app zonder eerdere goedkeuring. Alles wat hierboven nog openstaat kan
daarnaast en houdt die datum niet tegen.

Realistisch voor allebei: **1 tot 7 oktober**, met Play als de late van de
twee.

**En daar valt niets aan te versnellen.** Geen van de twee winkels kent een
spoedknop die je zelf kunt indrukken; Apple's *Expedited Review* is voor een
kapotte app in de winkel, niet voor een eerste versie, en vragen zonder reden
kost later goodwill. Wat je wél kunt sturen is het verschil tussen één ronde
en twee:

- **Een afwijzing dezelfde avond beantwoorden.** Een ronde bij Apple kost een
  tot drie dagen; een avond wachten met de reparatie kost er dus net zoveel
  als de beoordeling zelf. Build 8 staat klaar — de FAQ-reparatie is gemeten
  en zit in de code, niet in build 7.
- **De drie velden bij Play nakijken** (hierboven, *Nog na te kijken bij Google
  Play*). Een leeg *App access* is een afwijzing om niets. Let op dat het
  nakijken is en niet wijzigen: zolang inzending 4 loopt kost een wijziging
  onder *App content* je de doorlooptijd opnieuw.

Alles daarbuiten — de royaltyvaluta bij Apple, de vier talen bij de aankopen —
houdt de lancering niet tegen. Dat is werk dat naast de beoordeling door kan
en erna net zo goed af is.

Het testbedragje van Google stond hier ook, en is er op 1 oktober af: de
rekening is geverifieerd. Daarmee is er aan beide kanten een werkende weg van
een verkoop naar je bankrekening, en dat was het enige openstaande punt dat
een verkochte app alsnog waardeloos had kunnen maken.

Eén ding om te onthouden voor later: de iOS-build loopt via de Mac en Xcode.
Play kan zonder, Apple niet. Wie een spoedreparatie moet uitbrengen heeft die
machine nodig — reken op een uur, niet op tien minuten.
