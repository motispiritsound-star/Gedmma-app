#!/usr/bin/env python3
"""Data exports: the book's content as machine-readable files.

`make data` writes four files into output/data/. They are generated from the
same YAML the book is built from, so they cannot drift from the printed pages.
Nutrition is computed here exactly as it is for print, and every row that
carries it also carries the word 'schatting' -- a spreadsheet that outlives this
repository must not look like laboratory data.
"""
import csv, json, pathlib, sys, datetime
import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/"scripts/validation"))
sys.path.insert(0, str(ROOT/"scripts/build"))
import nutrition as NUT
import indexes as IDX

OUT = ROOT/"output/data"
DISCLAIMER = ("Berekende schatting uit een algemene voedingsmiddelentabel. "
              "Geen laboratoriumanalyse.")

def load():
    idx = yaml.safe_load((ROOT/"content/recipe-index.yaml").read_text(encoding="utf-8"))
    order = {r["id"]: i for i, r in enumerate(idx["recipes"])}
    rs = []
    for p in sorted((ROOT/"content/recipes").glob("*.yaml")):
        d = yaml.safe_load(p.read_text(encoding="utf-8"))
        if isinstance(d, dict) and d.get("id"): rs.append(d)
    rs.sort(key=lambda r: order.get(r["id"], 9999))
    return idx, rs

def pages():
    """Printed page numbers, if the book has been paginated."""
    f = ROOT/"quality-assurance/pagination-report.json"
    if not f.exists(): return {}
    return json.loads(f.read_text(encoding="utf-8")).get("pagemap", {})

def main():
    idx, rs = load()
    chapters = {c["key"]: c for c in idx["chapters"]}
    pm = pages()
    OUT.mkdir(parents=True, exist_ok=True)

    for r in rs:
        n, _ = NUT.estimate(r)
        r["_nut"] = n
        r["_allergens"] = sorted(set(NUT.allergens(r)) | set(r.get("allergens") or []))

    # ---------------------------------------------------------------- JSON
    full = {"built": datetime.date.today().isoformat(),
            "book": idx["book"],
            "note": "Nutrition values are computed estimates. " + DISCLAIMER,
            "chapters": idx["chapters"],
            "recipes": []}
    for r in rs:
        d = {k: v for k, v in r.items() if not k.startswith("_")}
        d["nutrition"] = dict(r["_nut"], disclaimer=DISCLAIMER)
        d["allergens"] = r["_allergens"]
        d["page"] = pm.get(r["id"])
        full["recipes"].append(d)
    (OUT/"recipes.json").write_text(json.dumps(full, ensure_ascii=False, indent=1),
                                    encoding="utf-8")

    # ----------------------------------------------------------------- CSV
    with (OUT/"recipes.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["id","hoofdstuk","hoofdstuk_nr","titel_nl","naam_darija","naam_ar",
                    "streek","streek_zekerheid","niveau","personen","voorbereiden_min",
                    "bereiden_min","rusten_min","totaal_min","ingredienten","stappen",
                    "allergenen","kcal_pp","pagina","beeld_gereed","onderzocht",
                    "redactioneel_nagelopen","in_keuken_getest","menselijke_controle_nodig"])
        for r in rs:
            t = r["times"]; tot = sum(int(t.get(k) or 0) for k in ("prep","cook","rest"))
            v = r.get("verification") or {}
            im = r.get("images") or {}
            ready = (im.get("hero") or {}).get("status") == "ready"
            w.writerow([r["id"], r["chapter"], chapters[r["chapter"]]["number"],
                        r["title_nl"], r["name_darija"], r.get("name_ar") or "",
                        r.get("region"), r.get("region_confidence"), r.get("difficulty"),
                        r.get("servings"), t.get("prep"), t.get("cook"), t.get("rest"), tot,
                        sum(len(g["items"]) for g in r["ingredients"]), len(r["steps"]),
                        "; ".join(r["_allergens"]), r["_nut"]["kcal"],
                        pm.get(r["id"], ""), "ja" if ready else "nee",
                        *["ja" if v.get(k) else "nee" for k in
                          ("research_verified","editorially_reviewed","kitchen_tested",
                           "requires_human_verification")]])

    with (OUT/"nutrition.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["id","titel_nl","personen","kcal_pp","eiwit_g_pp","koolhydraten_g_pp",
                    "vet_g_pp","vezels_g_pp","allergenen","basis"])
        for r in rs:
            n = r["_nut"]
            w.writerow([r["id"], r["title_nl"], n["servings"], n["kcal"], n["protein_g"],
                        n["carb_g"], n["fat_g"], n["fibre_g"],
                        "; ".join(r["_allergens"]), DISCLAIMER])

    # Every ingredient line in the book: what a buyer, a translator or a
    # nutritionist asks for first.
    with (OUT/"ingredients.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["recept_id","titel_nl","groep","hoeveelheid","eenheid","ingredient",
                    "opmerking","vervanging","inkoop"])
        for r in rs:
            for g in r["ingredients"]:
                for i in g["items"]:
                    w.writerow([r["id"], r["title_nl"], g["group"], i.get("qty",""),
                                i.get("unit",""), i.get("item",""), i.get("note",""),
                                i.get("substitute",""), i.get("where","")])

    sizes = {p.name: p.stat().st_size for p in sorted(OUT.glob("*"))
             if p.suffix in (".csv", ".json")}
    for k, v in sizes.items(): print(f"  {k:20s} {v//1024:5d} KB")
    print(f"data: {len(rs)} recipes into {OUT.relative_to(ROOT)}"
          + ("" if pm else "  (no page numbers yet — run make html first)"))

if __name__ == "__main__":
    main()
