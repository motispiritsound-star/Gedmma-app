#!/usr/bin/env python3
"""Checks the marketing package for claims this project is not entitled to make.

The brief's rule is one line — "marketing must not make unsupported claims about
sales, reviews, awards or recipe testing" — and a rule nobody enforces is a rule
that survives exactly as long as the first draft. So it is enforced here, and
`validate.py` runs it as check C30.

Three kinds of check:

1. Claim patterns banned everywhere under marketing/ (awards, sales figures,
   star ratings, kitchen testing, laboratory analysis).
2. Review and endorsement vocabulary, banned in marketing/copy/ — the text a
   reader sees — but allowed in marketing/plan/, where "send review copies to
   reviewers" is a legitimate thing to plan.
3. Checks driven by live build data: no copy may promise photographs while the
   manifest says none exist; no page or recipe count in reader-facing copy may
   contradict the pagination report; every recipe and image id cited anywhere
   must really exist; and every price must be one of those declared in
   plan/pricing.md.

The last two exist because both drifted in the first draft. An ad briefed
`R158-hero` for chebakia when R158 is a soup, and a hero button named a price
the pricing table did not contain. Both are the kind of error that reaches a
customer.

Two exemptions, both necessary:

* Text inside backticks is skipped, so a document may quote a phrase in order to
  forbid it. That is how this file's own rule table stays legal.
* A banned phrase inside a negation is allowed, because "not cooked in a test
  kitchen" is the opposite of a kitchen-testing claim and the honest copy has to
  be able to say it. Every line allowed this way is printed, so the exemption
  cannot be used quietly.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
MK = ROOT/"marketing"

REQUIRED = [
    "README.md", "RIGHTS_REGISTER.md",
    "copy/titles.md", "copy/product-description.md", "copy/seo.md",
    "copy/landing-page.md", "copy/ads-social.md", "copy/tiktok-scripts.md",
    "copy/emails.md",
    "plan/launch-campaign.md", "plan/content-calendar.md", "plan/free-sample.md",
    "plan/pricing.md", "plan/channels.md",
]

# (pattern, what is wrong with it). Dutch and English, because the copy is Dutch
# and the plans are English.
CLAIMS = [
 (r"bestsell|best[- ]?verkocht|meest verkochte|nummer\s*1\b|#1\b|no\.?\s*1\s",
  "a sales claim: nothing has been sold"),
 (r"bekroon|prijswinnend|award[- ]winning|gelauwerd|onderscheiden met|winnaar van|"
  r"genomineerd", "an award claim: there are no awards"),
 (r"testkeuken|keukengetest|kitchen[- ]tested|test kitchen|in onze keuken getest|"
  r"\bdriemaal getest|elk recept is getest|recepten zijn getest|uitgebreid getest",
  "a kitchen-testing claim: no recipe has been cooked"),
 (r"\b\d[.,]?\d?\s*(?:van de\s*5|/\s*5|uit 5|sterren)|⭐",
  "a star rating: there are no ratings"),
 (r"duizenden lezers|miljoen(?:en)? (?:lezers|exemplaren)|\d+\s*(?:exemplaren verkocht|"
  r"keer verkocht)|\d+\s*(?:reviews|recensies|beoordelingen)\b",
  "an audience or sales figure that does not exist"),
 (r"laboratorium|laboratory[- ]tested|klinisch|wetenschappelijk bewezen",
  "a laboratory or scientific claim: nutrition here is a computed estimate"),
 (r"aanbevolen door|goedgekeurd door|erkend door|met dank aan chef|"
  r"zoals gezien (?:op|in)|as seen (?:on|in)",
  "an endorsement that has not been given"),
 (r"officieel marokkaans|officiële keuken van|authoris|geautoriseerd door",
  "an official status this book does not hold"),
]

COPY_ONLY = [
 (r"\breviews?\b|\brecensie|\bbeoordeling|\btesters?\b|\bendorsement|\bblurb",
  "review or endorsement vocabulary in reader-facing copy"),
 (r"\btodo\b|\btbd\b|\blorem\b|\[\s*(?:naam|insert|placeholder)",
  "an unfinished placeholder in reader-facing copy"),
]

PHOTO = (r"prachtige foto|rijk geïllustreerd|rijk geillustreerd|honderden foto|"
         r"\d{2,3}\s*(?:kleuren)?foto|fotografie van|volledig in kleur|"
         r"beautifully photographed|full[- ]colour photograph")

# A denial is not a claim. "niet in een testkeuken bereid" must be sayable.
NEG = re.compile(r"\b(?:niet|geen|nooit|nergens|zonder|evenmin|not|no|never|"
                 r"without|omit)\b")

CODE_FENCE = re.compile(r"```.*?```", re.S)
INLINE_CODE = re.compile(r"`[^`\n]*`")

def _blank_fence(m):
    """Neutralise a fenced block without moving a single line: each line keeps
    its line number and its blank-or-not state, so the stripped text and the
    original always break into the same paragraphs."""
    return "\n".join("" if not l.strip() else "~" for l in m.group(0).split("\n"))

def strip_code(t):
    """Backticked text is being discussed, not claimed. Line structure is
    preserved exactly, so a reported line number still points at the right
    line and paragraphs stay in step with the original."""
    return INLINE_CODE.sub(" ", CODE_FENCE.sub(_blank_fence, t))

def paragraphs(text):
    """(start_line, text) per paragraph. Dutch sentences wrap across lines, and a
    negation two lines above the phrase it negates still negates it."""
    out, buf, start = [], [], 1
    for num, line in enumerate(text.splitlines(), 1):
        if line.strip():
            if not buf: start = num
            buf.append(line)
        elif buf:
            out.append((start, "\n".join(buf))); buf = []
    if buf: out.append((start, "\n".join(buf)))
    return out

RID = re.compile(r"\bR\d{3}(?:-[a-z0-9-]+)?\b")
PRICE = re.compile(r"\u20ac\s*(\d+,\d\d)")

def load_json(rel, default=None):
    f = ROOT/rel
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else default

def negated(text, m):
    """True if the match sits inside a denial rather than a claim."""
    return bool(NEG.search(text[max(0, m.start()-120):m.start()])
                or NEG.search(text[m.end():m.end()+160]))

def run():
    """Returns (errors, warnings, pass_message). Each entry is a string."""
    E, W, N = [], [], []
    if not MK.is_dir():
        return ["marketing/ does not exist"], [], ""

    files = sorted(p for p in MK.rglob("*.md") if p.is_file())
    have = {str(p.relative_to(MK)) for p in files}
    for need in REQUIRED:
        if need not in have:
            E.append(f"marketing/{need} is missing from the package")

    # Real ids, so a brief cannot name an image or a recipe that does not exist.
    real_ids = {p.stem.split("-")[0] for p in (ROOT/"content/recipes").glob("*.yaml")}
    man = load_json("assets/images/manifest.json", {}) or {}
    real_ids |= {e["id"] for e in (man.get("entries") or [])}

    # Prices are declared once, in the pricing plan, and nowhere else.
    pricing = ROOT/"marketing/plan/pricing.md"
    prices = set(PRICE.findall(pricing.read_text(encoding="utf-8"))) if pricing.exists() else set()
    if not prices:
        E.append("marketing/plan/pricing.md declares no prices, so no price "
                 "elsewhere in the package can be checked")

    delivered = (man.get("totals") or {}).get("ready_with_file", 0)
    pag = load_json("quality-assurance/pagination-report.json", {}) or {}
    cpag = load_json("quality-assurance/compact-qa/pagination-report.json", {}) or {}
    real_pages = {n for n in (pag.get("sheetCount"), cpag.get("sheetCount")) if n}

    for p in files:
        rel = str(p.relative_to(MK))
        is_copy = rel.startswith("copy/")
        full = p.read_text(encoding="utf-8")
        raw = strip_code(full)
        blocks, uncuts = paragraphs(raw), paragraphs(full)
        assert [b[0] for b in blocks] == [u[0] for u in uncuts], \
            f"{rel}: stripping code moved a paragraph; _blank_fence is wrong"
        for (start, block), (_, uncut) in zip(blocks, uncuts):
            low = block.lower()
            def at(m, _s=start, _b=block, _u=uncut):
                src = _u if m.string is _u else _b
                return f"marketing/{rel}:{_s + src[:m.start()].count(chr(10))}"
            for pat, why in CLAIMS:
                m = re.search(pat, low)
                if not m: continue
                if negated(low, m):
                    N.append(f"{at(m)} {m.group(0).strip()!r} (allowed: a denial)")
                else:
                    E.append(f"{at(m)} makes {why} — {m.group(0).strip()!r}")
            if is_copy:
                for pat, why in COPY_ONLY:
                    m = re.search(pat, low)
                    if m:
                        E.append(f"{at(m)} uses {why} — {m.group(0).strip()!r}")
                m = re.search(PHOTO, low)
                if m and delivered == 0:
                    if negated(low, m):
                        N.append(f"{at(m)} {m.group(0).strip()!r} (allowed: a denial)")
                    else:
                        E.append(f"{at(m)} promises photography while the manifest "
                                 f"says 0 images are delivered — {m.group(0).strip()!r}")
            if is_copy:
                # Reader-facing only. A plan document legitimately reasons about
                # other people's page limits: KDP's hardcover cap is a fact about
                # KDP, not a claim about this book.
                for m in re.finditer(r"(\d{3})\s*(?:pagina|pages|blz|p\.)", low):
                    if int(m.group(1)) not in real_pages:
                        E.append(f"{at(m)} claims {m.group(1)} pages; the build "
                                 f"measures {sorted(real_pages)}")
                for m in re.finditer(r"(\d{3})\s*(?:recept|recipe)", low):
                    if m.group(1) != "200":
                        E.append(f"{at(m)} claims {m.group(1)} recipes; "
                                 f"the book has 200")
            for m in RID.finditer(uncut):
                if m.group(0) not in real_ids:
                    E.append(f"{at(m)} cites {m.group(0)}, which is neither a "
                             f"recipe nor an entry in the image manifest")
            if rel != "plan/pricing.md":
                for m in PRICE.finditer(uncut):
                    if m.group(1) not in prices:
                        E.append(f"{at(m)} names a price of {m.group(0)} that "
                                 f"plan/pricing.md does not declare")

    msg = (f"{len(files)} marketing files, no claim about sales, reviews, awards, "
           f"testing or photography that the project cannot support"
           + (f"; {len(N)} denials of such claims, which is the point" if N else ""))
    return E, W, msg, N

def main():
    E, W, msg, N = run()
    for e in E: print(f"  ERROR  {e}")
    for w in W: print(f"  warn   {w}")
    for x in N: print(f"  note   {x}")
    print(f"\n{'FAIL' if E else 'PASS'} — {msg if not E else str(len(E)) + ' problems'}")
    return 1 if E else 0

if __name__ == "__main__":
    sys.exit(main())
