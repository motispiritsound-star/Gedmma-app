# Twenty content ideas

Each one is a thing to make, with the asset it needs and the job it does. The
column that matters is **needs**: eleven of the twenty can be made from files
that already exist in this repository, which is unusual for a cookbook with no
photography and is the reason the launch can start at all.

Seasonal items carry a date. **Confirm every Islamic date against a local
authority before scheduling** — they move with the moon and the ones below are
approximations, not an almanac.

| # | Idea | Format | Needs | Job |
|---|---|---|---|---|
| 1 | One step, read out loud | 45 s video | the book | prove the writing |
| 2 | The empty frames explained | carousel | real spreads | turn the gap into trust |
| 3 | Sixteen regions, sixteen cards | carousel | map graphic | own the regional claim |
| 4 | "Gaar laten worden" | still | typography | the sharpest line we have |
| 5 | A halve kilo lamsvlees, veertig minuten | still | register page | show the index works |
| 6 | Tajine zonder tajine | short video | two pans | remove an objection |
| 7 | The pantry in nineteen jars | carousel | the pantry pages | define the shopping list |
| 8 | What is in ras el hanout — and what is not | still + text | the base recipe | correct a common error |
| 9 | Darija names, said properly | audio-led short | a Moroccan speaker | serve the audience we most need |
| 10 | Baghrir: a thousand holes, in real time | 30 s video | kitchen, R001 | the most watchable dish in the book |
| 11 | How a cookbook gets its page count | blog post | `docs/EXTENT.md` | the audience for process |
| 12 | Three steamings, twenty minutes each | 40 s video | couscoussier, R108 | the respect-the-craft post |
| 13 | The tadouira that waits overnight | 25 s video | kitchen, R028 | Ramadan, four weeks ahead |
| 14 | An iftar work plan, hour by hour | carousel | the menus pages | the most useful thing we have in Ramadan |
| 15 | Chebakia starts in week two | short video | kitchen, R169 | the long-game baking post |
| 16 | Preserved lemons, one jar, four weeks | time-lapse | kitchen, R197, **and a food-safety sign-off** | the slowest, best content there is |
| 17 | Why this book hedges on region | blog post | `content/regions.yaml` | honesty as a differentiator |
| 18 | Eleven menus, from a weeknight to a wedding | carousel | the menus pages | show the range |
| 19 | What a recipe looks like from the inside | blog post | one recipe, annotated | the writer's audience |
| 20 | Corrections, with thanks | monthly post | reader mail | turn 140 open questions into a community |

## The eleven that can be made this week

4, 5, 11, 17, 19 need only text and a page export. 1, 2, 7, 14, 18 need the book
on a table and a phone on a tripod. 3 needs one map graphic. Nothing in that list
needs a kitchen, a photographer or a budget.

## The nine that wait

6, 9, 10, 12, 13, 15, 16 need a kitchen and, except for 9, a cook. 8 needs a
spice shot. All of them are better than the eleven, which is precisely the
argument for funding the photography.

**Idea 9 is the one to do first of the nine.** A native Darija speaker saying the
dish names is cheap to make, it fixes a real gap in the book — 37 of 200 names
carry no Arabic script because the spelling was not confirmed — and the person
who records it is a candidate for the consultancy in sign-off item 3. It is
marketing that does editorial work.

## Seasonal anchors

| Moment | Approximate date | What runs |
|---|---|---|
| Ramadan 1448 begins | around 8 February 2027 — **confirm** | 13, 14, and the Ramadan chapter |
| Ramadan, four weeks before | early January 2027 | 13 first, then 14 |
| Eid al-Fitr | around 10 March 2027 — **confirm** | pastries: 15, and the Eid menu |
| Eid al-Adha | mid-May 2027 — **confirm** | mechoui, the festive chapter |
| Dutch autumn, soup weather | October | harira, chorba, the soup chapter |
| December gifting | if a printed edition exists by then | 18, and only then |

Ramadan is the single most important window for this book: it has a dedicated
twelve-recipe chapter, four of the eleven menus, and an audience actively
looking for exactly this material. **Idea 14 is the strongest thing in the whole
list**, because an hour-by-hour iftar work plan is useful to someone whose
problem is real and immediate.

## One item is blocked, and it is the best one

Idea 16 is preserved lemons: R197, which is one of the four recipes awaiting a
food-safety review (QA report item 6, where the salt quantity is printed as a
minimum). Phase 0 of the launch plan says those recipes stay out of every piece
of copy until a professional has signed them off. So idea 16 is written, costs
almost nothing, is the best slow content in the list — **and may not be made
yet.** Hold it until the sign-off, and do not quietly promote a neighbouring
recipe from the same chapter instead: R198, R199 and R200 are blocked for the
same reason.

## Rules

1. No claim about awards, sales, ratings or kitchen testing. Enforced by
   `scripts/validation/lint_marketing.py`.
2. A regional claim in a post may not be stronger than the recipe's
   `region_confidence`. Idea 17 exists because that restraint is interesting
   rather than embarrassing.
3. Every published figure comes from the build, not from memory: page count from
   the pagination report, recipe and chapter counts from the index, image counts
   from the manifest.
4. If a dish is cooked for content, log it as a kitchen test. Content and testing
   are the same action performed once.
5. Idea 20 is a standing commitment, not a campaign. A book that asks to be
   corrected has to publish the corrections.
