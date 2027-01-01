# Northernlights Ui: `make` lists the targets, `make ci` is the gate. The web part is in tools/web.mk.
include tools/web.mk
NAME := $(shell node -p 'require("./web/package.json").name')
VERSION := $(shell node -p 'require("./web/package.json").version')
PACK := dist/$(NAME)-$(VERSION).tgz

.PHONY: tools theme gallery pack ci clean

tools: web-install ## install what the gate needs

theme: web-install ## rewrite web/theme's generated files from the spec
	tools/npm.sh run --silent theme

gallery: web-install ## the page that shows every part, on :5185
	tools/npm.sh run gallery

pack: web-install ## pack the parts into dist/
	mkdir -p dist
	tools/npm.sh pack --pack-destination ../dist --silent > /dev/null
	echo "$(PACK)"

ci: ## the gate: lint, types, tests, the gallery build, and what the packed file holds
	$(MAKE) -j4 web-lint web-test
	tools/npm.sh run --silent gallery:build
	$(MAKE) pack
	tar -tzf $(PACK) | grep -qx 'package/CHANGES.md' || { echo "ci: CHANGES.md is missing from $(PACK)"; exit 1; }
	if tar -tzf $(PACK) | grep -E '/src/test/|\.test\.'; then echo "ci: tests are in $(PACK)"; exit 1; fi
	cmp LICENSE web/LICENSE # the packed file carries its own copy
	bash tools/check-app.sh $(PACK)

clean: ## remove build output
	rm -rf dist web/dist web/test-results
