# Landing page

One page, Dutch, for the direct-sales channel. Copy is final; every image slot
is named by its manifest id and **none of them exists yet**, so this page cannot
be published as written. What a designer may do today is build it with the
reserved slots visible, exactly as the book does.

Structure is top to bottom in the order a visitor meets it. The right-hand
column says what the slot needs.

---

## 1. Hero

| | |
|---|---|
| Image | the cover artwork, briefed in `assets/image-prompts/COVER.md`. 1600 × 2080, shown at 2:3. **Does not exist.** It has no manifest entry because the manifest tracks the book's interior; the cover sits in the rights register instead. |
| Background | `motifs/zellige-emerald.svg`, 6 % opacity, already in the repo |

> # The Moroccan Kitchen
> ## Tweehonderd authentieke recepten uit het hart van Marokko
>
> Marokkaans koken is geen stijl maar een plaats. Dit boek brengt tweehonderd
> gerechten bijeen uit zestien Marokkaanse streken — en zet bij elke stap wat u
> doet, hoe lang, op welk vuur, en waaraan u ziet dat u verder kunt.
>
> **[ Download tien recepten gratis ]**  **[ Bekijk het boek — vanaf € 24,50 ]**

*Two buttons, the sample first. A cookbook with no photography has to earn the
sale with its text, and the sample is the text.*

## 2. The promise, in three lines

| | |
|---|---|
| Images | three, 1:1: `R019-hero` (msemen), `R086-hero` (vleestajine met witte bonen), `R169-hero` (chebakia). **Outstanding.** |

> **Geen 'gaar laten worden'.**
> Elke stap noemt de tijd, het vuur en het teken waaraan u het ziet: de ui die
> is gaan slinken, de geur die net omslaat, het belletjespatroon waarop een
> baghrir wordt omgedraaid.
>
> **Zestien streken, geen algemeen Marokko.**
> Een tajine uit Fez is niet die uit de Souss. Staat de herkomst niet vast, dan
> staat dat er ook.
>
> **Gemaakt om in te zoeken.**
> Acht registers, waaronder op streek, op hoofdingrediënt en op bereidingstijd —
> voor als u een halve kilo lamsvlees hebt en veertig minuten.

## 3. Look inside

| | |
|---|---|
| Images | four spreads exported from the real build: a recipe spread, a chapter opener, the menu pages, the register on ingredient. Available **now** from `output/pdf/` as page images, with the reserved image areas visible. |

> ### Zo ziet het eruit
>
> Vier spreads uit het boek zelf. De gereserveerde beeldvlakken zijn nog leeg:
> de fotografie is niet gemaakt, en u ziet precies waar zij komt te staan.

*This section is the honesty policy doing marketing work. A visitor who sees the
empty frames and the finished typography knows exactly what they are buying, and
the pre-order framing in `plan/launch-campaign.md` depends on it.*

## 4. What is in it

> ### Vijftien hoofdstukken, tweehonderd recepten
>
> | | |
> |---|---|
> | Ontbijt | 12 |
> | Brood | 15 |
> | Soepen | 10 |
> | Salades en voorgerechten | 15 |
> | Kiptajines | 18 |
> | Vleestajines | 22 |
> | Vis en zeevruchten | 15 |
> | Couscous | 12 |
> | Vegetarisch | 15 |
> | Streetfood | 12 |
> | Feestgerechten | 10 |
> | Ramadan | 12 |
> | Gebak | 18 |
> | Nagerechten en dranken | 8 |
> | Basisbereidingen | 6 |
>
> Daarnaast: elf menu's met werkplan — van een doordeweekse avond tot een
> bruiloft — een voorraadkast van negentien ingrediënten, een gereedschapsgids,
> acht technieken, een woordenlijst van zeventig Marokkaanse keukentermen en
> acht registers. 730 pagina's.

*The chapter table is generated from `content/recipe-index.yaml`; do not retype
it. Check C02 fails the build if a count drifts, and the lint fails if this page
disagrees.*

## 5. One whole recipe, on the page

| | |
|---|---|
| Content | R053 *Kiptajine met ingemaakte citroen en olijven*, rendered from `output/data/recipes.json` |
| Image | `R053-hero`. **Outstanding** — the slot shows the brief, as in the book. |

> ### Lees eerst een recept
>
> Niet een fragment. Eén volledig recept, precies zoals het in het boek staat:
> de inleiding, de ingrediënten per groep, het gereedschap, elke stap met tijd
> en teken, de kooksgeheimen, de varianten, het bewaaradvies en de geschatte
> voedingswaarde.

*The strongest asset this project has is the inside of a recipe. Put it on the
page rather than describing it.*

## 6. The sample

> ### Tien recepten, gratis
>
> Tien volledige recepten uit tien hoofdstukken, als pdf. Het dagelijkse brood,
> de harira die de ramadan opent, de kiptajine met ingemaakte citroen, de
> couscous met zeven groenten die drie stoombeurten vraagt, en de chermoula die
> onder de helft van de visgerechten ligt. Twee ervan zijn uitdagend. Dat is met
> opzet.
>
> **[ E-mailadres ]  [ Stuur de pdf ]**
>
> Eén e-mail met de pdf, daarna hoogstens een bericht per maand. Afmelden met
> één klik.

*The file exists: `output/preview/moroccan-kitchen-preview.pdf`, 39 pages,
2.5 MB. See `plan/free-sample.md`.*

## 7. Editions and price

> ### Twee uitvoeringen
>
> | | | |
> |---|---|---|
> | **E-book** | epub en pdf, beide bestanden | € 24,50 |
> | **Gebonden** | 206 × 266 mm, leeslint | € 44,50 |
>
> De epub is geen omgezette pdf: het is een eigen, meelopende uitgave die zich
> aanpast aan uw schermgrootte, met alle registers als links.
>
> Prijzen zijn voorlopig. Zie `plan/pricing.md`.

## 8. Who this is for, and who it is not for

> ### Dit boek is voor u als…
>
> - u Marokkaans eten kent en het thuis wilt kunnen maken zoals het hoort;
> - u genoeg hebt van recepten die 'gaar laten worden' zeggen;
> - u wilt weten *waarom* een stap zo gaat, niet alleen dat hij zo gaat;
> - u halal kookt en niet elke keer wilt controleren of een recept dat respecteert.
>
> ### En niet als…
>
> - u zoekt naar twintig minuten per gerecht; een deel van dit boek vraagt een
>   middag, en dat staat er eerlijk bij;
> - u een boek wilt om naar te kijken. Dit is een boek om in te koken.

*The second list is not modesty. It cuts returns, and it is the only honest
answer to a book that cannot show photographs yet.*

## 9. Honesty, in the open

> ### Wat dit boek over zichzelf zegt
>
> - De recepten zijn geschreven en redactioneel nagelopen. Zij zijn **niet in
>   een testkeuken bereid**, en dat staat ook in het boek.
> - De voedingswaarden zijn **berekende schattingen** uit een algemene
>   voedingsmiddelentabel, geen laboratoriumwaarden.
> - Waar een regionale herkomst niet vaststaat, zegt het boek dat.
> - De fotografie is nog niet gemaakt. U ziet op deze pagina waar zij komt.
> - Bewaartijden en temperaturen komen uit erkende voedselveiligheidsbronnen,
>   met de bron erbij.
>
> [ Lees de volledige verantwoording ]

*Links to a public page built from `docs/HONESTY_POLICY.md`. Most cookbook
landing pages have nothing like this. It is a differentiator, and it is also
simply true.*

## 10. Footer

> Vragen over een recept, een streek of een naam? Schrijf ons. Correcties worden
> in de volgende druk opgenomen, met dank.

*An invitation to correct the book is the right close for a manuscript that
carries 140 open questions, and it turns the weakest part of the project into
the beginning of a mailing list.*

---

## Build notes

- Every price, page count and recipe count on this page is checked by
  `scripts/validation/lint_marketing.py`. Do not hand-edit a figure.
- Fonts: the page should use the book's own faces — Cormorant Garamond for
  display, Inter for interface. Both are SIL OFL and the licences are vendored
  in `assets/fonts/licenses/`, so web use is already clear.
- Nine image slots are outstanding on this page. They are the same nine assets
  the launch needs first; the priority order is in `plan/launch-campaign.md`.
- No testimonial section. There is nothing true to put in one yet, and an empty
  carousel is worse than no carousel.
