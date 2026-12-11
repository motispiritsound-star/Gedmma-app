# Product description

Reader-facing copy for a webshop, a retail listing and a press sheet. Dutch,
formal *u*, the same voice as the book. Four lengths, because every channel
truncates at a different point.

Everything here is checked by `scripts/validation/lint_marketing.py`, which
fails the build on a claim about sales, awards, ratings, kitchen testing or
photographs. The honesty paragraph at the foot is not decoration: it is the
reason the rest of the page is allowed to be this confident.

---

## One line (150 characters, for a listing title or a meta line)

> Tweehonderd Marokkaanse recepten, elk met de techniek erbij — van het
> dagelijkse brood tot de couscous die drie stoombeurten vraagt.

## Short (± 60 words, for a category page or a marketplace summary)

> Marokkaans koken is geen stijl maar een plaats. *The Moroccan Kitchen* brengt
> tweehonderd gerechten bijeen uit zestien Marokkaanse streken: brood, soepen,
> salades, tajines, couscous, vis, streetfood, feest- en ramadangerechten, gebak
> en de basisbereidingen waarop de rest rust. Elke stap zegt wat u doet, hoe
> lang, op welk vuur, en waaraan u ziet dat u verder kunt. Alles halal, alles
> metriek, standaard voor vier personen.

## Medium (± 180 words, for a webshop product page)

> **Marokkaans koken is geen stijl maar een plaats.** Een tajine uit Fez is niet
> dezelfde tajine als die uit de Souss, en het brood van de ene ochtend is het
> brood van die ochtend. *The Moroccan Kitchen* brengt tweehonderd gerechten
> bijeen uit zestien streken, van Tanger tot de Sahara, en zet er telkens bij
> waar het gerecht thuishoort — of eerlijk: dat het in heel Marokko wordt
> gemaakt en geen eenduidige herkomst heeft.
>
> Wat dit boek anders doet, zit in de stappen. Nergens staat 'gaar laten
> worden'. Elke stap noemt de handeling, de ingrediënten, de tijd, de
> vuurhoogte, en het teken waaraan u merkt dat het klopt: de kleur van de ui die
> is gaan slinken, de geur van specerijen die net omslaat, het belletjespatroon
> waarop een baghrir wordt omgedraaid — of juist niet.
>
> Vijftien hoofdstukken, elf menu's met werkplan, een voorraadkast van negentien
> ingrediënten, acht technieken en acht registers, waaronder een op streek, een
> op hoofdingrediënt en een op bereidingstijd. Alles halal, alles metriek,
> standaard voor vier personen.

## Long (± 420 words, for the webshop's "over dit boek" and the press sheet)

> **Marokkaans koken is geen stijl maar een plaats.**
>
> Dat klinkt als een slogan, maar het is een praktische mededeling. Een tajine
> uit Fez wordt anders gekruid dan een tajine uit de Souss. De couscous van de
> vrijdag is een andere bereiding dan de couscous van een bruiloft. Het brood
> dat 's ochtends naar de gemeenschapsoven gaat, is het brood van die ochtend —
> niet van gisteren en niet van een pakje. *The Moroccan Kitchen* behandelt die
> verschillen als het onderwerp, niet als bijzaak.
>
> Tweehonderd recepten, verdeeld over vijftien hoofdstukken: ontbijt, brood,
> soepen, salades, kiptajines, vlees­tajines, vis, couscous, vegetarisch,
> streetfood, feestgerechten, ramadangerechten, gebak, nagerechten en dranken,
> en tot slot zes basisbereidingen — chermoula, smen, ras el hanout, ingemaakte
> citroen — die in de helft van het boek terugkomen en daar telkens naar worden
> doorverwezen.
>
> **De techniek staat erbij.** Elke stap zegt wat u doet, met welke
> ingrediënten, hoe lang, op welk vuur, en waaraan u ziet, ruikt of voelt dat u
> verder kunt. Bij elk recept staan twee tot vier dingen die een Marokkaanse kok
> wel weet en een kookboek zelden opschrijft, de meest gemaakte fout, en wat u
> kunt variëren — met het onderscheid erbij of die variatie traditioneel is of
> een vrijheid van de keuken.
>
> **Bruikbaar als naslagwerk.** Elf menu's met werkplan voor een vrijdagmiddag,
> een iftar, een Eid en een bruiloft. Een voorraadkast van negentien
> ingrediënten met wat u waar koopt en waarmee u het vervangt. Een
> gereedschapsgids, inclusief wat u in plaats van een tajine kunt gebruiken en
> waarom dat werkt. Acht technieken die het hele boek dragen. Een woordenlijst
> van zeventig Marokkaanse keukentermen met Arabisch schrift waar de spelling
> vaststaat. En acht registers: op recept, op Marokkaanse naam, op ingrediënt,
> op streek, op gelegenheid, op techniek, op dieetwens en op bereidingstijd —
> zodat u ook kunt zoeken met een halve kilo lamsvlees en veertig minuten in
> plaats van met een gerechtnaam.
>
> Alles halal. Alles metriek. Standaard voor vier personen, met de omrekening
> erbij waar een gerecht niet lineair opschaalt. Bij elk recept een geschatte
> voedingswaarde per portie en de wettelijk aangewezen allergenen.
>
> **Wat dit boek over zichzelf zegt**, zegt het in het boek zelf. De recepten
> zijn geschreven en redactioneel nagelopen; zij zijn niet in een testkeuken
> bereid. De voedingswaarden zijn berekende schattingen, geen laboratoriumwaarden.
> Waar een regionale herkomst niet vaststaat, staat dat er. Dat staat op de
> colofonpagina en in de inleiding, en het staat hier omdat het de verkoop
> aangaat.

---

## What this copy may never say

The linter enforces the first five. The rest is judgement.

| Never | Because |
|---|---|
| `getest in onze testkeuken`, `elk recept is getest` | No recipe has been cooked. |
| `bekroond`, `prijswinnend` | There are no awards. |
| `bestseller`, `al 10.000 exemplaren` | Nothing has been sold. |
| `4,8 van de 5`, any rating | There are no ratings. |
| `rijk geïllustreerd`, `honderden foto's` | 354 images are specified and 0 exist. |
| "traditioneel uit Fez" for a dish we hedge in the book | The book and the shop must agree. |
| "mijn grootmoeder leerde mij" | There is no such author. Rule 4. |
| "authentiek" as a guarantee rather than an aim | The subtitle already claims it once; twice is a boast. |

## Where the numbers come from

| Figure | Source | Live |
|---|---|---|
| 200 recipes | `content/recipe-index.yaml` | enforced by C01 |
| 15 chapters | the same | C02 |
| 730 pagina's, full edition | `quality-assurance/pagination-report.json` | measured |
| 11 menus, 70 glossary terms, 8 registers | `content/back/` | C29 |
| 19 pantry ingredients, 8 techniques | `content/introductions/` | — |
| 16 regions | `content/regions.yaml` | C28 |

A number in marketing copy that contradicts the build is a lint error, not a
typo. Three-digit page and recipe figures are checked against the pagination
report on every run.
