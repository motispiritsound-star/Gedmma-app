# The free sample

The sample already exists. `make preview` builds
`output/preview/moroccan-kitchen-preview.pdf` — 39 pages, 2.5 MB, ten complete
recipes with their own title page and closing page, from the same sources as the
book. It is not a trailer or a teaser: it is ten real recipes, and that is the
whole strategy.

## What is in it

Ten recipes from ten different chapters, chosen so that the sample argues the
book's case rather than showing its easiest pages:

| | Recipe | Why it is in the sample |
|---|---|---|
| R013 | daily bread | the thing everyone wants to be able to make |
| R028 | harira | the most recognised Moroccan dish in the Netherlands |
| R038 | a salad | shows the book is not only long cooking |
| R053 | chicken tagine with preserved lemon and olives | the dish most people buy the book for |
| R093 | fish tagine with chermoula | shows the cross-reference to a base recipe |
| R108 | couscous with seven vegetables | the hardest: three steamings, over two hours |
| R120 | vegetarian seven-vegetable tagine | answers the dietary register |
| R135 | street food | the chapter nobody expects |
| R172 | a pastry | shows the step-by-step writing at its most demanding |
| R196 | a base preparation | shows what the other 199 rest on |

Two of the ten are genuinely difficult. That is deliberate and it is stated in
the sample's own introduction: a sample of ten easy recipes sells a book that
does not exist.

## Why ten whole recipes and not a chapter

- **The product is the writing.** A reader who follows one step and sees it name
  the time, the heat and the sign to look for understands the proposition in ten
  seconds. No amount of description does that.
- **No photography.** A conventional sample leans on a hero image. This one
  cannot, so it has to lean on the only thing that is finished — and that
  happens to be the thing that is actually good.
- **It is honest about the frames.** The sample shows the reserved image areas
  with their briefs printed in them, exactly as the book does. Someone who
  pre-orders has seen what they are buying.
- **Ten of two hundred is 5 %.** Generous enough to be a real gift, small enough
  that nobody cooks from it for a year.

## How it is given

| | |
|---|---|
| Ask | e-mail address, nothing else. No name field, no "how did you hear about us" |
| Delivery | e-mail 1 of the sequence in `copy/emails.md`, with the pdf as a link |
| Consent | explicit, for this sequence only, with a working unsubscribe before the first send |
| Hosting | a signed, expiring URL. Not a public link, and not an attachment — 2.5 MB into a mailbox is rude |

**Do not gate it behind an account.** The friction costs more than the address is
worth.

## The second use: as the proof in every other channel

The sample is not only a lead magnet. It is the asset every other piece of the
plan points at:

- **Ads 1, 6, 10** end at the sample rather than at the shop.
- **TikTok script 10** is literally a recipe from it, read aloud.
- **The landing page** puts one whole recipe on the page and the other nine
  behind the e-mail form.
- **A press approach** can send the sample instead of a pitch, which is the
  strongest thing this project can do with a journalist's time.
- **A Moroccan cook or a culinary historian** being approached for the
  consultancy in sign-off item 3 should receive the sample first. It is a
  recruitment document as much as a marketing one.

## What the sample may not do

- It may not be presented as a tested recipe set. Its own closing page says no
  recipe has been cooked in a test kitchen; that page stays.
- It may not be rebuilt by hand. `make preview` regenerates it from the recipe
  files, so a correction to a recipe reaches the sample on the next build. A
  hand-edited pdf in the download folder will be wrong within a week.
- It may not become eleven recipes because someone's favourite is missing. Ten
  is a round number a reader can count; the selection is in
  `scripts/build/build.py` as `PREVIEW_IDS` and changing it is a code change,
  reviewed like one.

## One measurement worth taking

Count how many people who download the sample come back within thirty days. Not
the open rate, not the click rate — the return. For a cookbook with no
photography, that number is the only honest signal about whether the writing
carries the book, and it should decide how much is spent on photography and when.
