#!/usr/bin/env python3
"""Builds the reflowable EPUB 3 edition.

Not a converted PDF. The print edition is a fixed grid of 200 x 260 mm sheets
with folios, running heads and eight registers that cite page numbers; none of
that survives reflow, and pretending otherwise is how a 'digital edition' ends
up being a photograph of a book. So this builder writes its own XHTML from the
same YAML, with its own stylesheet, and makes two deliberate substitutions:

  * the registers link to the recipe instead of naming a page, because in a
    reflowable book there is no page to name;
  * the reserved image areas become labelled placeholder blocks that say what
    has to be shot, at what size -- they do not pretend an image exists.

epubcheck is not available in this environment, so this script runs its own
structural checks (zip order, stored mimetype, every manifest item present,
every internal link resolving, every document well-formed XML) and says plainly
in the result that the official validator has not been run.
"""
import datetime, html, json, pathlib, re, sys, uuid, zipfile
import xml.etree.ElementTree as ET
import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/"scripts/validation"))
sys.path.insert(0, str(ROOT/"scripts/build"))
import nutrition as NUT
import indexes as IDX
import build as BUILD

OUT = ROOT/"output/epub"
FONTS = ["cormorant-garamond-latin-400-normal.woff2",
         "cormorant-garamond-latin-600-normal.woff2",
         "eb-garamond-latin-400-normal.woff2",
         "eb-garamond-latin-400-italic.woff2",
         "eb-garamond-latin-600-normal.woff2",
         "inter-latin-400-normal.woff2",
         "inter-latin-600-normal.woff2",
         "amiri-arabic-400-normal.woff2"]

def esc(t):
    return html.escape(str(t if t is not None else ""), quote=False)

def inline(t):
    """Escape, then the little markup the sources use: **bold**, *italic*."""
    t = esc(BUILD.para(t))
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    return t

# --------------------------------------------------------------- documents
XHTML = ('<?xml version="1.0" encoding="utf-8"?>\n'
         '<!DOCTYPE html>\n'
         '<html xmlns="http://www.w3.org/1999/xhtml" '
         'xmlns:epub="http://www.idpf.org/2007/ops" lang="{lang}" xml:lang="{lang}">\n'
         '<head><meta charset="utf-8"/><title>{title}</title>'
         '<link rel="stylesheet" type="text/css" href="../css/epub.css"/></head>\n'
         '<body epub:type="{kind}">\n{body}\n</body>\n</html>\n')

class Book:
    def __init__(self):
        self.idx = yaml.safe_load((ROOT/"content/recipe-index.yaml").read_text(encoding="utf-8"))
        self.book = self.idx["book"]
        self.lang = self.book.get("language", "nl")
        self.chapters = {c["key"]: c for c in self.idx["chapters"]}
        order = {r["id"]: i for i, r in enumerate(self.idx["recipes"])}
        rs = []
        for p in sorted((ROOT/"content/recipes").glob("*.yaml")):
            d = yaml.safe_load(p.read_text(encoding="utf-8"))
            if isinstance(d, dict) and d.get("id"): rs.append(d)
        rs.sort(key=lambda r: order.get(r["id"], 9999))
        self.recipes = rs
        self.byid = {r["id"]: r for r in rs}
        self.matter = BUILD.load_matter()
        self.regions = yaml.safe_load((ROOT/"content/regions.yaml").read_text(encoding="utf-8"))
        for r in rs:
            n, _ = NUT.estimate(r)
            r["_nut"] = n
            r["_allergens"] = sorted(set(NUT.allergens(r)) | set(r.get("allergens") or []))
        self.docs = []          # (href, title, kind, xhtml, in_toc, toc_level)

    # --- a cross-reference becomes a link, not a page number -------------
    def link(self, rid, text=None):
        r = self.byid.get(rid)
        if not r: return esc(rid)
        return f'<a href="{rid.lower()}.xhtml">{esc(text or IDX.dishname(r["title_nl"]))}</a>'

    def refs(self, t):
        return re.sub(r"\bR\d{3}\b", lambda m: self.link(m.group(0)), t)

    def add(self, href, title, kind, body, toc=True, level=1):
        self.docs.append({"href": href, "title": title, "kind": kind, "toc": toc,
                          "level": level,
                          "xhtml": XHTML.format(lang=self.lang, title=esc(title),
                                                kind=kind, body=body)})

# ------------------------------------------------------------- front matter
def front(B):
    cover_png = ROOT/"output/covers/cover-1-zellige.png"
    if cover_png.exists():
        B.add("cover.xhtml", "Omslag", "cover",
              '<section class="cover"><img src="../images/cover.png" '
              f'alt="{esc(B.book["title"])}"/></section>', toc=False)
    bk = B.book
    B.add("titlepage.xhtml", bk["title"], "titlepage",
          f'<section class="tp"><h1>{esc(bk["title"])}</h1>'
          f'<p class="sub">{esc(bk["subtitle"])}</p>'
          f'<p class="tag">{esc(bk["tagline"])}</p></section>')
    cr = B.matter["copyright"]
    rows = "".join(f'<dt>{esc(r["label"])}</dt><dd>{inline(r["value"])}</dd>'
                   for r in cr["rows"])
    notes = "".join(f'<h3>{esc(n["label"])}</h3><p>{inline(n["text"])}</p>'
                    for n in cr["notices"])
    B.add("copyright.xhtml", cr["title_nl"], "copyright-page",
          f'<h1>{esc(cr["title_nl"])}</h1><dl class="rows">{rows}</dl>{notes}'
          f'<div class="box box--warn"><p>{inline(cr["closing"])}</p></div>')
    for mid, tpl, kw in BUILD.FRONT:
        d = B.matter[mid]
        B.add(f"f-{mid}.xhtml", d["title_nl"], "frontmatter", matter_body(B, mid, d, kw))

def matter_body(B, mid, d, kw):
    out = [f'<h1>{esc(d["title_nl"])}</h1>']
    if d.get("standfirst"): out.append(f'<p class="stand">{inline(d["standfirst"])}</p>')
    if d.get("intro"): out.append(f'<p class="intro">{B.refs(inline(d["intro"]))}</p>')
    for p in d.get("body") or []:
        out.append(f'<p>{B.refs(inline(p))}</p>')
    if d.get("tiers"):
        out.append(f'<h2>{esc(d["tiers_title"])}</h2>')
        if d.get("tiers_intro"): out.append(f'<p>{inline(d["tiers_intro"])}</p>')
        out.append('<dl class="rows">' + "".join(
            f'<dt>{esc(t["label"])}</dt><dd>{B.refs(inline(t["meaning"]))}</dd>'
            for t in d["tiers"]) + '</dl>')
    for s in d.get("sections") or []:
        out.append(f'<h2>{esc(s["heading"])}</h2><p>{B.refs(inline(s["body"]))}</p>')
    fields = dict(kw).get("fields")
    for it in d.get("items") or []:
        out.append(f'<h2>{esc(it["name_nl"])}</h2>')
        sub = []
        if it.get("darija"): sub.append(f'<em>{esc(it["darija"])}</em>')
        if it.get("arabic"): sub.append(f'<span class="ar" lang="ar" dir="rtl">'
                                        f'{esc(it["arabic"])}</span>')
        if sub: out.append('<p class="eyebrow">' + " &#183; ".join(sub) + '</p>')
        if fields:
            for key, lab in fields:
                if it.get(key):
                    out.append(f'<p><strong>{esc(lab)}.</strong> '
                               f'{B.refs(inline(it[key]))}</p>')
        if it.get("body"): out.append(f'<p>{B.refs(inline(it["body"]))}</p>')
        if it.get("see"):
            out.append('<p class="eyebrow">Zie ' +
                       " &#183; ".join(B.link(x) for x in it["see"]) + '</p>')
    if d.get("closing"): out.append(f'<p>{B.refs(inline(d["closing"]))}</p>')
    return "\n".join(out)

# ------------------------------------------------------------------- body
def body(B):
    seen = set()
    for r in B.recipes:
        ch = B.chapters[r["chapter"]]
        if r["chapter"] not in seen:
            seen.add(r["chapter"])
            rows = "".join(
              f'<li>{B.link(x["id"], IDX.dishname(x["title_nl"]))} '
              f'<span class="d">{esc(x["name_darija"])}</span></li>'
              for x in B.idx["recipes"] if x["chapter"] == ch["key"])
            stand = BUILD.CHAPTER_STANDFIRSTS.get(ch["key"], "")
            B.add(f'c{ch["number"]:02d}.xhtml', ch["title_nl"], "chapter",
                  f'<p class="eyebrow">Hoofdstuk {ch["number"]} &#183; '
                  f'{ch["recipe_count"]} recepten</p>'
                  f'<h1>{esc(ch["title_nl"])}</h1>'
                  f'<p class="stand">{inline(stand)}</p>'
                  f'<ul class="list">{rows}</ul>')
        B.add(f'{r["id"].lower()}.xhtml', r["title_nl"], "chapter",
              recipe_body(B, r, ch), level=2)

def recipe_body(B, r, ch):
    S = yaml.safe_load((ROOT/"translations/nl/strings.yaml").read_text(encoding="utf-8"))
    t = r["times"]
    o = [f'<p class="eyebrow">{esc(r["name_darija"])}</p>',
         f'<h1>{esc(r["title_nl"])}</h1>']
    if r.get("name_ar"):
        o.append(f'<p class="ar" lang="ar" dir="rtl">{esc(r["name_ar"])}</p>')
    o.append(f'<p class="eyebrow">{esc(BUILD.region_line(r, S))}</p>')
    im = r.get("images") or {}
    hero = im.get("hero") or {}
    if hero.get("status") == "ready" and hero.get("file"):
        o.append(f'<p><img src="../images/{esc(hero["file"])}" '
                 f'alt="{esc(r["title_nl"])}"/></p>')
    else:
        o.append(f'<div class="ph">Beeld nog te maken<br/>{esc(hero.get("id",""))}'
                 f'<br/>prompt in assets/image-prompts/{esc(r["id"])}.md</div>')
    cells = [(S["difficulty"], r["difficulty"].capitalize()),
             (S["prep"], BUILD.mins(t.get("prep"))),
             (S["cook"], BUILD.mins(t.get("cook"))),
             ((t.get("rest_label") or S["rest"]).capitalize(),
              BUILD.mins(t.get("rest")) if t.get("rest") else "&#8211;"),
             (S["total"], BUILD.mins(sum(int(t.get(k) or 0)
                                         for k in ("prep","cook","rest")))),
             (S["servings"], f'{r["servings"]} {S["persons"]}')]
    o.append('<p class="meta">' + "".join(
        f'<span>{esc(k)} <b>{v}</b></span>' for k, v in cells) + '</p>')
    o.append(f'<p class="intro">{B.refs(inline(r["intro"]))}</p>')

    o.append(f'<h3>{esc(S["ingredients"])}</h3>')
    for g in r["ingredients"]:
        if len(r["ingredients"]) > 1:
            o.append(f'<p class="gname">{esc(g["group"].replace("_"," ").capitalize())}</p>')
        o.append('<ul class="ing">' + "".join(
            f'<li><span class="q">{esc(BUILD.qty(i))}</span> {esc(i["item"])}'
            + (f' <span class="note">{B.refs(inline(i["note"]))}</span>' if i.get("note") else "")
            + '</li>' for i in g["items"]) + '</ul>')
    src = [i for g in r["ingredients"] for i in g["items"]
           if i.get("where") or i.get("substitute")]
    if src:
        o.append('<div class="box"><p>' + "</p><p>".join(
            f'<strong>{esc(i["item"])}.</strong> '
            + (f'{esc(S["instead"])}: {B.refs(inline(i["substitute"]))} ' if i.get("substitute") else "")
            + (B.refs(inline(i["where"])) if i.get("where") else "")
            for i in src) + '</p></div>')

    eq = r.get("equipment") or []
    if eq:
        o.append(f'<h3>{esc(S["equipment"])}</h3><ul>' + "".join(
            f'<li>{esc(e["item"])}'
            + (f' &#8212; {esc(S["or_use"])} {esc(e["alt"])}' if e.get("alt") else "")
            + '</li>' for e in eq) + '</ul>')
        safe = [e["safety"] for e in eq if e.get("safety")]
        if safe:
            o.append('<div class="box box--warn"><p>' + " ".join(esc(x) for x in safe)
                     + '</p></div>')

    o.append(f'<h3>{esc(S["method"])}</h3><ol class="steps">')
    for s in r["steps"]:
        bits = [B.refs(inline(s["do"]))]
        cond = " &#183; ".join(x for x in [esc(s.get("time")), esc(s.get("heat"))] if x)
        tail = []
        # The time-and-heat note is a label, not part of the sentence that
        # follows it, so it keeps a separator of its own.
        if cond: tail.append(f'<em>{cond}</em> &#8212;')
        if s.get("sense"): tail.append(inline(s["sense"]))
        if s.get("done_when"): tail.append(f'<b>{inline(s["done_when"])}</b>')
        if tail: bits.append(f'<span class="sense">{" ".join(tail)}</span>')
        if s.get("mistake"):
            bits.append(f'<span class="pitfall">{esc(S["pitfall"])} {inline(s["mistake"])}</span>')
        o.append("<li>" + " ".join(bits) + "</li>")
    o.append("</ol>")
    for st in (im.get("steps") or []):
        if st.get("status") != "ready":
            o.append(f'<div class="ph">Beeld nog te maken &#183; {esc(st.get("id",""))}'
                     f'<br/>{esc(st.get("caption",""))}</div>')

    if r.get("chefs_secrets"):
        o.append(f'<h3>{esc(S["secrets"])}</h3><ol>' + "".join(
            f'<li>{B.refs(inline(x))}</li>' for x in r["chefs_secrets"]) + '</ol>')
    if r.get("serving"):
        o.append(f'<h3>{esc(S["serving"])}</h3><p>{B.refs(inline(r["serving"]))}</p>')
    if r.get("variations"):
        o.append(f'<h3>{esc(S["variations"])}</h3><dl class="rows">' + "".join(
            f'<dt>{esc(S["variation_kind"].get(v["kind"], v["kind"]))}'
            + ("" if v.get("traditional") else f' &#183; {esc(S["not_traditional"])}')
            + f'</dt><dd>{B.refs(inline(v["text"]))}</dd>' for v in r["variations"]) + '</dl>')
    st = r.get("storage") or {}
    if st:
        o.append(f'<h3>{esc(S["storage"])}</h3><dl class="rows">' + "".join(
            f'<dt>{esc(S[k])}</dt><dd>{inline(st[k])}</dd>'
            for k in ("fridge","freezer","reheat","safety") if st.get(k)) + '</dl>')
    n = r["_nut"]
    o.append('<p class="nutri">'
             f'<b>{n["kcal"]}</b> kcal &#183; '
             f'<b>{BUILD.nl_num(n["protein_g"])}</b> g {esc(S["protein"])} &#183; '
             f'<b>{BUILD.nl_num(n["carb_g"])}</b> g {esc(S["carbs"])} &#183; '
             f'<b>{BUILD.nl_num(n["fat_g"])}</b> g {esc(S["fat"])} &#183; '
             f'<b>{BUILD.nl_num(n["fibre_g"])}</b> g {esc(S["fibre"])}<br/>'
             f'<em>{esc(BUILD.para(S["nutrition_disclaimer"]))}</em><br/>'
             f'{esc(S["allergens"])}: '
             + (", ".join(esc(a).replace("_"," ") for a in r["_allergens"])
                if r["_allergens"] else esc(S["no_allergens"]))
             + f'. {esc(BUILD.para(S["allergen_note"]))}</p>')
    return "\n".join(o)

# -------------------------------------------------------------- back matter
def back(B):
    for mid, tpl, kw in BUILD.BACK:
        d = B.matter[mid]
        if mid == "menus":
            bd = menus_body(B, d)
        elif mid == "glossary":
            bd = glossary_body(B, d)
        else:
            bd = matter_body(B, mid, d, kw)
        B.add(f"b-{mid}.xhtml", d["title_nl"], "backmatter", bd)
    for reg in IDX.build(B.recipes, B.chapters, B.matter["menus"], B.regions,
                         lambda rid: ""):
        B.add(f'{reg["id"]}.xhtml', reg["title"], "index", register_body(B, reg))
    bib = json.loads((ROOT/"research/bibliography.json").read_text(encoding="utf-8"))
    B.add("b-sources.xhtml", B.matter["sources"]["title_nl"], "bibliography",
          sources_body(B, bib))
    for mid in ("acknowledgments",):
        d = B.matter[mid]
        B.add(f"b-{mid}.xhtml", d["title_nl"], "acknowledgments",
              matter_body(B, mid, d, {}))
    d = B.matter["colophon"]
    rows = "".join(f'<dt>{esc(r["label"])}</dt><dd>{inline(r["value"])}</dd>'
                   for r in d["rows"])
    B.add("b-colophon.xhtml", d["title_nl"], "colophon",
          f'<h1>{esc(d["title_nl"])}</h1><p class="stand">{inline(d["standfirst"])}</p>'
          f'<dl class="rows">{rows}</dl>'
          f'<div class="box"><p>{inline(d["note"])}</p></div>')

def menus_body(B, d):
    o = [f'<h1>{esc(d["title_nl"])}</h1>',
         f'<p class="stand">{inline(d["standfirst"])}</p>',
         f'<p class="intro">{B.refs(inline(d["intro"]))}</p>']
    for mu in d["menus"]:
        o.append(f'<h2>{esc(mu["title_nl"])}</h2>')
        o.append(f'<p class="eyebrow">{esc(mu["occasion"])} &#183; '
                 f'{esc(mu["serves"])} personen</p>')
        if mu.get("note"): o.append(f'<p><em>{B.refs(inline(mu["note"]))}</em></p>')
        for c in mu["courses"]:
            o.append(f'<p class="gname">{esc(c["label"])}</p><ul class="list">' +
                     "".join(f'<li>{B.link(x)}</li>' for x in c["items"]) + '</ul>')
        o.append('<p class="gname">Werkplan</p><dl class="rows">' + "".join(
            f'<dt>{esc(p["when"])}</dt><dd>{B.refs(inline(p["do"]))}</dd>'
            for p in mu["plan"]) + '</dl>')
    o.append(f'<p>{inline(d["closing"])}</p>')
    return "\n".join(o)

def glossary_body(B, d):
    o = [f'<h1>{esc(d["title_nl"])}</h1>',
         f'<p class="stand">{inline(d["standfirst"])}</p>',
         f'<p>{inline(d["intro"])}</p>']
    letter = None
    for e in sorted(d["entries"], key=lambda e: IDX.sortkey(e["term"])):
        L = IDX.letter(e["term"])
        if L != letter:
            if letter is not None: o.append("</ul>")
            letter = L
            o.append(f'<h2>{esc(L)}</h2><ul class="list gl">')
        ar = (f' <span class="ar" lang="ar" dir="rtl">{esc(e["arabic"])}</span>'
              if e.get("arabic") else "")
        o.append(f'<li><b>{esc(e["term"])}</b>{ar} &#8212; {B.refs(esc(e["nl"]))}</li>')
    o.append("</ul>")
    o.append(f'<p>{inline(d["closing"])}</p>')
    return "\n".join(o)

def register_body(B, reg):
    o = [f'<h1>{esc(reg["title"])}</h1>',
         f'<p class="stand">{inline(reg["standfirst"])}</p>',
         '<div class="box"><p>' + inline(reg["note"]) +
         ' In deze editie verwijst elk item naar het recept zelf; een '
         'herschikbaar boek heeft geen vaste paginanummers.</p></div>']
    for g in reg["groups"]:
        if g.get("label"):
            o.append(f'<h2>{esc(g["label"])}'
                     + (' <em>(vervolg)</em>' if g.get("part") else '') + '</h2>')
        o.append('<ul class="list">' + "".join(
            f'<li>{B.link_text(e)}</li>' for e in g["entries"]) + '</ul>')
    return "\n".join(o)

def sources_body(B, bib):
    d = B.matter["sources"]
    o = [f'<h1>{esc(d["title_nl"])}</h1>',
         f'<p class="stand">{inline(d["standfirst"])}</p>']
    o += [f'<p>{inline(p)}</p>' for p in d["body"]]
    for grp in BUILD.bib_groups(bib):
        o.append(f'<h2>{esc(grp["label"])}</h2><p>{inline(grp["note"])}</p>')
        for e in grp["entries"]:
            tag = (f' <em>[{esc(e["status_label"])}]</em>' if e["status_label"] else "")
            com = f' {inline(e["comment"])}' if e.get("comment") else ""
            o.append(f'<p>{e["line"]}{tag}{com}</p>')
    return "\n".join(o)

# ------------------------------------------------------------------ package
def nav(B):
    items = []
    for d in B.docs:
        if not d["toc"]: continue
        items.append((d["level"], f'<a href="{d["href"]}">{esc(d["title"])}</a>'))
    out, i = [], 0
    while i < len(items):
        lvl, a = items[i]
        kids = []
        j = i + 1
        while j < len(items) and items[j][0] > lvl:
            kids.append(items[j][1]); j += 1
        out.append("<li>" + a + ("<ol>" + "".join(f"<li>{k}</li>" for k in kids) + "</ol>"
                                 if kids else "") + "</li>")
        i = j
    first = next((d["href"] for d in B.docs if d["kind"] == "chapter"), "titlepage.xhtml")
    land = ('<nav epub:type="landmarks" hidden="hidden"><h2>Wegwijzer</h2><ol>'
            f'<li><a epub:type="toc" href="nav.xhtml">Inhoud</a></li>'
            f'<li><a epub:type="bodymatter" href="{first}">Begin van het boek</a></li>'
            '</ol></nav>')
    return XHTML.format(lang=B.lang, title="Inhoud", kind="frontmatter",
                        body=('<nav epub:type="toc" id="toc"><h1>Inhoud</h1><ol>'
                              + "".join(out) + "</ol></nav>" + land))

def opf(B, uid, has_cover):
    mod = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    man = ['<item id="nav" href="text/nav.xhtml" media-type="application/xhtml+xml" '
           'properties="nav"/>',
           '<item id="css" href="css/epub.css" media-type="text/css"/>']
    for i, f in enumerate(FONTS):
        man.append(f'<item id="font{i}" href="fonts/{f}" media-type="font/woff2"/>')
    if has_cover:
        man.append('<item id="coverimg" href="images/cover.png" media-type="image/png" '
                   'properties="cover-image"/>')
    spine = []
    for i, d in enumerate(B.docs):
        iid = f"d{i:03d}"
        man.append(f'<item id="{iid}" href="text/{d["href"]}" '
                   f'media-type="application/xhtml+xml"/>')
        spine.append(f'<itemref idref="{iid}"/>')
    spine.insert(1 if has_cover else 0, '<itemref idref="nav"/>')
    bk = B.book
    return ('<?xml version="1.0" encoding="utf-8"?>\n'
            '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" '
            f'unique-identifier="pub-id" xml:lang="{B.lang}">\n'
            '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n'
            f'<dc:identifier id="pub-id">urn:uuid:{uid}</dc:identifier>\n'
            f'<dc:title>{esc(bk["title"])}</dc:title>\n'
            f'<dc:subtitle id="sub">{esc(bk["subtitle"])}</dc:subtitle>\n'
            f'<dc:language>{B.lang}</dc:language>\n'
            f'<dc:date>{datetime.date.today().isoformat()}</dc:date>\n'
            f'<meta property="dcterms:modified">{mod}</meta>\n'
            '<meta property="schema:accessMode">textual</meta>\n'
            '<meta property="schema:accessModeSufficient">textual</meta>\n'
            '<meta property="schema:accessibilityFeature">structuralNavigation</meta>\n'
            '<meta property="schema:accessibilityFeature">readingOrder</meta>\n'
            '<meta property="schema:accessibilityHazard">none</meta>\n'
            '<meta property="schema:accessibilitySummary">Volledig tekstueel. De '
            'fotografie is nog niet gemaakt; waar beeld komt, staat een tekstueel '
            'kader dat zegt wat daar hoort.</meta>\n'
            + ('<meta name="cover" content="coverimg"/>\n' if has_cover else '')
            + '</metadata>\n<manifest>\n' + "\n".join(man)
            + '\n</manifest>\n<spine>\n' + "\n".join(spine) + '\n</spine>\n</package>\n')

CONTAINER = ('<?xml version="1.0" encoding="utf-8"?>\n'
             '<container version="1.0" '
             'xmlns="urn:oasis:names:tc:opendocument:xmlns:container">\n'
             '<rootfiles><rootfile full-path="OEBPS/package.opf" '
             'media-type="application/oebps-package+xml"/></rootfiles>\n</container>\n')

# ---------------------------------------------------------------- assembly
def main():
    B = Book()
    # A register entry carries the recipe id it points at, so this edition can
    # link where the printed one names a page.
    B.link_text = lambda e: (B.link(e.get("rid",""), e["text"])
                             + (f' <span class="d">{esc(e["hint"])}</span>'
                                if e.get("hint") else ""))
    front(B); body(B); back(B)

    OUT.mkdir(parents=True, exist_ok=True)
    epub = OUT/"moroccan-kitchen-nl.epub"
    uid = uuid.uuid5(uuid.NAMESPACE_URL, "https://example.invalid/the-moroccan-kitchen/nl")
    cover_png = ROOT/"output/covers/cover-1-zellige.png"
    has_cover = cover_png.exists()

    problems = []
    hrefs = {d["href"] for d in B.docs}
    for d in B.docs:                      # well-formed XML, and links that resolve
        try:
            ET.fromstring(d["xhtml"].replace("<!DOCTYPE html>", ""))
        except ET.ParseError as ex:
            problems.append(f'{d["href"]}: not well-formed XML — {ex}')
        for target in re.findall(r'href="([^"#]+)(?:#[^"]*)?"', d["xhtml"]):
            if target.endswith(".xhtml") and target not in hrefs:
                problems.append(f'{d["href"]}: link to missing {target}')

    with zipfile.ZipFile(epub, "w") as z:
        # The mimetype entry must be first and stored, or the file is not an EPUB.
        z.writestr(zipfile.ZipInfo("mimetype"), "application/epub+zip",
                   compress_type=zipfile.ZIP_STORED)
        def w(name, data):
            z.writestr(name, data, compress_type=zipfile.ZIP_DEFLATED)
        w("META-INF/container.xml", CONTAINER)
        w("OEBPS/package.opf", opf(B, uid, has_cover))
        w("OEBPS/text/nav.xhtml", nav(B))
        w("OEBPS/css/epub.css", (ROOT/"styles/epub.css").read_text(encoding="utf-8"))
        for f in FONTS:
            w(f"OEBPS/fonts/{f}", (ROOT/"assets/fonts"/f).read_bytes())
        for lic in sorted((ROOT/"assets/fonts/licenses").glob("*.txt")):
            w(f"OEBPS/fonts/licenses/{lic.name}", lic.read_bytes())
        if has_cover:
            w("OEBPS/images/cover.png", cover_png.read_bytes())
        for d in B.docs:
            w(f'OEBPS/text/{d["href"]}', d["xhtml"])

    size = epub.stat().st_size
    report = {"file": str(epub.relative_to(ROOT)), "bytes": size,
              "documents": len(B.docs), "recipes": len(B.recipes),
              "fonts": len(FONTS), "cover_image": has_cover,
              "structural_problems": problems,
              "epubcheck": "not run — epubcheck is not available in this "
                           "environment. These are this builder's own checks: "
                           "stored mimetype first, every document well-formed "
                           "XML, every internal link resolving, every manifest "
                           "item written. An official epubcheck run is still "
                           "required before publication."}
    (ROOT/"quality-assurance/epub-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f'epub: {report["file"]}  ({size//1024} KB, {len(B.docs)} documents, '
          f'{len(B.recipes)} recipes, cover image: {"yes" if has_cover else "no"})')
    if problems:
        for p in problems[:10]: print(f"  PROBLEM {p}")
        print(f"  {len(problems)} structural problems — see quality-assurance/epub-report.json")
        return 1
    print("  structural checks pass; epubcheck itself has not been run")
    return 0

if __name__ == "__main__":
    sys.exit(main())
