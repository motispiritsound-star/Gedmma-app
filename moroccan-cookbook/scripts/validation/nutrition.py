#!/usr/bin/env python3
"""Computes the per-serving nutrition estimate for a recipe.

Deliberately simple and explicitly an estimate. See docs/HONESTY_POLICY.md §4.
No value in this book is ever hand-written; every figure comes from here.
"""
import json, re, pathlib, functools

ROOT = pathlib.Path(__file__).resolve().parents[2]

@functools.lru_cache(maxsize=1)
def _tables():
    comp = json.loads((ROOT/"research/food-composition.json").read_text(encoding="utf-8"))
    uw   = json.loads((ROOT/"research/unit-weights.json").read_text(encoding="utf-8"))
    return comp, uw

def _num(q):
    """Dutch decimal comma, and ranges like '2-3' take the midpoint."""
    if q is None: return 0.0
    s = str(q).strip().replace("–", "-")
    m = re.match(r"^([\d.,]+)\s*-\s*([\d.,]+)$", s)
    if m:
        return (_num(m.group(1)) + _num(m.group(2))) / 2
    s = s.replace(".", "").replace(",", ".")
    try: return float(s)
    except ValueError: return 0.0

def food_key(ing):
    """The composition-table key for an ingredient line."""
    comp, _ = _tables()
    for cand in (ing.get("food"), ing.get("item")):
        if cand and cand in comp["foods"]:
            return cand
    item = (ing.get("item") or "").lower()
    best = None
    for k in comp["foods"]:
        kl = k.lower()
        if kl == item: return k
        if kl in item or item in kl:
            if best is None or len(kl) > len(best): best = k
    return best

def grams(ing):
    """Grams of this ingredient line, or None if it cannot be resolved."""
    _, uw = _tables()
    unit = (ing.get("unit") or "").strip().lower()
    qty  = _num(ing.get("qty"))
    item = (ing.get("item") or "").lower()
    if unit == "g":  return qty
    if unit == "kg": return qty * 1000
    if unit in ("ml", "l"):
        ml = qty * (1000 if unit == "l" else 1)
        dens = 1.0
        for k, v in uw["liquid_density"].items():
            if k.lower() in item: dens = v; break
        return ml * dens
    if unit in uw["units"] and unit not in ("stuk",):
        return qty * uw["units"][unit]
    if unit in ("stuk", "", None):
        for k, v in uw["pieces"].items():
            if k.lower() in item or item in k.lower():
                return qty * v
        return None
    return None

def estimate(recipe):
    """Returns (per_serving_dict, warnings_list)."""
    comp, _ = _tables()
    foods = comp["foods"]
    hints = recipe.get("nutrition_hints") or {}
    exclude = [x.lower() for x in (hints.get("exclude") or [])]
    absorbed = hints.get("add_absorbed") or {}

    tot = dict(kcal=0.0, protein_g=0.0, carb_g=0.0, fat_g=0.0, fibre_g=0.0)
    warn, unresolved = [], []

    def add(key, g):
        v = foods[key]
        tot["kcal"]      += v[0] * g / 100
        tot["protein_g"] += v[1] * g / 100
        tot["carb_g"]    += v[2] * g / 100
        tot["fat_g"]     += v[3] * g / 100
        tot["fibre_g"]   += v[4] * g / 100

    for grp in recipe.get("ingredients", []):
        for ing in grp.get("items", []):
            item = (ing.get("item") or "")
            if any(x in item.lower() for x in exclude):
                continue
            key = food_key(ing)
            if not key:
                unresolved.append(item); continue
            g = grams(ing)
            if g is None:
                unresolved.append(f"{item} ({ing.get('qty')} {ing.get('unit')})"); continue
            add(key, g)

    for item, g in absorbed.items():
        key = item if item in foods else food_key({"item": item})
        if key: add(key, float(g))
        else: warn.append(f"absorbed item not in table: {item}")

    if unresolved:
        warn.append("not counted: " + "; ".join(sorted(set(unresolved))))

    s = max(1, int(recipe.get("servings") or 4))
    per = {k: v / s for k, v in tot.items()}
    return ({
        "kcal":      int(round(per["kcal"] / 5) * 5),
        "protein_g": round(per["protein_g"], 1),
        "carb_g":    round(per["carb_g"], 1),
        "fat_g":     round(per["fat_g"], 1),
        "fibre_g":   round(per["fibre_g"], 1),
        "servings":  s,
        "basis":     "berekende schatting",
    }, warn)

def allergens(recipe):
    """Derives the allergen set from the ingredient lines."""
    comp, _ = _tables()
    found = set()
    for grp in recipe.get("ingredients", []):
        for ing in grp.get("items", []):
            hay = " ".join(filter(None, [ing.get("item"), ing.get("food"), ing.get("note")])).lower()
            for al, markers in comp["allergen_markers"].items():
                if any(m.lower() in hay for m in markers):
                    found.add(al)
    return sorted(found)

if __name__ == "__main__":
    import sys, yaml
    for p in sys.argv[1:]:
        r = yaml.safe_load(open(p, encoding="utf-8"))
        n, w = estimate(r)
        print(f"{r['id']}  {n['kcal']} kcal | {n['protein_g']} g eiwit | "
              f"{n['carb_g']} g kh | {n['fat_g']} g vet | {n['fibre_g']} g vezels")
        print(f"      allergenen: {allergens(r) or 'geen'}")
        for x in w: print(f"      ! {x}")
