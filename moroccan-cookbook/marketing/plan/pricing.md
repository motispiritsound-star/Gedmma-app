# Pricing

Every figure below is an assumption, and each one is labelled with what it rests
on. **No print quote was obtained, no payment processor was contacted, no
competitor price was looked up and no market research was run** — none of that
was possible in this environment. What follows is a defensible starting
structure and, more usefully, the list of things that must be checked before a
price goes live.

The amounts here are canonical: `scripts/validation/lint_marketing.py` rejects
any amount in the marketing package that is not in this table.

## The prices

| Edition | Price | Pre-order |
|---|---|---|
| E-book (epub + pdf, both files) | € 24,50 | € 19,50 |
| Hardback, 206 × 266 mm | € 44,50 | € 37,50 |
| Hardback + e-book bundle | € 54,50 | — |
| Ten-recipe sample | free | — |

## What each price assumes

### E-book at € 24,50

- **Assumption:** a Dutch-language cookbook e-book of this extent sits in the
  € 15–30 band. Not measured. Check ten comparable Dutch cookbook e-books before
  committing.
- **Assumption:** the buyer gets both files. The epub is a genuine reflowable
  edition rather than a converted pdf, which is worth saying on the page and is
  true (`output/epub/moroccan-kitchen-nl.epub`, 239 documents, every register
  linked).
- **Assumption:** 9 % Dutch VAT applies to e-books as well as printed books.
  This has been the case since 2020, but a rate is exactly the kind of fact that
  moves. **Confirm with the Belastingdienst**, and confirm the rule for
  cross-border EU sales, where the buyer's rate applies above the OSS threshold.
- **Consequence of no photography:** at launch this file has 354 empty image
  frames. € 24,50 is a price for a finished book. Either the photography lands
  first, or the pre-order price is the launch price and the difference is
  explained, not hidden.

### Hardback at € 44,50

- **Assumption, and the weakest one here:** that a 730-page, 206 × 266 mm,
  full-colour hardback can be manufactured at a unit cost that supports € 44,50
  with a workable margin. **This has not been quoted and may well be false.** A
  book of this extent in colour is an expensive object; the unit cost could
  plausibly be half the retail price before any shipping.
- **Action:** get three quotes at 500, 1 000 and 2 500 copies, for the full
  edition at 730 pages and the compact edition at 708. Then re-price. If the
  quote does not support the margin, the choices are a higher price, a smaller
  trim, the compact edition, mono interior, or two volumes.
- **Assumption:** 9 % VAT, and the Dutch fixed book price act applies. For a
  Dutch-language printed book the publisher must set one retail price that
  retailers have to honour, for a defined period. It does not apply to e-books.
  **This needs confirmation from the Commissariaat voor de Media or counsel**
  before a printed price is announced, because it changes what a launch discount
  may legally be.
- Shipping is not in the price. A 730-page hardback is heavy; weigh a dummy
  before promising free shipping on anything.

### Bundle at € 54,50

- € 10 over the hardback alone, which is the e-book at 40 % — enough to feel
  like the obvious choice without devaluing the e-book.
- **Assumption:** bundling is allowed under the fixed book price rules. Same
  confirmation as above.

### Pre-order at € 19,50 and € 37,50

- Roughly 20 % and 16 % off. The discount is not a tactic here, it is payment
  for a real limitation: the buyer is getting a book whose photography is not
  made.
- **This only works if the limitation is stated on the page.** The honesty
  section of the landing page and ad 2 do that. A pre-order discount offered
  without the explanation is a straightforward misrepresentation.
- **Assumption:** the fixed book price act permits a pre-publication price for
  the printed edition. **Confirm.** If it does not, run the pre-order on the
  e-book only.

## What is deliberately not here

- **No "van € 59,50 voor € 44,50".** There is no € 59,50. An invented
  anchor price is a lie about a price, and the linter cannot catch it because it
  cannot know the intent — so it is written down here instead.
- **No launch-week countdown on the printed edition** until the fixed book price
  question is answered.
- **No tiered "premium" edition.** There is one book in two formats plus a
  compact variant that exists for cost reasons. Inventing a collector's tier
  before a single copy is printed is theatre.

## Margin, honestly

| | E-book | Hardback |
|---|---|---|
| Retail | € 24,50 | € 44,50 |
| VAT at 9 % | − € 2,02 | − € 3,67 |
| Platform or processor | − 3 % to − 30 % | − 3 % to − 15 % |
| Unit manufacturing | — | **unknown** |
| Fulfilment | — | **unknown** |
| **Net** | roughly € 15–21 | **cannot be stated** |

The e-book line is arithmetic. The hardback line is not, and it will not be
until a printer answers. Anyone building a revenue projection on this page
should use the e-book row and leave the hardback blank.

## The costs this project has not paid

Pricing without these is pricing in the dark. None has been incurred: the brief
forbids incurring costs without authorisation, and nothing here was authorised.

| Cost | Why it is needed | Rough order |
|---|---|---|
| Food photography, 354 images | sign-off item 1; the book cannot ship without it | the largest line by far |
| Test kitchen, 200 recipes | sign-off item 2 | substantial |
| Culinary consultancy | sign-off item 3, and the regional attributions | moderate |
| Dutch copy-edit, ± 200 000 words | sign-off item 4 | moderate |
| Dietitian review | sign-off item 5 | small |
| Food-safety review of 5 recipes | sign-off items 6 and 7 | small |
| Legal: title clearance, fixed book price advice | `RIGHTS_REGISTER.md` | small |
| ISBN, printing, distribution | — | per the quotes above |

Deliberately given as orders of magnitude rather than amounts. Invented euro
figures for work nobody has quoted would be worse than a blank.

## Review triggers

Re-price when any of these changes: a print quote arrives; the photography is
delivered; the page count moves by more than 5 % (the pagination report is the
source); the VAT rate or the fixed book price position changes; or the first
hundred sales show a conversion rate the € 24,50 assumption cannot support.
