# The Moroccan Kitchen — build targets.
# Nothing here needs the network. Everything writes into output/.
PY      := python3
NODE    := node
OUT     := output
QA      := quality-assurance
HTML    := $(OUT)/html/book.html

.PHONY: all install index motifs html validate pdf mobile print compact epub data covers prompts preview progress qa deliverables shelf clean check

all: index motifs prompts html validate pdf mobile print compact preview epub data covers progress qa deliverables shelf

# The only target that touches the network. Fonts are vendored, so this is
# Python packages and nothing else; Playwright and Chromium come from the
# environment. Run it once per checkout.
install:
	$(PY) -m venv .venv
	.venv/bin/python -m pip install --upgrade pip
	.venv/bin/python -m pip install -r requirements.txt
	@echo "Done. Either use .venv/bin/python, or activate it:  . .venv/bin/activate"

index:      ; $(PY) scripts/build/make_index.py
motifs:     ; $(PY) scripts/build/make_motifs.py
prompts:    ; $(PY) scripts/build/make_image_prompts.py
progress:   ; $(PY) scripts/build/make_progress.py

# The QA report is generated from the other reports, never hand-written, so
# it cannot drift away from what the build actually proved. Run it last.
qa:         ; $(PY) scripts/validation/make_qa_report.py

# Pass 1 gives the page map; pass 2 rebuilds with real page numbers in the
# contents and the eight indexes.
html:
	$(PY) scripts/build/build.py --out $(OUT)/html/book.html
	$(NODE) scripts/build/paginate.mjs $(HTML) $(QA) || true
	cp -f $(QA)/pagination-report.json $(QA)/pagination-pass1.json
	$(PY) scripts/build/build.py --out $(OUT)/html/book.html --pagemap $(QA)/pagination-report.json

validate:
	$(PY) scripts/validation/lint_yaml_scalars.py
	$(PY) scripts/validation/lint_marketing.py
	$(PY) scripts/validation/validate.py

pdf:   ; $(NODE) scripts/build/paginate.mjs $(HTML) $(OUT)/pdf --pdf --name=moroccan-kitchen-premium
mobile:
	$(PY) scripts/build/build.py --out $(OUT)/html/book-mobile.html --variant mobile
	$(NODE) scripts/build/paginate.mjs $(OUT)/html/book-mobile.html $(OUT)/pdf \
	  --pdf --name=moroccan-kitchen-mobile --w=128mm --h=180mm
print:
	$(PY) scripts/build/build.py --out $(OUT)/html/book-print.html --variant print
	$(NODE) scripts/build/paginate.mjs $(OUT)/html/book-print.html $(OUT)/pdf \
	  --pdf --name=moroccan-kitchen-print --w=206mm --h=266mm

# The compact edition: the same recipes with the optional apparatus trimmed.
# A commercial choice, not an editorial one -- see docs/EXTENT.md.
compact:
	$(PY) scripts/build/build.py --out $(OUT)/html/book-compact.html --variant compact
	$(NODE) scripts/build/paginate.mjs $(OUT)/html/book-compact.html $(QA)/compact-qa \
	  || true
	$(PY) scripts/build/build.py --out $(OUT)/html/book-compact.html --variant compact \
	  --pagemap $(QA)/compact-qa/pagination-report.json
	$(NODE) scripts/build/paginate.mjs $(OUT)/html/book-compact.html $(OUT)/pdf \
	  --pdf --name=moroccan-kitchen-compact

# The free sample: ten whole recipes, its own title page and a closing page.
preview:
	$(PY) scripts/build/build.py --preview --out $(OUT)/html/preview.html
	$(NODE) scripts/build/paginate.mjs $(OUT)/html/preview.html $(OUT)/preview \
	  --pdf --name=moroccan-kitchen-preview

epub:   ; $(PY) scripts/export/epub.py
data:   ; $(PY) scripts/export/data.py
covers: ; $(PY) scripts/export/covers.py
deliverables: ; $(PY) scripts/export/deliverables.py

# The book's shelf on darijaforkids.eu reads its chapters and figures from
# a generated file in that project. Rewritten here so the shelf cannot
# promise what this book does not have. Silent when the site is not there.
shelf:  ; $(PY) scripts/export/site_shelf.py

check: validate
	@$(PY) -c "import json,sys; r=json.load(open('$(QA)/validation-report.json')); \
	sys.exit(1 if r['errors'] else 0)"

clean: ; rm -rf $(OUT)/html $(OUT)/pdf $(OUT)/epub $(OUT)/data $(OUT)/covers $(OUT)/preview
