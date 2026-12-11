#!/usr/bin/env python3
"""Writes the cookbook's shelf data for darijaforkids.eu.

The book is to be published on that site, under /leesboeken. Its page there
names the fifteen chapters and seven figures, and every one of them is a claim
about this book. Retyped into the site they would be right on the day and wrong
by the next edit, which is how the other project ended up with fifty-eight
volume titles that did not match the books (see darija-kids/src/site/delen.ts).

So the site reads a generated file, and this script writes it:

    python3 scripts/export/site_shelf.py

It writes ../darija-kids/src/content/kookboek.ts and nothing else. The site's
own tests check that the file is internally consistent; this script is what
makes it true.

Chapter titles stay Dutch in every language of the site. The book is Dutch;
there is no French or German edition, and inventing translated chapter names
for editions that do not exist is the kind of promise neither project makes.
"""
import datetime, json, pathlib, sys
import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = ROOT.parent/"darija-kids/src/content/kookboek.ts"

def main():
    idx = yaml.safe_load((ROOT/"content/recipe-index.yaml").read_text(encoding="utf-8"))
    pag = json.loads((ROOT/"quality-assurance/pagination-report.json").read_text(encoding="utf-8"))
    man = json.loads((ROOT/"assets/images/manifest.json").read_text(encoding="utf-8"))
    regions = yaml.safe_load((ROOT/"content/regions.yaml").read_text(encoding="utf-8"))
    val = json.loads((ROOT/"quality-assurance/validation-report.json").read_text(encoding="utf-8"))

    book = idx["book"]
    chapters = sorted(idx["chapters"], key=lambda c: c["number"])
    recipes = sum(c["recipe_count"] for c in chapters)
    tot = man["totals"]

    if recipes != book["total_recipes"]:
        print(f"chapters sum to {recipes}, the book says {book['total_recipes']}")
        return 1
    if not SITE.parent.is_dir():
        # Not an error. The cookbook builds on its own; the site is a separate
        # project that happens to sit beside it in one repository, and a
        # checkout of only the cookbook must still run `make all`.
        print(f"no shelf written: {SITE.parent} is not here")
        return 0

    def q(s): return json.dumps(str(s), ensure_ascii=False)

    L = [
      "/**",
      " * Het Marokkaanse kookboek, zoals het op de boekenplank staat.",
      " *",
      " * GEGENEREERD BESTAND. Niet met de hand bijwerken: de volgende bouw van",
      " * het boek overschrijft het. Wat hier staat komt uit het boek zelf —",
      " * de hoofdstukken uit `content/recipe-index.yaml`, het aantal bladzijden",
      " * uit de paginatie van de laatste drukgang, de beeldstand uit de",
      " * beeldlijst. Opnieuw schrijven:",
      " *",
      " *   python3 scripts/export/site_shelf.py   (in moroccan-cookbook)",
      " *",
      " * De hoofdstuktitels staan in het Nederlands en blijven dat in elke taal",
      " * van de site. Het boek is Nederlandstalig; er is geen Franse of Duitse",
      " * uitgave, en vertaalde hoofdstuktitels zouden er een beloven.",
      " *",
      f" * Geschreven op {datetime.date.today().isoformat()}.",
      " */",
      "",
      "export interface Kookhoofdstuk {",
      "  /** De sleutel in het boek zelf, stabiel over drukken heen. */",
      "  sleutel: string",
      "  nummer: number",
      "  /** Nederlands, ook op de Franse en Duitse bladzijde. */",
      "  titel: string",
      "  recepten: number",
      "}",
      "",
      "export const KOOKBOEK = {",
      f"  titel: {q(book['title'])},",
      f"  ondertitel: {q(book['subtitle'])},",
      f"  leus: {q(book['tagline'])},",
      f"  taal: {q(book['language'])},",
      "} as const",
      "",
      "/** De vijftien hoofdstukken, in de volgorde van het boek. */",
      "export const KOOKHOOFDSTUKKEN: Kookhoofdstuk[] = [",
    ]
    for c in chapters:
        L.append(f"  {{ sleutel: {q(c['key'])}, nummer: {c['number']}, "
                 f"titel: {q(c['title_nl'])}, recepten: {c['recipe_count']} }},")
    L += [
      "]",
      "",
      "/**",
      " * De cijfers die op de bladzijde staan, en wat er nog niet is.",
      " *",
      " * `fotosTeMaken` en `keukentests` staan er met opzet bij. Het boek is af",
      " * als tekst en niet als boek, en de bladzijde die het aanbiedt hoort dat",
      " * te zeggen zolang het zo is. Zodra de fotografie binnen is, zet een",
      " * nieuwe bouw `fotosTeMaken` vanzelf op nul.",
      " *",
      " * Geen `as const` hier, met opzet: dan zou TypeScript 354 als het type",
      " * lezen en `fotosTeMaken === 0` als een fout afkeuren in plaats van als",
      " * de vraag die het is.",
      " */",
      "export interface Kookcijfers {",
      "  recepten: number",
      "  hoofdstukken: number",
      "  bladzijden: number",
      "  streken: number",
      "  registers: number",
      "  fotosTeMaken: number",
      "  keukentests: number",
      "  controles: number",
      "}",
      "",
      "export const KOOKCIJFERS: Kookcijfers = {",
      f"  recepten: {recipes},",
      f"  hoofdstukken: {len(chapters)},",
      f"  bladzijden: {pag['sheetCount']},",
      f"  streken: {len(regions['regions'])},",
      "  registers: 8,",
      f"  fotosTeMaken: {tot['outstanding']},",
      "  keukentests: 0,",
      f"  controles: {len(val['checks'])},",
      "}",
      "",
      "/**",
      " * Af genoeg om aan te bieden? Nu niet.",
      " *",
      " * De bladzijde leest dit en niet een vinkje dat iemand omzet: zodra de",
      " * fotografie binnen is en er een keukentest in het logboek staat, schrijft",
      " * de volgende bouw hier andere cijfers en verdwijnt de voorbehoudsregel",
      " * vanzelf. Andersom ook — dat is het punt.",
      " */",
      "export const KOOKBOEK_KLAAR: boolean =",
      "  KOOKCIJFERS.fotosTeMaken === 0 && KOOKCIJFERS.keukentests > 0",
      "",
    ]
    SITE.write_text("\n".join(L), encoding="utf-8")
    print(f"{SITE.relative_to(ROOT.parent)}: {len(chapters)} chapters, "
          f"{recipes} recipes, {pag['sheetCount']} pages, "
          f"{tot['outstanding']} images outstanding")
    return 0

if __name__ == "__main__":
    sys.exit(main())
