# Titles

The working title is **The Moroccan Kitchen**, subtitle `200 authentieke recepten
uit het hart van Marokko`, tagline `Van generatie op generatie`. It is set that
way in `content/recipe-index.yaml` under `book:`, and on all five cover
concepts.

Three alternatives follow, as the brief asks. Each is a different position, not
a reworded version of the same one. All of them are unverified for prior use:
see *Clearance* at the foot of this page.

## The decision that comes before the title

**An English title sits on a Dutch book.** Every other word a Dutch reader sees
— subtitle, chapters, recipes, registers — is Dutch. That is a defensible
choice in the Dutch market, where English cookbook titles are common and read as
international rather than foreign, but it is a choice, and it should be made on
purpose rather than inherited from a brief. The alternatives below include both
a Dutch title and a bilingual lockup so the decision can be made with real
options on the table.

## Alternative 1 — the heritage position

> **Van generatie op generatie**
> `200 authentieke recepten uit de Marokkaanse keuken`

The tagline promoted to title. Puts the transmission of the cooking first, which
is what the welcome essay and the intros actually argue, and it is entirely
Dutch. Warm, memorable, says nothing about Morocco on its own — the subtitle has
to carry the whole subject, and on a thumbnail the subtitle is the first thing
to disappear.

**Use it if** the book is sold on feeling and the cover photograph does the
geography.

## Alternative 2 — the clarity position

> **De Marokkaanse Keuken**
> `200 authentieke recepten, van brood tot gebak`

What a Dutch reader would type into a search box. Instantly legible, no
ambiguity, and the subtitle does real work by naming the span of the book
instead of repeating the country. The cost is distinctiveness: this is the most
likely of the four to collide with an existing Dutch title, and the hardest to
protect. Treat it as the highest-risk option for clearance, not the safest.

**Use it if** discoverability in Dutch-language search and retail beats
distinctiveness.

## Alternative 3 — the geography position

> **Van Tanger tot de Sahara**
> `200 recepten uit zestien Marokkaanse streken`

The only one of the four that says what actually distinguishes this manuscript:
the recipes are attributed to sixteen regions, and the register on streek is
built from that attribution. Concrete, has movement, and reads as a journey
rather than a reference work.

It also makes a promise the book must keep. The regional attribution is honest
but uneven — 99 recipes `high`, 73 `medium`, 28 `low` — and a title that
foregrounds region invites a reader to test it. **Do not use this title until a
Moroccan culinary consultant has been through the attributions** (sign-off item
3 in `quality-assurance/QA_REPORT.md`).

## Alternative 4 — the bilingual lockup

> **The Moroccan Kitchen · De Marokkaanse Keuken**
> `200 authentieke recepten uit het hart van Marokko`

Keeps the working title and the designed covers, and answers the Dutch reader in
the same breath. It is what the file structure is already built for — the source
files carry four more languages of furniture — and it signals the editions to
come without claiming they exist.

Typographically this is the hardest of the four: two lines of title where the
cover concepts are set for one, and the interpunct has to hold at thumbnail
size. `styles/cover.css` would need a second title block.

## Recommendation

**Alternative 4 for the Dutch edition, falling back to Alternative 2.** The
bilingual lockup costs one layout change and loses nothing; the Dutch-only title
is the better commercial bet if the lockup looks crowded at 300 px. Alternative
3 is the strongest title in the set and should be reconsidered the day the
regional attributions are signed off.

## Clearance

None of these four has been checked against existing titles, trade marks or
Dutch retail listings. That check needs a live search and, for a mark, counsel;
neither was available in this environment. `marketing/RIGHTS_REGISTER.md` carries
the row (*Titles and marks*, status `outstanding`) and it blocks the printing of
a cover, not the writing of the manuscript. A cookbook title is usually weak as
a mark and commonly duplicated; the practical risk is a crowded retail listing
rather than a letter from a lawyer, but it is not nothing.
