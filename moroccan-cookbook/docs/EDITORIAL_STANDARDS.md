# Editorial standards

The reader should feel that an experienced Moroccan cook is standing next to
them. Warm, precise, never chatty, never mystical, never padded.

## Voice

- Address the reader as **u**. Dutch cookbooks for a broad adult audience use
  `u`; it reads as respectful rather than distant, and it suits a book meant to
  be given as a gift.
- Present tense, active, imperative in steps: "Verhit de olie", not "De olie moet
  worden verhit".
- Explain the *why* once per technique, not every time. A reader who has made
  three tagines does not need to be told again what a tagine lid does.
- No filler openings. Never "Dit heerlijke gerecht is een echte klassieker".
  Never "In Marokko is eten meer dan eten". If a sentence could open any recipe
  in the book, delete it.
- Dutch, not translated English. `sudderen` not `simmeren`. `laat slinken` not
  `laat reduceren` where plain Dutch exists. Foreign terms in italics on first
  use, then roman.

## Spelling and conventions

| Thing | Convention | Example |
|---|---|---|
| Decimals | Dutch comma | `1,5 kg` |
| Thousands | Dutch dot | `1.200 ml` |
| Temperature | `°C`, hard space before | `180 °C` |
| Ranges | en dash, no spaces | `8–10 minuten` |
| Quantity + unit | hard space | `250 g` |
| Spoons | `tl` (theelöffel), `el` (eetlepel) | `1 tl komijn` |
| Oven | always say convection or not | `180 °C (hetelucht 160 °C)` |
| Darija | italic, Latin transliteration | *hamd marqad* |
| Arabic | Amiri, RTL, only if verified | الحامض المرقد |

## The recipe, field by field

**`intro` (60–120 words).** What makes the dish what it is, when it is eaten, and
what it means in a Moroccan household. One concrete, checkable cultural fact
beats three warm generalities. Regional variation only if it is real. Never a
first-person memory. Validator enforces the word count.

**`ingredients`.** Grouped (`hoofdbestanddelen`, `marinade`, `saus`, `deeg`,
`vulling`, `garnering`). Each: `qty`, `unit`, `item`, optional `note`. Weights in
g/kg, volumes in ml/l, spoons only for spices and small volumes. "Een handvol"
is banned except for fresh herbs, where it is honest. Every uncommon item gets a
`substitute` and a `where_to_buy` key the book renders as a margin note.

**`equipment`.** Every pan actually needed. Traditional item → modern
alternative, always. Safety note where the equipment warrants it (pressure
cooker, deep fat, clay tagine on direct heat, couscoussier steam).

**`steps` (6–15).** Each step is one object:
```yaml
- do: "What the reader does, in the imperative."
  uses: [ingredient keys this step consumes]
  time: "8–10 minuten"
  heat: "middellaag vuur"      # or "180 °C"
  sense: "What they should see, smell, hear or feel."
  done_when: "The signal to move on."
  mistake: "Optional: the common error and its consequence."
```
`sense` and `done_when` are mandatory on every step. "Gaar koken" alone fails
validation. For dough: kneading, hydration, elasticity, resting, thickness,
shaping. For couscous: every steaming, the rests, the hand-rolling. For tagines:
layering order, heat management, moisture, reduction. For meat and fish: the
safety point, at the step where it matters.

**`chefs_secrets` (2–4).** Practical and specific. "Voeg het zout pas na het
weken toe, anders blijven de bonen hard" — not "gebruik verse kruiden".

**`variations`.** Regional (real ones only), budget, vegetarian, modern
equipment, and substitutions for cooks outside Morocco. Anything not traditional
is labelled `niet traditioneel` in the rendered output, automatically.

**`serving`.** How it reaches the table, what goes with it, whether it is eaten
from a shared dish, how to present it.

**`storage`.** Fridge, freezer, reheating — each with a figure traceable to
`research/food-safety.json`.

**`nutrition`.** Generated. Never hand-written.

**`allergens`.** From a fixed list, derived from ingredients by the validator and
then reviewed: `gluten`, `noten`, `pinda`, `sesam`, `melk`, `ei`, `vis`,
`schaaldieren`, `weekdieren`, `sulfiet`, `lupine`, `mosterd`, `selderij`, `soja`.
Cross-contamination noted where frying oil or shared equipment matters.

## Halal

All 200 recipes are halal: no pork, no alcohol, no non-halal gelatine, no
non-halal rennet. Where a classic European technique would use wine or bacon,
the book does not offer it as a variation. `vanille-extract` is specified as
alcohol-free. Smen and lben are dairy ferments and are fine.

## Repetition control

With 200 recipes the real editorial risk is self-similarity. Enforced:

- No two intros may share an opening clause. `validate.py` checks the first six
  words of every intro for collisions.
- A phrase bank of banned AI-isms lives in `quality-assurance/banned-phrases.txt`
  and is checked on every build.
- Chermoula, ras el hanout, preserved lemons and warqa are explained *once* each,
  in their own recipe, and cross-referenced everywhere else by page.
