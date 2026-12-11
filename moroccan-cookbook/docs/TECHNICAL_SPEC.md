# Technical spec

## Pipeline

```
content/recipes/*.yaml ─┐
content/*.md (essays)   ├─► scripts/validation/validate.py ─► validation-report.json
content/menus/*.yaml    │         (23 checks; errors stop the build)
research/*.json         ┘
          │
          ├─► scripts/build/build.py ──► output/html/book.html   (Jinja2, one .sheet per page)
          │                          └─► output/data/recipes.json | .csv | nutrition.csv
          │
          ├─► scripts/export/pdf.mjs ──► premium / mobile / print PDFs   (Playwright + Chromium)
          └─► scripts/export/epub.py ─► output/epub/*.epub              (reflowable, own CSS)
```

Chromium is the renderer for PDF because it is the only engine in this
environment that supports the CSS this design needs (`columns`, `aspect-ratio`,
`text-wrap: balance`, variable-weight webfonts) *and* can emit PDF.

## Pagination

`build.py` emits a long HTML document of content blocks. `paginate.mjs` runs in
the page, measures, and distributes blocks into fixed `.sheet` boxes of exactly
200 × 260 mm. One `.sheet` becomes exactly one PDF page.

Why not let Chromium paginate: the book needs (a) exact page numbers, because
eight indexes and a table of contents cite them, (b) running heads that know
which chapter they are in, (c) a provable guarantee that no text is clipped. The
paginator gives all three — a block that does not fit is *moved*, never cut, and
a final pass asserts `scrollHeight <= clientHeight` on every sheet. A failure is
a build error with the sheet number, not a silent visual bug.

Block granularity, coarse to fine: recipe section → paragraph → list item →
single step. Steps are atomic: a step never splits across pages, because half a
step is useless at the stove.

## Recipe schema

One YAML file per recipe, `content/recipes/<id>-<slug>.yaml`.

```yaml
id: R053                      # permanent, matches recipe-index.yaml
slug: kiptajine-met-ingemaakte-citroen-en-olijven
chapter: tajine-kip
title_nl: "..."
name_darija: "..."
name_ar: "..."                # null if the spelling is not confident
region: "Fez"
region_confidence: high       # high | medium | low
difficulty: gemiddeld         # makkelijk | gemiddeld | uitdagend
servings: 4
times:                        # minutes, integers
  prep: 25
  cook: 75
  rest: 240                   # marinating / resting / proving; 0 if none
  rest_label: "marineren"     # what the rest actually is
intro: |                      # 60-120 words, validated
  ...
equipment:
  - item: "tajine van aardewerk"
    alt: "zware braadpan met deksel"       # optional but expected for traditional kit
    safety: "..."                           # optional
ingredients:
  - group: hoofdbestanddelen                # hoofdbestanddelen|marinade|saus|deeg|vulling|garnering|siroop
    items:
      - qty: "1,4"                           # Dutch decimal comma, as printed
        unit: kg                             # g|kg|ml|l|tl|el|stuk|bos|teen|snuf|naar smaak
        item: "hele kip"
        food: "hele kip"                     # optional: key into food-composition.json
        note: "in 8 stukken"                 # optional
        substitute: "4 kippenbouten"         # optional
        where: "..."                          # optional: where to buy it outside Morocco
steps:
  - do: "..."                 # imperative
    uses: ["kip", "olijfolie"] # substrings matching ingredient names; drives the
                               # "every ingredient is used" check
    time: "8-10 minuten"      # optional
    heat: "middellaag vuur"   # optional; or "180 °C"
    sense: "..."              # MANDATORY: what they see/smell/hear/feel
    done_when: "..."          # MANDATORY: the signal to continue
    mistake: "..."            # optional
chefs_secrets: ["...", "..."]            # 2-4
variations:
  - kind: regionaal           # regionaal|budget|vegetarisch|apparatuur|vervanging
    traditional: true
    text: "..."
serving: "..."
storage:
  fridge: "..."
  freezer: "..."
  reheat: "..."
  safety: "..."               # optional extra warning
allergens: [gluten, noten]    # cross-checked against ingredients by the validator
cross_refs: [R195, R197]      # recipes this one depends on (ras el hanout, etc.)
verification:
  research_verified: true
  editorially_reviewed: false
  kitchen_tested: false       # may only be set true from the kitchen-test log
  requires_human_verification: false
  open_questions: []
sources: [model-knowledge]    # ids from research/bibliography.json
images:
  hero: {id: "R053-hero", status: outstanding}
  steps: []                   # [{id, status, caption}]
```

Nutrition is **not** in the source file. It is computed at build time from the
`food` keys and written to `output/data/nutrition.csv` and into the rendered
page. A hand-written value would be unverifiable, so the schema does not allow one.

## Translations

`translations/<lang>/strings.yaml` holds the ~90 pieces of furniture (labels,
section headings, meta keys, boilerplate). `translations/<lang>/recipes/<id>.yaml`
holds per-recipe overrides of `title_nl`, `intro`, `steps[].do` and the rest. A
missing translation falls back to Dutch and is reported, so a partial edition
builds and tells you exactly what is still Dutch.

## Determinism

The build takes no input but the repository. No network, no clock in the output
except an explicit build date in the colophon, no random ordering. Two builds of
the same commit produce byte-identical HTML.
