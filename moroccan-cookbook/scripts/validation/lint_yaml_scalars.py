#!/usr/bin/env python3
"""Catch the four mechanical mistakes this project keeps making.

1. An unquoted scalar containing ': ' is read by YAML as a nested mapping and
   the file fails to parse. The parser reports a line and column, but not *why*,
   and the fix is always the same: turn the value into a `>-` folded block.
2. An unquoted value inside a flow mapping — `times: {rest_label: a, b}` — ends
   at the comma, so 'b' becomes a second key. That one parses fine, so only the
   schema check (C24) notices, and only if the stray key has no twin on the
   allow-list. Quoting the value is the fix.

3. A character from the wrong alphabet, slipped in while typing Dutch prose: a
   Cyrillic 'п' inside "diepgroen" renders as a correct-looking word that no
   spellchecker in the build will ever flag. Only Latin, Arabic, the dashes and
   degree sign we actually use are allowed through.

4. An invisible character inside a word: a soft hyphen in "hout\u00adachtig", a
   zero-width space, a non-breaking space where a normal one belongs. These all
   sit inside the Latin range, so check 3 passes them, and they are invisible in
   an editor by definition — but they reach the PDF, where a soft hyphen prints
   as a hyphen at a line break in the middle of a word that should not break.

All four are named here directly, in milliseconds over 200 files.

Run:  python3 scripts/validation/lint_yaml_scalars.py
Exit: 1 if any file would break or silently mis-parse, 0 otherwise.
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
# key: value  — where value is a plain scalar (not |, >, ", ', [, {) that holds ': '
PLAIN = re.compile(r'^(\s*)(-?\s*[a-z_]+):\s+(?![|>"\'\[\{&*])(.*\S)\s*$')
# key: {a: 1, b: two words}  — or a bare sequence item, '- {a: 1, b: two words}'
FLOW = re.compile(r'^\s*(?:(-?\s*[a-z_]+):\s+|-\s+)\{(.*)\}\s*$')
QUOTED = re.compile(r'"[^"]*"|\'[^\']*\'')
# Latin (incl. extended), Arabic, Arabic Supplement, the dash/quote range, euro
# and degree sign. The supplement (U+0750-U+077F) is needed for Darija: the /g/
# in hergma is written with U+0763, kaf with three dots, which Standard Arabic
# has no letter for. Check that the Arabic font carries it — see C25 below.
ALLOWED = re.compile(r'[\u0000-\u024F\u0600-\u06FF\u0750-\u077F'
                     r'\u2010-\u2027\u20AC\u00B0]')
# Invisible or non-breaking: inside the allowed ranges, so named separately.
INVISIBLE = {"\u00ad": "soft hyphen", "\u200b": "zero-width space",
             "\u200c": "zero-width non-joiner", "\u200d": "zero-width joiner",
             "\u2060": "word joiner", "\ufeff": "byte-order mark",
             "\u00a0": "non-breaking space", "\u202f": "narrow no-break space",
             "\u2007": "figure space", "\u2011": "non-breaking hyphen"}
bad = []
# Every hand-written YAML source, not only the recipes: the front matter, the
# menus and the glossary are written the same way and break the same way. The
# comma-in-a-flow-mapping fault silently truncated five glossary entries before
# this list was widened; nothing downstream noticed, because the file still
# parsed.
SOURCES = sorted(
    list((ROOT / "content/recipes").glob("*.yaml")) +
    list((ROOT / "content/introductions").glob("*.yaml")) +
    list((ROOT / "content/front").glob("*.yaml")) +
    list((ROOT / "content/back").glob("*.yaml")) +
    list((ROOT / "content/menus").glob("*.yaml")) +
    list((ROOT / "content/glossary").glob("*.yaml")) +
    list((ROOT / "content/chapters").glob("*.yaml")) +
    list((ROOT / "quality-assurance").glob("*.yaml")) +
    [p for p in [ROOT / "content/recipe-index.yaml"] if p.exists()])
for f in SOURCES:
    for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        stray = {c for c in line if not ALLOWED.match(c) and c != "\t"}
        if stray:
            bad.append((f.name, n, "".join(sorted(stray)), line.strip()[:88],
                        "is not from the Latin or Arabic alphabet — retype the word"))
        ghosts = {INVISIBLE[c] for c in line if c in INVISIBLE}
        if ghosts:
            bad.append((f.name, n, ", ".join(sorted(ghosts)), line.strip()[:88],
                        "is invisible here but prints — retype the word"))
        m = PLAIN.match(line)
        if m and ": " in m.group(3) and not m.group(3).startswith("{"):
            bad.append((f.name, n, m.group(2), m.group(3),
                        "holds ': ' in a plain scalar — use a >- block"))
            continue
        fm = FLOW.match(line)
        if fm:
            # Blank out quoted values first: a comma inside quotes is legal and
            # is exactly what the fix looks like, so it must not be split on.
            body = QUOTED.sub(lambda q: "x" * len(q.group(0)), fm.group(2))
            # Then any fragment carrying no 'key:' of its own is the tail of an
            # unquoted, comma-bearing value.
            for frag in body.split(","):
                frag = frag.strip()
                if frag and not re.match(r'^[a-z_]+:\s*\S', frag):
                    bad.append((f.name, n, fm.group(1) or "- (list item)", fm.group(2)[:88],
                                "a value in this flow mapping holds a comma — quote it"))
                    break

for name, n, key, val, why in bad:
    print(f"  {name}:{n}  '{key}' {why}")
    print(f"      {val[:88]}")
print(f"\n{len(bad)} line(s) would break or mis-parse"
      if bad else "\nAll clear: no ': ' in a plain scalar, no comma in an unquoted "
                  "flow value, no character from another alphabet, nothing invisible")
sys.exit(1 if bad else 0)
