# Sources — what this book actually rests on

## The short version

The great majority of this book's culinary content was written from the
production model's trained knowledge of Moroccan cuisine. That knowledge is a
synthesis of a very large body of published Moroccan cooking — cookbooks,
Moroccan and French-language food writing, regional recipe collections, and
family recipes published online in Arabic, Darija transliteration, French, Dutch
and English. It is broad and generally reliable on mainstream dishes. It is
weaker, and must be treated as weaker, on:

- exact Arabic orthography of dialect dish names,
- precise regional attribution of dishes cooked across several regions,
- the history and etymology of dish names,
- quantities in traditional recipes that were never written down,
- anything about a named family, village or restaurant.

Those four areas are where `requires_human_verification` gets set.

## The eight designated reference works

The brief named eight cookbooks. **None was available.** There is no library in
this environment and the texts are not lawfully readable online. They appear in
`bibliography.json` with `status: "designated_not_consulted"` and are printed in
the book's bibliography, *Bronnen en verder lezen*, under the heading *In de
opdracht genoemd, niet geraadpleegd*, whose first line says they were not
available and that nothing in this book is attributed to them. Each entry also
carries the tag *niet geraadpleegd* beside it. That distinction is the whole
point and must survive every future edit; `scripts/build/build.py:bib_groups`
is where it is enforced.

This is not a small limitation and the QA report treats it as a named one. Paula
Wolfert's and Fatéma Hal's work in particular documents regional Moroccan
technique at a level of detail no model's training can substitute for. A
publisher taking this book to market should budget for a Moroccan culinary
consultant to read the manuscript against those works.

## Web sources

Any page actually fetched during production is recorded in `bibliography.json`
with `status: "consulted_web"`, its URL, the date, and the specific claim it
supports. If that list is short, it is short honestly; it is not padded with
plausible-looking URLs.

## Copyright

No recipe text, headnote, instruction sequence, personal story, photograph,
illustration or page layout has been reproduced from any copyrighted source.
Recipes for traditional dishes are not themselves copyrightable as lists of
ingredients and procedures; the *expression* is, and all expression here is
original to this project. Where a dish is strongly associated with one author's
published version, this book writes its own method from the underlying
traditional technique rather than following that author's sequence.

## Food composition and safety

`food-composition.json` holds per-100 g macronutrients for every ingredient used.
Values are approximate figures for generic foods of the kind published in public
food-composition tables; they are not transcribed from any one proprietary
database, and they are rounded, because the output is an estimate and false
precision would be dishonest.

`food-safety.json` holds every temperature and holding time the book prints,
each with the standard it reflects. Traditional Moroccan preserves (smen, khlii,
hamd marqad) are not covered by those standards; the book says so where it
matters rather than inventing a figure.
