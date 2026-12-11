#!/usr/bin/env python3
"""The full QA suite. Every check the brief asks for, plus the editorial budgets.

Errors stop the build. Warnings are recorded and reported but do not.
Writes quality-assurance/validation-report.json for PROGRESS.md and the QA report.
"""
import json, pathlib, re, sys, collections, datetime, unicodedata
import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/"scripts/validation"))
import nutrition as NUT

E, W = [], []                      # errors, warnings
def err(code, msg): E.append({"check": code, "msg": msg})
def warn(code, msg): W.append({"check": code, "msg": msg})

def load(p, default=None):
    f = ROOT/p
    if not f.exists(): return default
    if f.suffix == ".json": return json.loads(f.read_text(encoding="utf-8"))
    return yaml.safe_load(f.read_text(encoding="utf-8"))

wc = lambda s: len(str(s or "").split())

# ------------------------------------------------------------------ budgets
BUDGET = {
  "intro_min": 60, "intro_max": 120,
  "steps_min": 6, "steps_max": 15,
  "do_max": 45, "sense_max": 22, "done_max": 18, "mistake_max": 25,
  "secrets_min": 2, "secrets_max": 4, "secret_words": 40,
  "variations_max": 5, "variation_words": 35,
  "serving_max": 70, "storage_field_max": 28,
  "note_words": 6, "sourcing_words": 22, "sourcing_max": 5,
}
UNITS = {"g","kg","ml","l","tl","el","stuk","bos","teen","snuf","naar smaak"}
ALLOWED_GROUPS = {"hoofdbestanddelen","marinade","saus","deeg","vulling",
                  "garnering","siroop","kruidenmengsel","bouillon","topping"}
HARAM = ["varken","spek","ham ","bacon","pancetta","chorizo","gelatine",
         "wijn","bier","rum","cognac","likeur","sherry","mirin","sake",
         "vanille-extract met alcohol","prosciutto","lardon"]
DIFFICULTIES = {"makkelijk","gemiddeld","uitdagend"}
CONF = {"high","medium","low"}

def main():
    idx = load("content/recipe-index.yaml")
    planned = {r["id"]: r for r in idx["recipes"]}
    chapters = {c["key"]: c for c in idx["chapters"]}
    comp = load("research/food-composition.json")
    safety = load("research/food-safety.json")
    biblio = load("research/bibliography.json")
    banned = [l.strip().lower() for l in (ROOT/"quality-assurance/banned-phrases.txt")
              .read_text(encoding="utf-8").splitlines()
              if l.strip() and not l.startswith("#")]

    recipes = {}
    for p in sorted((ROOT/"content/recipes").glob("*.yaml")):
        try:
            d = yaml.safe_load(p.read_text(encoding="utf-8"))
        except yaml.YAMLError as ex:
            err("C08-schema", f"{p.name}: YAML will not parse — {str(ex).splitlines()[0]}")
            continue
        if not isinstance(d, dict) or not d.get("id"):
            err("C08-schema", f"{p.name}: no id"); continue
        if d["id"] in recipes:
            err("C03-duplicate", f"{d['id']} defined twice")
        recipes[d["id"]] = d
        d["_file"] = p.name

    n = len(recipes)
    complete = n == 200

    # C01 — exactly 200 unique recipes
    if complete: ok("C01-count", f"200 recipes present")
    else: warn("C01-count", f"{n} of 200 recipes written (incomplete, not an error yet)")
    for rid in recipes:
        if rid not in planned:
            err("C01-count", f"{rid} is not in recipe-index.yaml")

    # C02 — all chapters exist and counts match the plan
    got = collections.Counter(r["chapter"] for r in recipes.values())
    for k, c in chapters.items():
        if k not in got and complete:
            err("C02-chapters", f"chapter '{k}' has no recipes")
        if complete and got[k] != c["recipe_count"]:
            err("C02-chapters", f"chapter '{k}': {got[k]} recipes, plan says {c['recipe_count']}")
    for k in got:
        if k not in chapters: err("C02-chapters", f"unknown chapter '{k}'")

    # C03 — no unintended duplicates (title, darija, slug)
    for field in ("title_nl", "name_darija", "slug"):
        seen = collections.defaultdict(list)
        for r in recipes.values():
            v = str(r.get(field, "")).strip().lower()
            if v: seen[v].append(r["id"])
        for v, ids in seen.items():
            if len(ids) > 1: err("C03-duplicate", f"{field} '{v}' used by {', '.join(ids)}")

    seen_first = collections.defaultdict(list)
    for r in recipes.values():
        first6 = " ".join(str(r.get("intro","")).split()[:6]).lower()
        if first6: seen_first[first6].append(r["id"])
    for v, ids in seen_first.items():
        if len(ids) > 1:
            err("C22-repetition", f"{len(ids)} intros open identically ('{v}…'): {', '.join(ids)}")

    for rid, r in sorted(recipes.items()):
        tag = f"{rid} ({r.get('_file')})"
        p = planned.get(rid, {})

        # C24 — schema strictness. An unknown key is almost always a typo, and a
        # typo in an optional field fails silently: the template simply renders
        # nothing. So every key is checked against an allow-list.
        for scope, got, allowed in (
            ("recipe", r, SCHEMA_KEYS["recipe"]),
            ("times", r.get("times") or {}, SCHEMA_KEYS["times"]),
            ("verification", r.get("verification") or {}, SCHEMA_KEYS["verification"]),
            ("storage", r.get("storage") or {}, SCHEMA_KEYS["storage"]),
            ("images", r.get("images") or {}, SCHEMA_KEYS["images"]),
            ("nutrition_hints", r.get("nutrition_hints") or {}, SCHEMA_KEYS["nutrition_hints"]),
        ):
            for k in got:
                if k.startswith("_"): continue
                if k not in allowed:
                    err("C24-schema", f"{tag}: unknown key '{k}' in {scope} "
                                      f"(allowed: {', '.join(sorted(allowed))})")
        for sn, st in enumerate((r.get("steps") or []), 1):
            for k in st:
                if k not in SCHEMA_KEYS["step"]:
                    err("C24-schema", f"{tag} step {sn}: unknown key '{k}'")
        for g in (r.get("ingredients") or []):
            for k in g:
                if k not in SCHEMA_KEYS["ingredient_group"]:
                    err("C24-schema", f"{tag}: unknown key '{k}' in an ingredient group")
            for i in (g.get("items") or []):
                for k in i:
                    if k not in SCHEMA_KEYS["ingredient"]:
                        err("C24-schema", f"{tag}: unknown key '{k}' in ingredient "
                                          f"'{i.get('item','?')}'")
        for e in (r.get("equipment") or []):
            for k in e:
                if k not in SCHEMA_KEYS["equipment"]:
                    err("C24-schema", f"{tag}: unknown key '{k}' in equipment")
        for v in (r.get("variations") or []):
            for k in v:
                if k not in SCHEMA_KEYS["variation"]:
                    err("C24-schema", f"{tag}: unknown key '{k}' in a variation")
        for key in ("hero",):
            h = (r.get("images") or {}).get(key) or {}
            for k in h:
                if k not in SCHEMA_KEYS["image"]:
                    err("C24-schema", f"{tag}: unknown key '{k}' in images.{key}")
        for im in ((r.get("images") or {}).get("steps") or []):
            for k in im:
                if k not in SCHEMA_KEYS["image"]:
                    err("C24-schema", f"{tag}: unknown key '{k}' in a step image")

        # C08 — required fields
        for f in ("slug","chapter","title_nl","name_darija","region","region_confidence",
                  "difficulty","servings","times","intro","equipment","ingredients",
                  "steps","chefs_secrets","serving","storage","verification","sources"):
            if not r.get(f) and r.get(f) != 0:
                err("C08-fields", f"{tag}: missing '{f}'")
        if r.get("difficulty") not in DIFFICULTIES:
            err("C08-fields", f"{tag}: difficulty '{r.get('difficulty')}' not one of {sorted(DIFFICULTIES)}")
        if r.get("region_confidence") not in CONF:
            err("C08-fields", f"{tag}: region_confidence must be high/medium/low")
        if p and r.get("chapter") != p.get("chapter"):
            err("C08-fields", f"{tag}: chapter differs from index")

        # C21/C22 — intro length, banned phrases
        iw = wc(r.get("intro"))
        if not (BUDGET["intro_min"] <= iw <= BUDGET["intro_max"]):
            err("C21-editorial", f"{tag}: intro is {iw} words, must be {BUDGET['intro_min']}–{BUDGET['intro_max']}")
        blob = yaml.safe_dump(r, allow_unicode=True).lower()
        for b in banned:
            if b in blob: err("C22-repetition", f"{tag}: banned phrase '{b}'")

        # C04/C05/C06 — ingredients
        used_blob = " ".join(
            (s.get("do","") + " " + " ".join(s.get("uses") or [])).lower()
            for s in (r.get("steps") or []))
        notes_long, sourcing = 0, 0
        for g in (r.get("ingredients") or []):
            if g.get("group") not in ALLOWED_GROUPS:
                err("C08-fields", f"{tag}: ingredient group '{g.get('group')}' not allowed")
            for i in (g.get("items") or []):
                item = (i.get("item") or "").strip()
                if not item: err("C08-fields", f"{tag}: ingredient with no name"); continue
                u = (i.get("unit") or "").strip()
                if u not in UNITS:
                    err("C05-units", f"{tag}: '{item}' uses unit '{u}' (allowed: {sorted(UNITS)})")
                # C04 — every ingredient must be used in a step
                head = re.split(r"[ ,(]", item.lower())[0]
                if head not in used_blob and item.lower() not in used_blob:
                    err("C04-unused", f"{tag}: '{item}' never appears in a step's text or uses:")
                # C06 — plausible quantity
                g_ = NUT.grams(i)
                if g_ is None:
                    warn("C06-quantity", f"{tag}: cannot resolve quantity of '{item}' "
                                         f"({i.get('qty')} {u}) — excluded from nutrition")
                elif g_ > 4000:
                    err("C06-quantity", f"{tag}: '{item}' resolves to {g_:.0f} g — implausible")
                elif g_ == 0 and u not in ("naar smaak",):
                    warn("C06-quantity", f"{tag}: '{item}' resolves to 0 g")
                if not NUT.food_key(i):
                    warn("C14-nutrition", f"{tag}: '{item}' not in food-composition.json")
                if wc(i.get("note")) > BUDGET["note_words"]:
                    notes_long += 1
                if i.get("where") or i.get("substitute"):
                    sourcing += 1
                    for f in ("where","substitute"):
                        if wc(i.get(f)) > BUDGET["sourcing_words"]:
                            warn("C21-editorial", f"{tag}: {f} for '{item}' is {wc(i.get(f))} words "
                                                  f"(budget {BUDGET['sourcing_words']})")
                # C09 — halal
                hay = f"{item} {i.get('note','')} {i.get('substitute','')}".lower()
                for h in HARAM:
                    if h in hay: err("C09-halal", f"{tag}: '{item}' — '{h.strip()}' is not halal")
        if notes_long:
            warn("C21-editorial", f"{tag}: {notes_long} ingredient notes over {BUDGET['note_words']} words")
        if sourcing > BUDGET["sourcing_max"]:
            warn("C21-editorial", f"{tag}: {sourcing} sourcing notes (budget {BUDGET['sourcing_max']})")

        # C09 — halal across the whole recipe text
        for h in HARAM:
            if h in blob and not any(h in (i.get("item","")+i.get("note","")).lower()
                                     for g in (r.get("ingredients") or [])
                                     for i in (g.get("items") or [])):
                if re.search(rf"\b{re.escape(h.strip())}\b", blob):
                    warn("C09-halal", f"{tag}: '{h.strip()}' appears in the text — check it is a negation")

        # C07 — steps
        steps = r.get("steps") or []
        if not (BUDGET["steps_min"] <= len(steps) <= BUDGET["steps_max"]):
            err("C07-steps", f"{tag}: {len(steps)} steps, must be "
                             f"{BUDGET['steps_min']}–{BUDGET['steps_max']}")
        for si, s in enumerate(steps, 1):
            for f in ("do","sense","done_when"):
                if not s.get(f):
                    err("C07-steps", f"{tag} step {si}: '{f}' is mandatory")
            if re.search(r"\b(gaar koken|tot het klaar is|kook tot gaar|bak gaar)\b",
                         (s.get("do","")+s.get("done_when","")).lower()):
                err("C07-steps", f"{tag} step {si}: vague instruction")
            for f, b in (("do","do_max"),("sense","sense_max"),
                         ("done_when","done_max"),("mistake","mistake_max")):
                if s.get(f) and wc(s[f]) > BUDGET[b]:
                    warn("C21-editorial", f"{tag} step {si}: {f} is {wc(s[f])} words "
                                          f"(budget {BUDGET[b]})")

        # C07 — times internally consistent
        t = r.get("times") or {}
        for k in ("prep","cook","rest"):
            if not isinstance(t.get(k), int):
                err("C07-steps", f"{tag}: times.{k} must be an integer number of minutes")
        if isinstance(t.get("rest"), int) and t["rest"] > 0 and not t.get("rest_label"):
            warn("C07-steps", f"{tag}: rest time {t['rest']} min with no rest_label")
        step_mins = 0
        for s in steps:
            m = re.findall(r"(\d+)(?:\s*[–-]\s*(\d+))?\s*(minuten|minuut|uur|u\b)", str(s.get("time","")))
            for lo, hi, unit in m:
                v = int(hi or lo)
                step_mins += v * (60 if unit.startswith("u") else 1)
        # Steps carry marinating and proving times too, so compare against the
        # declared total, not just the active time.
        total = (t.get("prep") or 0) + (t.get("cook") or 0) + (t.get("rest") or 0)
        if step_mins and total and step_mins > total * 1.6:
            warn("C07-steps", f"{tag}: step times sum to {step_mins} min but the declared "
                              f"total is {total} min")
        # Lower bound ignores rest: soaking and proving happen before step 1 and
        # legitimately carry no step time.
        active = (t.get("prep") or 0) + (t.get("cook") or 0)
        if step_mins and active and step_mins < active * 0.5:
            warn("C07-steps", f"{tag}: step times sum to only {step_mins} min against "
                              f"{active} min of declared prep and cooking")

        # C10 — regional claims
        if r.get("region_confidence") == "high" and not r.get("region"):
            err("C10-region", f"{tag}: region_confidence high with no region")
        if r.get("region_confidence") == "low":
            v = r.get("verification") or {}
            if not v.get("requires_human_verification"):
                warn("C10-region", f"{tag}: low region confidence should set "
                                   f"requires_human_verification")

        # C11 — Darija / Arabic
        if p and r.get("name_darija") != p.get("name_darija"):
            warn("C11-names", f"{tag}: Darija name differs from the index")
        ar = r.get("name_ar")
        if ar:
            if not any(unicodedata.name(ch, "").startswith("ARABIC") for ch in ar):
                err("C11-names", f"{tag}: name_ar contains no Arabic script")
        else:
            v = r.get("verification") or {}
            if not v.get("requires_human_verification"):
                warn("C11-names", f"{tag}: no Arabic name and no human-verification flag")

        # C12 — food safety
        st = r.get("storage") or {}
        for f in ("fridge","freezer","reheat"):
            if not st.get(f): err("C12-safety", f"{tag}: storage.{f} missing")
            elif wc(st[f]) > BUDGET["storage_field_max"]:
                warn("C21-editorial", f"{tag}: storage.{f} is {wc(st[f])} words")
        temps = re.findall(r"(\d{2,3})\s*°C", yaml.safe_dump(r, allow_unicode=True))
        known = {str(v["value"]) for v in safety["core_temperatures_c"].values()}
        # Proces-temperaturen staan apart in food-safety.json: het zijn techniek-
        # aanwijzingen, geen veiligheidsgrenzen. Zie process_temperatures_c._note.
        for k, v in (safety.get("process_temperatures_c") or {}).items():
            if k.startswith("_"): continue
            lo, hi = v.get("range", [v["value"], v["value"]])
            known |= {str(n) for n in range(int(lo), int(hi) + 1)}
        # The cold chain is documented in the same file, under its own key, and
        # the book prints those figures too: the fridge maximum, the freezer
        # temperature and both ends of the danger zone (needed by R156, which
        # holds a pot above it for twelve hours).
        cc = safety.get("cold_chain") or {}
        for entry in cc.values():
            if isinstance(entry, dict):
                for num in (entry.get("value"), entry.get("from"), entry.get("to")):
                    if isinstance(num, (int, float)): known.add(str(int(num)))
        known |= {str(n) for n in range(100, 261, 5)}   # ovenbereik in stappen van 5
        for tv in set(temps):
            if tv not in known:
                warn("C12-safety", f"{tag}: temperature {tv} °C is not in food-safety.json "
                                   f"or the oven range")
        proteins = ("kip","lam","rund","gehakt","vis","sardine","garnalen","mosselen",
                    "lever","pens","kalkoen","duif","inktvis","octopus")
        has_protein = any(pz in (i.get("item","")).lower()
                          for g in (r.get("ingredients") or [])
                          for i in (g.get("items") or []) for pz in proteins)
        if has_protein and "°C" not in yaml.safe_dump(r, allow_unicode=True):
            warn("C12-safety", f"{tag}: contains meat or fish but prints no temperature")

        # C13 — allergens
        derived = set(NUT.allergens(r))
        declared = set(r.get("allergens") or [])
        if derived - declared:
            warn("C13-allergens", f"{tag}: ingredients imply {sorted(derived-declared)} "
                                  f"but they are not declared (the build adds them)")

        # C15 — image references
        im = r.get("images") or {}
        hero = im.get("hero") or {}
        if not hero.get("id"): err("C15-images", f"{tag}: no hero image id")
        if hero.get("status") not in ("outstanding","ready"):
            err("C15-images", f"{tag}: hero image status '{hero.get('status')}'")
        if hero.get("status") == "ready":
            f = hero.get("file")
            if not f or not (ROOT/"assets/images/hero"/f).exists():
                err("C15-images", f"{tag}: hero marked ready but file is missing")

        # C16 — cross references resolve
        seen_ref = set()
        for x in (r.get("cross_refs") or []):
            if x not in planned: err("C16-links", f"{tag}: cross_ref {x} is not a known recipe")
            # A recipe pointing at itself prints as "zie ook" with its own page
            # number, which reads as a typesetting fault. Caught here because
            # copy-pasting the block between recipes is how it happens.
            if x == rid: err("C16-links", f"{tag}: cross_ref points at itself")
            if x in seen_ref: err("C16-links", f"{tag}: cross_ref {x} is listed twice")
            seen_ref.add(x)

        # C02 — verification block
        v = r.get("verification") or {}
        for f in ("research_verified","editorially_reviewed","kitchen_tested",
                  "requires_human_verification"):
            if not isinstance(v.get(f), bool):
                err("C08-fields", f"{tag}: verification.{f} must be true or false")
        if v.get("kitchen_tested"):
            log = load("quality-assurance/kitchen-test-log.yaml", {"tests": []})
            if rid not in {t.get("recipe") for t in (log.get("tests") or [])}:
                err("C02-testing", f"{tag}: kitchen_tested is true with no entry in "
                                   f"quality-assurance/kitchen-test-log.yaml")
        if v.get("requires_human_verification") and not v.get("open_questions"):
            warn("C10-region", f"{tag}: flagged for human verification but no question recorded")

        # C19 — secrets / variations budgets
        secs = r.get("chefs_secrets") or []
        if not (BUDGET["secrets_min"] <= len(secs) <= BUDGET["secrets_max"]):
            err("C21-editorial", f"{tag}: {len(secs)} chef's secrets, must be "
                                 f"{BUDGET['secrets_min']}–{BUDGET['secrets_max']}")
        for s in secs:
            if wc(s) > BUDGET["secret_words"]:
                warn("C21-editorial", f"{tag}: a chef's secret is {wc(s)} words")
        vs = r.get("variations") or []
        if len(vs) > BUDGET["variations_max"]:
            warn("C21-editorial", f"{tag}: {len(vs)} variations (budget {BUDGET['variations_max']})")
        for v_ in vs:
            if v_.get("kind") not in {"regionaal","budget","vegetarisch","apparatuur","vervanging"}:
                err("C08-fields", f"{tag}: variation kind '{v_.get('kind')}' not allowed")
            if not isinstance(v_.get("traditional"), bool):
                err("C08-fields", f"{tag}: variation must say traditional: true or false")
            if wc(v_.get("text")) > BUDGET["variation_words"]:
                warn("C21-editorial", f"{tag}: a variation is {wc(v_.get('text'))} words")
        if wc(r.get("serving")) > BUDGET["serving_max"]:
            warn("C21-editorial", f"{tag}: serving is {wc(r.get('serving'))} words")

        # C10 — sources must be known
        for s in (r.get("sources") or []):
            ids = {e["id"] for e in biblio["entries"]}
            if s not in ids: err("C10-region", f"{tag}: unknown source '{s}'")
            else:
                e = next(e for e in biblio["entries"] if e["id"] == s)
                if e["status"] == "designated_not_consulted":
                    err("C10-region", f"{tag}: cites '{s}', which was never consulted. "
                                      f"See docs/HONESTY_POLICY.md §1.")

    # C17/C18/C19 — from the last pagination run
    pr = load("quality-assurance/pagination-report.json")
    if pr:
        if pr.get("overflow"): err("C17-clipping",
            f"{len(pr['overflow'])} sheets overflow (text would be clipped)")
        else: ok("C17-clipping", "no sheet overflows")
        if pr.get("blanks"): err("C18-blank",
            f"{len(pr['blanks'])} unintended blank pages")
        else: ok("C18-blank", "no unintended blank pages")
        if pr.get("consoleErrors"): err("C15-images",
            f"{len(pr['consoleErrors'])} resource/console errors in the render "
            f"(missing font or image)")
    else:
        warn("C17-clipping", "no pagination report yet — run the PDF build")

    # C19 — fonts present and licensed
    fonts = list((ROOT/"assets/fonts").glob("*.woff2"))
    lics = list((ROOT/"assets/fonts/licenses").glob("*.txt"))
    if not fonts: err("C19-fonts", "no fonts vendored")
    elif len(lics) < 4: err("C19-fonts", f"{len(fonts)} fonts but only {len(lics)} licences")
    else: ok("C19-fonts", f"{len(fonts)} font files, {len(lics)} licences")

    # C25 — every Arabic character in the book exists in the Arabic font.
    # Darija needs letters Standard Arabic does not have: the /g/ of hergma is
    # U+0763, kaf with three dots, from the Arabic Supplement block. The
    # vendored Amiri files are Google Fonts subsets, so coverage is a question
    # of fact, not of trust — and a missing glyph is invisible in the YAML and
    # prints as an empty box. fontTools is optional (see requirements.txt); the
    # check reports itself as skipped rather than failing the build without it.
    arabic = collections.Counter()
    for r in recipes.values():
        for ch in (r.get("name_ar") or ""):
            if 0x0600 <= ord(ch) <= 0x08FF or 0xFB50 <= ord(ch) <= 0xFEFF:
                arabic[ch] += 1
    if not arabic:
        ok("C25-glyphs", "no Arabic text yet")
    else:
        try:
            from fontTools.ttLib import TTFont
        except ImportError:
            warn("C25-glyphs", f"{len(arabic)} Arabic characters unchecked — "
                               "pip install 'fonttools[woff]' to check the font")
        else:
            checked = 0
            for f in sorted((ROOT/"assets/fonts").glob("amiri-arabic-*.woff2")):
                try:
                    cmap = set(TTFont(f).getBestCmap())
                except Exception as exc:          # a corrupt or re-subset font
                    err("C25-glyphs", f"{f.name} cannot be read: {exc}")
                    continue
                checked += 1
                for ch in sorted(arabic):
                    if ord(ch) not in cmap:
                        err("C25-glyphs", f"{f.name} has no glyph for U+{ord(ch):04X} "
                                          f"'{ch}' (used {arabic[ch]}x) — it will "
                                          f"print as an empty box")
            if checked and not any(e["check"] == "C25-glyphs" for e in E):
                ok("C25-glyphs", f"{len(arabic)} Arabic characters, all present "
                                 f"in {checked} font files")

    # C27 — the index agrees with the recipe files
    #
    # content/recipe-index.yaml supplies the titles printed on the chapter
    # openers and in the contents, while the recipe pages print the titles in
    # the recipe files. When a recipe is rewritten and the index is not
    # regenerated, the book prints two different titles for the same dish.
    # That happened to 119 of 200 recipes before this check existed.
    FOLLOW = ("title_nl", "name_ar", "region", "region_confidence",
              "difficulty", "servings", "chapter", "slug")
    drift = []
    for rid, r in sorted(recipes.items()):
        row = planned.get(rid)
        if not row:
            continue
        for k in FOLLOW:
            if (row.get(k) or None) != (r.get(k) or None):
                drift.append(f"{rid}.{k}")
    if drift:
        err("C27-index", f"the index disagrees with {len({d.split('.')[0] for d in drift})} "
                         f"recipes on {len(drift)} fields ({', '.join(drift[:4])}"
                         f"{' ...' if len(drift) > 4 else ''}) — run make index")
    else:
        ok("C27-index", f"{len(recipes)} recipes agree with the index")

    # C26 — the image manifest matches the recipes
    #
    # Phase 5 writes assets/images/manifest.json from the recipe files. If a
    # step image is added, renamed or marked ready and `make prompts` is not
    # run, the manifest silently disagrees with the book — and the QA report
    # counts images from the manifest. So compare the two here rather than
    # trusting that someone remembered.
    mf = ROOT/"assets/images/manifest.json"
    if not mf.exists():
        warn("C26-manifest", "assets/images/manifest.json not written yet — run make prompts")
    else:
        try:
            man = json.loads(mf.read_text(encoding="utf-8"))
        except Exception as exc:
            err("C26-manifest", f"manifest cannot be read: {exc}")
            man = None
        if man is not None:
            want = {}
            for rid, r in recipes.items():
                im = r.get("images") or {}
                h = im.get("hero") or {}
                if h.get("id"):
                    want[h["id"]] = ("hero", h.get("status", "outstanding"),
                                     None)
                for st in (im.get("steps") or []):
                    if st.get("id"):
                        want[st["id"]] = ("step", st.get("status", "outstanding"),
                                          st.get("caption"))
            have = {e["id"]: (e.get("kind"), e.get("status"), e.get("caption"))
                    for e in man.get("entries", [])}
            missing = sorted(set(want) - set(have))
            extra   = sorted(set(have) - set(want))
            changed = sorted(k for k in set(want) & set(have) if want[k] != have[k])
            if missing or extra or changed:
                bits = []
                if missing: bits.append(f"{len(missing)} missing ({missing[0]} ...)")
                if extra:   bits.append(f"{len(extra)} stale ({extra[0]} ...)")
                if changed: bits.append(f"{len(changed)} changed ({changed[0]} ...)")
                err("C26-manifest", "manifest is out of date: " + ", ".join(bits)
                                    + " — run make prompts")
            else:
                t = man.get("totals") or {}
                ok("C26-manifest", f"{t.get('images_specified', len(have))} images "
                                   f"specified, {t.get('outstanding', '?')} outstanding, "
                                   "manifest matches the recipes")
        # Every recipe must have a prompt sheet, or Phase 5 is not actually done.
        no_sheet = [rid for rid in sorted(recipes)
                    if not (ROOT/"assets/image-prompts"/f"{rid}.md").exists()]
        if no_sheet:
            err("C26-manifest", f"{len(no_sheet)} recipes have no prompt sheet "
                                f"({no_sheet[0]} ...) — run make prompts")

    # C20 — EPUB. epubcheck is not available here, so this reads the EPUB
    # builder's own structural report and says so rather than claiming the
    # official validator passed.
    ef = ROOT/"quality-assurance/epub-report.json"
    if not ef.exists():
        warn("C20-epub", "no EPUB built yet — run make epub")
    else:
        try:
            er = json.loads(ef.read_text(encoding="utf-8"))
        except Exception as exc:
            err("C20-epub", f"epub report cannot be read: {exc}"); er = None
        if er is not None:
            probs = er.get("structural_problems") or []
            if probs:
                err("C20-epub", f"{len(probs)} structural problems in the EPUB "
                                f"({probs[0]}) — run make epub")
            elif er.get("recipes") != len(recipes):
                err("C20-epub", f"the EPUB holds {er.get('recipes')} recipes, the "
                                f"sources hold {len(recipes)} — run make epub")
            else:
                ok("C20-epub", f"{er['documents']} documents, {er['recipes']} recipes, "
                               f"{er['bytes']//1024} KB; structural checks pass. "
                               "epubcheck itself has not been run.")

    # C23 — rights register
    if (ROOT/"marketing/RIGHTS_REGISTER.md").exists(): ok("C23-rights", "rights register present")
    else: warn("C23-rights", "marketing/RIGHTS_REGISTER.md not written yet")

    # C28 — every region string lands in the register
    # A free-text region that matches none of the sixteen headings would drop the
    # recipe out of 'Register op streek' without any other symptom.
    regs = load("content/regions.yaml")
    sys.path.insert(0, str(ROOT/"scripts/build"))
    import indexes as IDX
    lost = []
    for rid, r in sorted(recipes.items()):
        keys, _ = IDX.region_keys(r.get("region"), regs)
        if not keys: lost.append(f"{rid} ('{r.get('region')}')")
    if lost:
        err("C28-regions", f"{len(lost)} recipes have a region that matches none of the "
                           f"sixteen in content/regions.yaml ({lost[0]} ...) — add the "
                           f"place name there or correct the recipe")
    else:
        ok("C28-regions", f"all {len(recipes)} regions map to the "
                          f"{len(regs['regions'])} headings in the register")

    # C29 — the matter is complete, and nothing in it points at a recipe that
    # does not exist. A menu naming a missing id would print the raw code.
    import build as BUILD
    matter = BUILD.load_matter()
    needed = ([m for m, _, _ in BUILD.FRONT] + [m for m, _, _ in BUILD.BACK]
              + [m for m, _, _ in BUILD.BACK_TAIL] + ["copyright"])
    absent = [m for m in needed if m not in matter]
    if absent:
        err("C29-matter", f"the book is assembled from matter files that are missing: "
                          f"{', '.join(absent)}")
    bad_refs = []
    for mid, d in sorted(matter.items()):
        for code in sorted(set(re.findall(r"\bR\d{3}\b", json.dumps(d, ensure_ascii=False)))):
            if code not in recipes: bad_refs.append(f"{mid} -> {code}")
    if bad_refs:
        err("C29-matter", f"{len(bad_refs)} cross-references in the front and back matter "
                          f"point at a recipe that does not exist ({bad_refs[0]} ...)")
    reg_ids = {r["id"] for r in IDX.build(
        [recipes[i["id"]] for i in idx["recipes"] if i["id"] in recipes],
        chapters, matter.get("menus"), regs, lambda rid: "0")}
    toc_ids = {r["id"] for r in BUILD.REGISTER_ROWS}
    if reg_ids != toc_ids:
        err("C29-matter", f"the contents page and the registers disagree: "
                          f"{sorted(reg_ids ^ toc_ids)}")
    elif not absent and not bad_refs:
        ok("C29-matter", f"{len(matter)} matter files, {len(reg_ids)} registers, "
                         f"every cross-reference resolves")

    # C30 — the marketing package makes no claim the project cannot support.
    # The rule is the brief's; the enforcement is lint_marketing.py, run here so
    # that a claim about awards, sales, ratings or kitchen testing fails the same
    # build as a missing ingredient.
    import lint_marketing as MK
    mk_e, mk_w, mk_msg, mk_n = MK.run()
    for m in mk_e: err("C30-marketing", m)
    for m in mk_w: warn("C30-marketing", m)
    if not mk_e: ok("C30-marketing", mk_msg)

    # C14 — nutrition is computed, never authored
    for rid, r in recipes.items():
        if "nutrition" in r:
            err("C14-nutrition", f"{rid}: nutrition is written into the source file. "
                                 f"It must be computed — remove the key.")

    report = {
      "run_at": datetime.datetime.now().isoformat(timespec="seconds"),
      "recipes_checked": n, "errors": len(E), "warnings": len(W),
      "checks": summarise(), "error_list": E, "warning_list": W,
    }
    (ROOT/"quality-assurance/validation-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")

    for e in E[:40]: print(f"  ERROR  [{e['check']}] {e['msg']}")
    if len(E) > 40: print(f"  ... and {len(E)-40} more errors")
    for w in W[:25]: print(f"  warn   [{w['check']}] {w['msg']}")
    if len(W) > 25: print(f"  ... and {len(W)-25} more warnings")
    print(f"\n{n} recipes checked — {len(E)} errors, {len(W)} warnings")
    return 1 if E else 0

OKS = []
def ok(code, msg): OKS.append({"check": code, "msg": msg})

# Allowed keys per scope. Deliberately hand-maintained: generating this from the
# files that exist would bless every typo already in them.
SCHEMA_KEYS = {
 "recipe": {"id","slug","chapter","title_nl","name_darija","name_ar","region",
            "region_confidence","difficulty","servings","times","intro","equipment",
            "ingredients","steps","chefs_secrets","variations","serving","storage",
            "allergens","cross_refs","verification","sources","images",
            "nutrition_hints","_file"},
 "times": {"prep","cook","rest","rest_label"},
 "verification": {"research_verified","editorially_reviewed","kitchen_tested",
                  "requires_human_verification","open_questions"},
 "storage": {"fridge","freezer","reheat","safety"},
 "images": {"hero","steps"},
 "image": {"id","status","file","caption","credit"},
 "nutrition_hints": {"exclude","add_absorbed","note"},
 "step": {"do","uses","time","heat","sense","done_when","mistake","safety"},
 "ingredient_group": {"group","items"},
 "ingredient": {"qty","unit","item","note","where","substitute","food","optional"},
 "equipment": {"item","alt","safety"},
 "variation": {"kind","traditional","text"},
}

CHECK_NAMES = {
 "C01-count":"Exactly 200 unique recipes","C02-chapters":"All chapters present with planned counts",
 "C03-duplicate":"No unintended duplicates","C04-unused":"Every ingredient used in a step",
 "C05-units":"Units from the allowed set","C06-quantity":"Quantities plausible",
 "C07-steps":"Step count, mandatory fields, times consistent","C08-fields":"No required field missing",
 "C09-halal":"All recipes halal","C10-region":"Regional claims and sources supported",
 "C11-names":"Darija and Arabic names verified or flagged","C12-safety":"Food-safety figures traceable",
 "C13-allergens":"Allergens documented","C14-nutrition":"Nutrition computed and labelled an estimate",
 "C15-images":"Image references valid","C16-links":"Cross-references resolve",
 "C17-clipping":"No clipped text or images","C18-blank":"No unintended blank pages",
 "C19-fonts":"Fonts embedded and licensed","C20-epub":"EPUB validates",
 "C21-editorial":"Editorial budgets","C22-repetition":"No filler or repeated openings",
 "C24-schema":"No unknown keys in a recipe file",
 "C25-glyphs":"Arabic glyphs present in the font","C26-manifest":"Image manifest matches the recipes","C27-index":"Index agrees with the recipe files","C28-regions":"Every region lands in the register","C29-matter":"Front and back matter complete and resolving",
 "C30-marketing":"Marketing claims supportable","C23-rights":"Commercial rights documented","C02-testing":"Kitchen-test claims backed by the log",
}
def summarise():
    out = []
    bad = collections.Counter(e["check"] for e in E)
    wrn = collections.Counter(w["check"] for w in W)
    good = {o["check"] for o in OKS}
    for code, name in sorted(CHECK_NAMES.items()):
        if bad.get(code):
            out.append({"name": name, "status": "fail", "detail": f"{bad[code]} errors"})
        elif wrn.get(code):
            out.append({"name": name, "status": "warn", "detail": f"{wrn[code]} warnings"})
        elif code in good:
            out.append({"name": name, "status": "pass",
                        "detail": next(o["msg"] for o in OKS if o["check"] == code)})
        else:
            out.append({"name": name, "status": "pass", "detail": ""})
    return out

if __name__ == "__main__":
    sys.exit(main())
