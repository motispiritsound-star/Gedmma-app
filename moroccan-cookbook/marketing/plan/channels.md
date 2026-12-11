# Sales channels

Four channels, as the brief asks: Shopify, Amazon KDP, Etsy and direct. One of
them has a hard technical problem with this particular book, and it is better to
find that now than after a cover has been designed to its template.

Nothing here was verified against a live platform. **No account was opened, no
specification page was read and no price was looked up** — the network in this
environment does not reach any of these services. Every platform limit below is
from general knowledge and is marked for confirmation. Confirm each one on the
platform's own page before committing.

## The constraint that decides the print strategy

**The full edition is 730 pages. The compact edition is 708.** Print-on-demand
platforms cap page counts, and colour interiors cap lowest.

| Platform | Believed cap | This book |
|---|---|---|
| KDP hardcover | about 550 pages | **over by roughly 180** |
| KDP paperback, premium colour | about 600 pages | **over by roughly 110** |
| KDP paperback, black ink | 776–828 pages | fits, but a mono cookbook |
| Offset, a real printer | no practical cap | fits |

**Confirm these four numbers before acting on them.** If they hold, then:

1. **Print-on-demand in colour is not available for this book as one volume.**
   Not a price problem, a specification problem.
2. The compact edition does not solve it. It saves 3 %, and about 20 % is
   needed.
3. The real options are: **two volumes** (recipes 1–100 and 101–200, or chapters
   1–8 and 9–15 — the chapter boundaries are clean and the registers would have
   to be rebuilt per volume); **offset printing** with a proper print run and the
   inventory risk that comes with it; **a mono paperback** for POD alongside a
   colour offset hardback; or **digital only** at launch.
4. A two-volume split is a build change, not a marketing decision. The paginator
   and the registers are driven from `content/recipe-index.yaml`, so it is
   feasible, but it needs the recipe-to-volume mapping and a second pass over
   the eight registers. Do not promise a two-volume edition before that work is
   scoped.

This is the single most consequential finding in the marketing package, and it
follows directly from the extent arithmetic in `docs/EXTENT.md`.

---

## Direct sales — **the recommended primary channel**

**Why first.** This book's advantage is its text and its honesty about what it
lacks. Both need room: the empty-frame explanation, the whole-recipe sample, the
honesty page. No marketplace gives you that room, and every marketplace
rewards the photography this project does not have.

| | |
|---|---|
| Margin | highest; payment processing only |
| Control | complete, including how the limitation is presented |
| Costs | a shop, a processor, VAT handling, fulfilment for print |
| Risk | all the traffic is yours to find |
| Ready today | the e-book files and the sample are built; nothing else is |

**What it needs:** the landing page in `copy/landing-page.md`, the sample
delivery in `plan/free-sample.md`, a processor, EU VAT handling for digital
goods (OSS), and a delivery mechanism that is not a public link — an e-book sold
from a static URL is an e-book being given away.

## Shopify — **the recommended implementation of direct**

| | |
|---|---|
| Fit | good. Digital downloads need an app; print needs stock or a POD integration |
| Costs | monthly plan plus a per-transaction fee. **Confirm current rates** |
| Strength | full control of the page, which is where this book wins |
| Watch | the Dutch fixed book price act applies to your own shop too, if it applies at all. See `plan/pricing.md` |

**Set-up order:** e-book first, print when a printer has quoted. Use the real
spreads as product images, with the reserved frames visible. Do not use stock
photography of Moroccan food as a product image; it is a licence problem and a
promise the book does not keep.

## Amazon KDP — **digital yes, print probably not**

| | |
|---|---|
| Kindle | plausible, with caveats below |
| Print | **blocked at 730 pages in colour**, if the caps above hold |
| Royalty | 70 % in the eligible price band for Kindle; 35 % outside it. **Confirm the band and the delivery fee** |
| Reach | the largest audience of any channel, and a Dutch-language cookbook competes less there |

**The Kindle caveat is real.** This EPUB is deliberately a designed book: eight
registers as internal links, Arabic script, four embedded typefaces, reserved
image areas. Kindle's conversion will keep the structure and flatten some of the
typography. Build a separate Kindle file rather than uploading the trade EPUB and
hoping; test it on a real device before publishing.

**Do not enrol in any exclusivity programme** while direct sales are the primary
channel. It forbids selling the same digital edition elsewhere, including your
own shop.

## Etsy — **a narrow, honest fit**

| | |
|---|---|
| Fit | weak for a 730-page reference cookbook; real for a small part of it |
| What works | a printable pack — the eleven menus with their work plans, the pantry guide, a set of recipe cards — as a cheap digital product that leads to the book |
| Costs | listing and transaction fees, plus payment processing. **Confirm** |
| Watch | the digital-download market there is crowded with resold and borrowed content; being demonstrably original is an advantage worth stating |

**What not to do:** do not list the whole book there as a pdf. It is the wrong
shelf, the margin is poor after fees, and a 27 MB pdf is a support burden.

## Recommended sequence

1. **Now, with what exists:** the free sample, the e-mail sequence, the landing
   page with visible empty frames, and a pre-order for the e-book. All of it is
   buildable from files already in `output/`.
2. **When the photography is delivered:** rebuild the PDFs and the EPUB — one
   `make all` — then open the Kindle edition and raise the price to the standard
   prices.
3. **When a printer has quoted:** decide between offset hardback, two-volume POD
   and mono paperback. Not before.
4. **Later, optional:** a printable menu pack on Etsy as a cheap entry product.

## What must be true before any of this sells

Everything in section 1 and section 9 of `quality-assurance/QA_REPORT.md`. A
channel plan is not permission to publish: rule 10 of `CLAUDE.md` holds, and the
photography and the kitchen testing are both still open.
