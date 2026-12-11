# Marketing

**Nothing here has been executed.** No account was opened, no page published, no
e-mail sent, no advertisement placed, no budget spent, no platform contacted and
no price verified. The brief forbids incurring costs or publishing externally
without explicit authorisation, and none was given. This is a package of copy and
plans for a person to run.

**And it must not be run yet.** The book is not publication-ready: the
photography does not exist and no recipe has been cooked. What may be run today
is in `plan/launch-campaign.md`, Phase 1 — and only because its whole message is
what the book is missing.

## What is here

| File | What it is |
|---|---|
| `copy/titles.md` | the working title, three alternatives, a recommendation, and the clearance that has not been done |
| `copy/product-description.md` | four lengths of product copy, from one line to 420 words, and the list of things it may never say |
| `copy/seo.md` | meta description, title tag, Open Graph, five keyword clusters, structured-data rules |
| `copy/landing-page.md` | the direct-sales page, section by section, with every image slot named and marked outstanding |
| `copy/ads-social.md` | ten Instagram and Facebook ads; three can run today |
| `copy/tiktok-scripts.md` | ten shooting scripts, shot by shot; two need no food footage |
| `copy/emails.md` | the five-e-mail sequence that follows a sample download |
| `plan/launch-campaign.md` | four phases, gated on the photography, with the conditions that would stop it |
| `plan/content-calendar.md` | twenty content ideas, eleven makeable this week, with the seasonal anchors |
| `plan/free-sample.md` | the ten-recipe sample strategy; the file already exists |
| `plan/pricing.md` | the prices, and what every one of them assumes |
| `plan/channels.md` | Shopify, KDP, Etsy and direct — including the page-count problem that blocks colour print-on-demand |
| `RIGHTS_REGISTER.md` | typefaces, ornaments, photography, text, data, the eight designated cookbooks, titles and marks |

Back-cover copy is not here. It lives with the book, in
`content/back/cover-copy.yaml`, because it is typeset onto the cover by
`scripts/export/covers.py` — one source, not two.

## The division between copy and plan

`copy/` is text a reader may see. `plan/` is reasoning for the person running
the launch. The linter is stricter in `copy/`: review and endorsement vocabulary
is banned there and allowed in `plan/`, where "send the sample to a food writer"
is a legitimate thing to write down.

## The honesty rules, and how they are enforced

The brief's rule is one line — marketing must make no unsupported claim about
sales, reviews, awards or recipe testing — so it is enforced by
`scripts/validation/lint_marketing.py`, which `make validate` runs as check C30.
It fails the build on:

1. **Claims** of sales, awards, star ratings, endorsements, kitchen testing,
   laboratory analysis or official status, anywhere in this directory.
2. **Review and endorsement vocabulary** in `copy/`.
3. **Photography promises** while `assets/images/manifest.json` says none exists.
4. **Page and recipe counts** in `copy/` that contradict the pagination report.
5. **Recipe and image ids** that do not exist. This caught an ad briefing
   `R158-hero` for chebakia when R158 is a soup.
6. **Prices** not declared in `plan/pricing.md`. This caught a button offering a
   price the pricing table did not contain.

Two exemptions, both printed on every run so they cannot be used quietly: text
inside backticks is skipped, so a document may quote a phrase in order to forbid
it; and a banned phrase inside a negation is allowed, because *niet in een
testkeuken bereid* is the opposite of a claim and the honest copy has to be able
to say it.

## What this package is honest about, in one place

- The photography does not exist: 354 images specified, 0 delivered.
- No recipe has been cooked. Nothing may say otherwise.
- The nutrition figures are computed estimates.
- Regional attribution is hedged in the book, so it is hedged in the copy.
- The eight reference cookbooks were not available and were not read.
- No price has been checked against a printer, a platform or a competitor.
- No platform limit quoted in `plan/channels.md` was verified; the network here
  does not reach those services. The KDP page-count finding is the most
  consequential thing in the package **and the first thing to confirm.**
- Ramadan and Eid dates are approximations and are marked as such.

## Before any of this is used

Read `quality-assurance/QA_REPORT.md`, sections 1 and 9. Then `CLAUDE.md` rule
10: the project is not publication-ready while a critical item is open, and two
of them are.
