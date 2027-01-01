#!/usr/bin/env bash
# npm.sh runs npm in web/ with a Node new enough for the toolchain (>= 22.22:
# Vitest 5). It uses the first suitable node: on PATH, then the usual
# Homebrew and nvm locations. Usage: tools/npm.sh <npm args...>
set -euo pipefail
ok() { "$1" -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=22)?0:1)' 2>/dev/null; }
pick=""
for n in "$(command -v node || true)" /opt/homebrew/bin/node /usr/local/bin/node $(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -rV); do
	if [ -n "$n" ] && [ -x "$n" ] && ok "$n"; then pick="$n"; break; fi
done
if [ -z "$pick" ]; then
	echo "npm.sh: need Node >= 22.22 (found $(node --version 2>/dev/null || echo none)); install Node 24 LTS" >&2
	exit 1
fi
export PATH="$(dirname "$pick"):$PATH"
cd "$(dirname "$0")/../web"
npm "$@"
# Some npm packages ship Go code (flatted); a go.mod here makes Go tools
# treat node_modules as another module and skip it in ./....
if [ -d node_modules ] && [ ! -f node_modules/go.mod ]; then
	printf '// Keeps Go tools (./...) out of node_modules; written by tools/npm.sh.\nmodule ignore\n' > node_modules/go.mod
fi
