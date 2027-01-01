# The pages' part of the gate. The same in every repo: what is only this repo's goes into the Makefile.
SHELL := /bin/bash

# Quiet by default: only problems and results print. `make VERBOSE=1 <target>` shows every command.
ifndef VERBOSE
.SILENT:
MAKEFLAGS += --no-print-directory
endif

.PHONY: help web-install web-lint web-test

# Help comes from each target's `## text`, so the list is written once.
help: ## print this list
	awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z0-9_-]+:.*## / {printf "make %-13s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# Node >= 22.22, found by tools/npm.sh.
web-install: ## install the web packages when the lock file changed
	[ -d web/node_modules ] && [ web/node_modules/.package-lock.json -nt web/package-lock.json ] || tools/npm.sh ci --no-audit --no-fund --silent

web-lint: web-install ## check types and lint
	tools/npm.sh run --silent typecheck
	tools/npm.sh run --silent lint

# The whole output is kept when a test fails.
web-test: web-install ## the web tests
	mkdir -p web/test-results
	tools/npm.sh test --silent > web/test-results/vitest.log 2>&1 || { cat web/test-results/vitest.log; echo "web-test failed: full output in web/test-results/vitest.log"; exit 1; }
