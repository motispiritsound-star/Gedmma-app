# Extent: why this book is not 450–550 pages

The brief asks for two things that, measured, do not both hold:

- **the per-recipe format of §7** — identity, 60–120 word introduction, grouped
  ingredients with substitutions and sourcing, equipment with alternatives and
  safety, 6–15 steps each carrying action, time, heat, sensory cue, done-signal
  and common mistake, 2–4 chef's secrets, variations, serving, storage, nutrition
  and allergens; and
- **450–550 pages** for 200 recipes.

## The arithmetic

The mandated fields come to roughly 950–1,150 words of prose per recipe, plus
15–25 ingredient lines. Measured in the actual layout at 200 × 260 mm with a
164 × 222 mm text area and 9.5/13.2 pt body:

| | |
|---|---|
| Flow a full page carries | 222 mm |
| Flow the first page carries (76 mm image bleeds at the head) | 158 mm |
| Measured flow for recipe R053 (17 ingredients, 10 steps) | 702 mm |
| Pages for R053 | 4 |

Five pilot recipes — deliberately the five hardest in the book — render to
**20 pages, 4.0 pages each**. Simple recipes (a salad, a tea, a spice mix) run
to two. A realistic mix lands the book between **620 and 700 pages**, not 550.

To reach 500 pages at this trim, each recipe would have to fit 2.4 pages, i.e.
about 650 words including all apparatus. That is a third less than §7 asks for.

## What was done about it

Three things, in order of how much they bought:

1. **The chapter list moved onto the chapter opener.** A 12-item list on a page
   of its own filled 27 % of it. Merging them saved 15 pages and looks better.
2. **Layout density was tuned against measurements, not guesses.** Body from
   10/14.5 to 9.5/13.2 pt, steps from 30 mm to 22 mm each, back matter split
   into packable blocks and set two columns wide. This took the pilot from 903 mm
   of flow to 702 mm — a fifth of the book — with no content removed.
3. **A compact edition builds from the same sources.** `make compact` drops the
   per-step "valkuil" notes and the ingredient sourcing footer, and trims
   variations to two and secrets to three. Nothing factual is lost; the recipes
   are the same recipes.

## The decision, and who gets to make it

The full edition is the default, because the brief asked for that content and
because the extra apparatus is genuinely useful to a cook who has never made
Moroccan food. The page count is reported honestly rather than engineered down
by shrinking type to a size nobody can read at a stove.

If a publisher needs 550 pages, the compact variant alone does not get there —
see the measurement below. That is a commercial decision about paper and price,
so it is left as a build flag rather than taken here.
`quality-assurance/QA_REPORT.md` prints the measured extent of both editions.

## Measured at 200 recipes, body only

The numbers above were projected from five pilot recipes. With all 200 written,
the paginator was run over the whole book. Body only; front and back matter were
not yet built when these were taken.

| Edition | Sheets | Fill | Overflow | Blanks |
|---|---|---|---|---|
| full (`--variant full`) | **660** | 81 % | 0 | 0 |
| compact (`--variant compact`) | **639** | 80 % | 0 | 0 |

660 body pages for 200 recipes and 15 chapter openers is **3.23 pages per
recipe**, inside the 620–700 range projected from the pilots. The projection
held.

The compact variant saves **21 pages, about 3 %** — far less than the earlier
text implied. The reason is visible in the fill figures: dropping the per-step
"valkuil" notes and the sourcing footer removes text from the middle of a flow
that was already packing to 80 % of each sheet, so most of the saving is
absorbed as slack rather than released as pages (`loose` rises from 92 to 120).
A trim that actually reaches 550 pages has to change the page, not the content:
a smaller trim size, a narrower measure with two-column ingredients, or fewer
recipes. None of those is ours to decide.

## Measured for the whole book

With the front and back matter assembled, `make html` and `make compact` give
the figures a printer would quote on. Front matter is numbered in roman and is
not part of the arabic sequence.

| Edition | Total sheets | Front (roman) | Body | Back matter | Fill | Overflow | Blanks |
|---|---|---|---|---|---|---|---|
| full | **730** | 20 | 660 | 50 | 81 % | 0 | 0 |
| compact | **708** | 20 | 638 | 50 | 80 % | 0 | 0 |

Where the 70 pages outside the recipes go:

| | pages |
|---|---|
| Half title, title page, about this edition | 3 |
| Contents | 2 |
| Welcome, how to use the book | 4 |
| Pantry (19 items), equipment (12), techniques (8) | 9 |
| Notes on nutrition and on food safety | 2 |
| Eleven menus with work plans | 6 |
| Shopping and week planning | 2 |
| Glossary, 70 terms | 3 |
| **The eight registers** | **35** |
| Bibliography, acknowledgments, colophon | 4 |

The registers are the largest single item and the hardest to argue down: 2,321
entries across eight of them, of which the register on main ingredient alone is
784 entries over ten pages. They were already tightened once — six of the eight
set three columns rather than two, which took 44 pages to 35 — and cutting
further means dropping a register, which the brief asks for by name.

## The honest position

This is a **730-page book** in the full edition and a **708-page book** in the
compact one. The 450–550 figure in the brief is not reachable with the §7
content, the eight registers and the apparatus at this trim size, and nothing in
the source files has been quietly cut to pretend otherwise. A publisher who must
have 550 pages is choosing between a smaller trim, a denser page, fewer
registers, or fewer recipes; the sources build any of them, and the choice is
theirs.
