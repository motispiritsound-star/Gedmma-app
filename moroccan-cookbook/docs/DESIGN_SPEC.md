# Design spec

## The idea

A Moroccan riad, not a Moroccan souvenir shop. The visual language comes from
architecture and craft — zellige geometry, the horseshoe arch, the proportions of
a tiled courtyard — rather than from camels, lanterns and ornamental borders
around everything. Restraint is what makes it read as expensive: generous
margins, one ornament per page at most, colour used in large calm fields rather
than sprinkled.

Every ornament in `assets/illustrations/` was generated from geometry by
`scripts/build/make_motifs.py`. The eight-pointed *khatem* is two superimposed
squares; the rosette is two sixteen-point stars offset by half a step. These are
centuries-old Moroccan constructions, drawn from trigonometry, not traced from
anyone's artwork.

## Palette

| Token | Hex | Where |
|---|---|---|
| `--emerald` | `#0F4D3A` | Chapter openers, labels, rules, the spine |
| `--emerald-deep` | `#0A3327` | Cover ground, chapter-opener gradient foot |
| `--terracotta` | `#B5542F` | Step numerals, accents, "niet traditioneel" tags |
| `--saffron` | `#D99A2B` | Hairlines, ornaments, folio rules, the one bright note |
| `--ivory` | `#F7F1E3` | Page ground. Never pure white — white reads as a printout |
| `--sand` | `#E3D5BC` | Ingredient panels, table zebra, image placeholders |
| `--walnut` | `#3B2A1E` | Headings on ivory |
| `--ink` | `#2A1F17` | Body text. Warm near-black, never `#000` |
| `--ink-soft` | `#6B5947` | Secondary text, sense cues, captions |

Contrast: `--ink` on `--ivory` is 13.4:1; `--ink-soft` on `--ivory` 6.1:1;
`--ivory` on `--emerald` 9.2:1. All above WCAG AA for body text, which matters
for the EPUB and the mobile PDF as much as for print.

## Typography

| Role | Face | Size / leading |
|---|---|---|
| Chapter numeral | Cormorant Garamond 300 | 72 pt |
| Chapter title | Cormorant Garamond 500 | 44 / 48 pt |
| Recipe title | Cormorant Garamond 600 | 30 / 33 pt |
| Darija eyebrow | Inter 600, 0.18 em tracking, caps | 8 pt |
| Arabic name | Amiri 400, RTL | 19 pt |
| Section label | Inter 600, 0.14 em tracking, caps | 8.5 pt |
| Cultural intro | EB Garamond 400 italic | 10.5 / 15.5 pt |
| Body and steps | EB Garamond 400 | 10 / 14.5 pt |
| Step numeral | Cormorant Garamond 500 | 22 pt |
| Ingredient line | EB Garamond 400 | 9.5 / 13.4 pt |
| Sense cue | EB Garamond 400 italic | 9 / 13 pt |
| Meta, nutrition, folio | Inter 400/500 | 7.5–8 pt |

Four families, all SIL OFL. Cormorant for display because its high-contrast
Garamond forms carry a title at 30 pt without shouting; EB Garamond for text
because it is a text face and sets Dutch — with its `ij`, `ĳ` and long compounds —
without the awkward spacing a display face produces at 10 pt. Inter for anything
that must be read at a glance rather than read: times, weights, labels. Amiri
for Arabic, set RTL with `direction: rtl; unicode-bidi: isolate`.

## Grid

Trim 200 × 260 mm. Margins: head 18 mm, foot 20 mm, inner 20 mm, outer 16 mm —
mirrored, so the gutter always gets the extra 4 mm. Live area 164 × 222 mm.
Baseline grid 4.9 mm (14 pt), which is the body leading, so every block lands on
it. Twelve columns of 11.8 mm with 4 mm gutters; ingredients take 5, steps take 7.

## The recipe opening

**Page one.** Image bleeds full width at the head, 200 × 112 mm, with a 1 pt
saffron hairline under it. Then: recipe number and Darija name as an eyebrow;
the Dutch title; the Arabic name right-aligned on the same baseline block;
a meta row of six small units (difficulty, prep, cook, rest, total, servings);
the cultural introduction in italic; the ingredient panel on sand, grouped, with
a terracotta corner mark.

**Page two.** Steps, each with its numeral hanging in the outer margin, the
instruction in body, and the sense cue and done-when as one indented italic line
beneath. Then *Geheimen van de kok* in an emerald-tinted box; then serving,
variations and storage in two columns; then the nutrition strip and allergen line
flush to the foot.

Complex recipes (laminated doughs, warqa, pastilla, couscous, chebakia) run to a
third or fourth page and get a step-image strip. That is designed, not overflow.

## Chapter openers

Full-bleed emerald, a sixteen-point rosette in saffron at 28 % opacity bled off
the outer corner, the chapter numeral in ivory, the title beneath, and a
single-sentence standfirst. Verso facing it carries the chapter's recipe list.

## Covers

Three concepts in `output/covers/`, all built by `scripts/export/covers.py`:

1. **Zellige** — emerald ground, a single large khatem rosette in saffron, title
   in ivory Cormorant. Architectural, calm, reads at thumbnail size.
2. **Tagine** — warm ivory ground, the horseshoe arch as a frame holding a
   reserved image area for a hero photograph, terracotta title.
3. **Table** — full-bleed reserved image area with an emerald band across the
   foot carrying the title. The most conventional and the most commercial.

All three reserve their photographic area as a visible placeholder. None is
finished art, because there is no photograph to put in it.

## Mobile and EPUB

The mobile PDF is not the premium PDF scaled down: it is rebuilt at 128 × 180 mm
with the ingredient panel full-width, the meta row wrapped to two lines, and body
at 9.5/14 pt, which holds up on a phone. The EPUB has its own stylesheet, is
reflowable, uses `em` throughout, and drops the paginated furniture entirely —
no folios, no running heads, no fixed image boxes. Arabic in the EPUB keeps its
own `lang="ar" dir="rtl"` spans so a reader's own Arabic font can take over.
