# Search and metadata

Dutch-first, because the edition is Dutch. The English, French and German lines
are furniture for later editions and are marked as such: the source files carry
translated furniture only, not translated recipes, so no English landing page
may be published from this package.

## Meta description (155 characters, Dutch)

> Tweehonderd Marokkaanse recepten uit zestien streken, met de techniek erbij.
> Brood, tajines, couscous, gebak. Halal, metriek, voor vier personen.

*152 characters. Fits Google's Dutch truncation with room for a brand suffix.*

## Title tag

> The Moroccan Kitchen — 200 authentieke Marokkaanse recepten

*58 characters.*

## Open Graph

| Property | Value |
|---|---|
| `og:title` | The Moroccan Kitchen — 200 authentieke Marokkaanse recepten |
| `og:description` | Tweehonderd recepten uit zestien Marokkaanse streken, elk met de techniek erbij. Halal, metriek, standaard voor vier personen. |
| `og:type` | `book` |
| `og:image` | **not available.** Needs the cover artwork briefed in `assets/image-prompts/COVER.md`. A 1200 × 630 crop of the cover, not of a dish. |
| `og:locale` | `nl_NL` |
| `book:isbn` | **none.** No ISBN has been registered. Omit the property; do not invent one. |

## Keyword clusters

Grouped by what the searcher is actually doing. Dutch search volume was not
measured — no keyword tool was available here — so these are reasoned clusters,
not ranked terms. Treat the order inside each group as a hypothesis to test.

**1. The dish by name.** `marokkaanse tajine recept`, `couscous met zeven
groenten`, `harira recept`, `msemen maken`, `pastilla recept`, `chebakia`,
`baghrir`, `rfissa`, `kaab el ghazal`, `zaalouk`, `briouats`, `mechoui`.
The long tail that actually converts. Each maps to a recipe in the book, which
means each can have its own content page that links to the sample.

**2. The technique.** `tajine zonder tajine`, `couscous stomen hoe lang`,
`warqa zelf maken`, `smen maken`, `ingemaakte citroen recept`,
`ras el hanout zelf mengen`. Higher intent, lower volume, almost no competition
in Dutch.

**3. The occasion.** `iftar menu`, `ramadan recepten marokkaans`,
`eid al-adha gerechten`, `marokkaans menu voor gasten`, `marokkaanse bruiloft
eten`. Seasonal, and the book has a chapter and four menus for it.

**4. The constraint.** `marokkaans vegetarisch`, `marokkaans glutenvrij`,
`halal kookboek nederlands`, `marokkaans recept 30 minuten`. The dietary and
time registers answer these directly, which is a content advantage worth using.

**5. The book.** `marokkaans kookboek`, `marokkaans kookboek nederlands`,
`beste marokkaanse kookboek`, `marokkaans kookboek cadeau`. Highest competition,
lowest reward. Do not build the launch on this cluster.

## Structured data

Use `Book` on the product page and `Recipe` on each free recipe page. `Recipe`
is where a cookbook earns its traffic, and it is also where this project has to
be careful:

- `recipeYield`, `prepTime`, `cookTime`, `totalTime`, `recipeIngredient`,
  `recipeInstructions` — all available per recipe in `output/data/recipes.json`.
- `nutrition` — available, and it must carry the Dutch disclaimer sentence in
  the visible copy next to it. Google renders nutrition without context; the
  page must supply the context.
- `aggregateRating` — **omit.** There are no ratings. A rating property with
  invented values is both a lint failure here and a structured-data violation
  there.
- `image` — required by Google for a rich result and **not available**. Until
  the photography exists, the recipe pages will not qualify for a rich result.
  That is a real consequence of sign-off item 1 and it belongs in the launch
  plan, not in a footnote.
- `author` — the publisher's own name. Do not invent a person.

## Later editions

| Locale | Status |
|---|---|
| `nl_NL` | the edition |
| `en`, `fr`, `de`, `ar` | furniture translated in `translations/`; no recipe text. Not publishable, not indexable, no landing page. |

The Arabic furniture is right-to-left and correctly shaped in the build, which
is a readiness claim about typesetting and nothing more.
