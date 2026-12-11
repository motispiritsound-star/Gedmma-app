# Instagram and Facebook — ten ads

## A decision about register, first

The book addresses the reader as *u*. These ads use *je*. That is deliberate:
*u* on Instagram reads as a bank, and the gap between a social register and a
book register is normal in Dutch publishing. The landing page, the e-mails and
the retail copy stay on *u*, so the reader crosses the line once, on the way in.
If the publisher prefers one register throughout, switch these ten to *u* and
lose a little warmth — do not switch the book to *je*.

## What can run today, and what cannot

Nine of the ten need photography that does not exist. Three can run now, because
their creative is the book itself — typography, a real spread, a real register
page — exported from `output/pdf/`.

| # | Angle | Creative | Can run now |
|---|---|---|---|
| 1 | The step that tells you what to look for | typographic, one step set in the book's faces | **yes** |
| 2 | The empty frames | a real spread with the reserved image area visible | **yes** |
| 3 | Search by time, not by name | the register on bereidingstijd, photographed as a page | **yes** |
| 4 | Msemen, folded | `R019-step-vouwen` | no |
| 5 | Sixteen regions | a map treatment over `motifs/zellige-emerald.svg` + one dish | no |
| 6 | Friday couscous | `R108-hero`, `R108-step-stomen` | no |
| 7 | Ramadan, the night before | `R028-hero` | no |
| 8 | The tagine you do not own | `R086-hero` + a cast-iron pan | no |
| 9 | Chebakia, in week two | `R169-hero`, `R169-step-honing` | no |
| 10 | One recipe, free | the recipe page as an image carousel | partly |

Image ids are from `assets/images/manifest.json`. All are `outstanding`.

---

## 1 — The step that tells you what to look for · *runs today*

**Objective** traffic to the sample · **Format** 4:5 single image, typographic

> **Hook**
> "Gaar laten worden."
>
> **Body**
> Dat staat in dit boek nergens.
>
> In plaats daarvan: *de ui is geslonken en glazig, de olie staat weer apart aan
> de rand, en de keuken ruikt naar gember in plaats van naar rauwe specerij.*
> Dat is hoe je weet dat je verder kunt.
>
> Tweehonderd Marokkaanse recepten, elke stap op die manier geschreven.
>
> **CTA** Tien recepten gratis lezen →

**Creative** The quoted step set in Cormorant Garamond over deep emerald, with
one saffron rule. No photograph. This is the single clearest thing the project
has to say and it needs no image at all.

## 2 — The empty frames · *runs today*

**Objective** pre-order interest · **Format** 1:1 carousel, 3 cards

> **Card 1** Dit kookboek is af. De foto's niet.
> **Card 2** [a real spread, reserved image area visible, brief printed in it]
> **Card 3** Je ziet precies waar de fotografie komt. En je leest nu al het hele
> recept. Daarom kost de pre-order minder.
>
> **Hook** Een kookboek dat toegeeft wat het nog niet heeft.
> **CTA** Bekijk de pre-order →

**Creative** A genuine page image from `output/pdf/moroccan-kitchen-premium.pdf`.
Nothing is staged and nothing is implied. This ad is only honest while the
pre-order framing in `plan/launch-campaign.md` is actually in place; if the book
ships with photography, retire it.

## 3 — Search by time, not by name · *runs today*

**Objective** traffic · **Format** 4:5 single image

> **Hook** Een halve kilo lamsvlees en veertig minuten. Wat nu?
>
> **Body**
> Dit boek heeft acht registers. Eén ervan is op bereidingstijd, één op
> hoofdingrediënt, één op streek. Je zoekt dus niet op een naam die je nog niet
> kent.
>
> **CTA** Kijk in het boek →

**Creative** The register page on bereidingstijd as a page image. Dutch cookbook
buyers understand a good index immediately; this is a rational ad for a rational
objection.

## 4 — Msemen, folded

**Objective** reach · **Format** 9:16 Reel, 12 s, silent-friendly

> **On-screen** Dit is één laag. Er komen er negen.
> **Body** Msemen vouw je twee keer, met olie en griesmeel tussen de lagen, en
> het boek zegt bij elke vouw hoe dun het deeg moet zijn voordat je verder gaat
> — niet 'dun', maar: je ziet het aanrecht erdoor.
> **CTA** Het recept staat in de gratis voorproef →

**Creative** `R019-step-vouwen`, the folding, shot from directly above. R019 is
plain msemen and has three step images specified; the stuffed version is R021.
Needs photography.

## 5 — Sixteen regions

**Objective** reach · **Format** 1:1 single image

> **Hook** "Marokkaans" is geen keuken. Het zijn zestien keukens.
> **Body** Een tajine uit Fez wordt anders gekruid dan een tajine uit de Souss.
> Dit boek zet bij elk recept de streek — en waar die niet vaststaat, zegt het
> dat gewoon.
> **CTA** Zie de zestien streken →

**Creative** A restrained map treatment on the zellige motif, one dish in the
corner. The claim is carried by `content/regions.yaml`, so it is safe — but see
the caution on Alternative 3 in `copy/titles.md` before leaning harder on
region than this.

## 6 — Friday couscous

**Objective** conversion · **Format** 4:5

> **Hook** Drie keer stomen. Niet één keer.
> **Body** Couscous met zeven groenten is geen pakje en geen bijgerecht. Het is
> een bereiding van ruim twee uur met drie stoombeurten, en tussen elke beurt
> gebeurt iets anders met de korrel. Het hele recept staat in de gratis
> voorproef.
> **CTA** Download de voorproef →

**Creative** `R108-hero`, the mound with the broth poured at the table, or
`R108-step-stomen` for the second steaming.

## 7 — Ramadan, the night before

**Objective** conversion, seasonal · **Format** 9:16 story

> **Hook** De harira van morgen begint vanavond.
> **Body** Twaalf ramadanrecepten, met een iftarmenu en een werkplan dat
> begint bij wat je de avond ervoor doet — te beginnen bij de tadouira, het
> bindsel dat een nacht mag staan.
> **CTA** Bekijk het ramadanmenu →

**Creative** `R028-hero`, or `R028-step-tadouira` for the night-before angle.
Run in the four weeks before Ramadan; the dates are in `plan/content-calendar.md`.

## 8 — The tagine you do not own

**Objective** objection handling · **Format** 1:1

> **Hook** Geen tajine? Dat hoeft ook niet.
> **Body** Het boek zegt bij elk gerecht wat je in plaats daarvan gebruikt —
> een brede pan met een deksel dat de damp laat ontsnappen, en waarom dat werkt.
> Tweeëntwintig vleestajines, allemaal zo geschreven.
> **CTA** Lees de gereedschapsgids →

**Creative** `R086-hero` beside the substitute pan the equipment guide names.
Check the wording against `content/introductions/equipment.yaml` before it runs:
the ad may not promise a substitution the book does not make.

## 9 — Chebakia, in week two

**Objective** reach, seasonal · **Format** 9:16 Reel

> **Hook** Dit gebak maak je weken voor je het eet.
> **Body** Chebakia wordt gesneden, gevouwen, gefrituurd, in honing gedrenkt en
> dan bewaard. Het recept zegt hoe lang, waarin, en waaraan je ziet dat de honing
> op temperatuur is.
> **CTA** Het recept →

**Creative** `R169-hero`, plus `R169-step-vouwen` or `R169-step-honing` in
close-up.

## 10 — One recipe, free

**Objective** e-mail capture · **Format** 1:1 carousel, 5 cards

> **Card 1** Eén heel recept. Niet een fragment.
> **Cards 2–4** [the actual recipe page, in three crops: ingredients, steps, chef's secrets]
> **Card 5** Nog negen. Gratis, als pdf.
> **CTA** Stuur me de tien recepten →

**Creative** Page images of R053 from the real build. Runs today with the
reserved image area visible; runs better once `R053-hero` exists.

---

## Rules for anyone writing ad number eleven

1. No claim about sales, ratings, awards or kitchen testing. The linter fails
   the build, and the claim would be false.
2. No photograph that is not in `assets/images/manifest.json` with a cleared
   right. Stock imagery of "Moroccan food" is a licence problem and usually not
   Moroccan food.
3. Where an ad shows a generated image, it must be disclosed as such. Rule 9.
4. A regional claim in an ad may not be stronger than the recipe's
   `region_confidence`. The book hedges; the ad does not get to stop hedging.
5. The sample is the offer. A cookbook with no photography sells on its text, so
   every ad should end at the text.
