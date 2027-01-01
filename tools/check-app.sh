#!/usr/bin/env bash
# check-app.sh <package.tgz>: unpacks the packed package into a throwaway app outside web/ and builds it.
# Packages are linked from web/node_modules as the packed package.json and check-app/package.json declare:
# npm's result without network, a lock file or half a minute. Optional peer dependencies stay unlinked until
# the lint step. A missing file, dependency, export or undeclared bare import fails.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB="$ROOT/web"
PACK="${1:?usage: check-app.sh <package.tgz>}"
PACK="$(cd "$(dirname "$PACK")" && pwd)/$(basename "$PACK")"
[ -f "$PACK" ] || { echo "check-app: no package at $PACK" >&2; exit 1; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp -R "$WEB/check-app/." "$TMP/"
mkdir -p "$TMP/node_modules/northernlights-ui"
tar -xzf "$PACK" -C "$TMP/node_modules/northernlights-ui" --strip-components=1

link_packages() {
	node --input-type=module - "$WEB" "$TMP" "$1" <<'NODE'
import { existsSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [web, tmp, mode] = process.argv.slice(2);
const pkg = JSON.parse(readFileSync(join(tmp, 'node_modules/northernlights-ui/package.json'), 'utf8'));
const app = JSON.parse(readFileSync(join(tmp, 'package.json'), 'utf8'));
const optional = new Set(
	Object.entries(pkg.peerDependenciesMeta ?? {})
		.filter(([, meta]) => meta?.optional)
		.map(([name]) => name),
);
const names = mode === 'optional'
	? Object.keys(pkg.peerDependencies ?? {}).filter((name) => optional.has(name))
	: [
		...Object.keys(pkg.dependencies ?? {}),
		...Object.keys(pkg.peerDependencies ?? {}).filter((name) => !optional.has(name)),
		...Object.keys(app.dependencies ?? {}),
		...Object.keys(app.devDependencies ?? {}),
	];
const installed = join(web, 'node_modules');
for (const name of new Set(names)) {
	const from = join(installed, name);
	if (!existsSync(from)) {
		console.error(`check-app: ${name} is declared but not installed in web/node_modules`);
		process.exit(1);
	}
	const to = join(tmp, 'node_modules', name);
	if (existsSync(to)) continue;
	mkdirSync(dirname(to), { recursive: true });
	symlinkSync(from, to, 'dir');
}
NODE
}

echo "check-app: linking declared packages from web/node_modules (npm's result without network or a lock file)"
link_packages required

# Every bare import in the packed sources must be named by the packed dependencies or required peers
# (or be a node builtin); optional peers are not linked yet. Uses the TypeScript parser so template
# strings and comments in bin/ are not mistaken for imports.
node --input-type=module - "$TMP" <<'NODE'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { builtinModules, createRequire } from 'node:module';
import { extname, join, relative } from 'node:path';

const tmp = process.argv[2];
const root = join(tmp, 'node_modules/northernlights-ui');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const optional = new Set(
	Object.entries(pkg.peerDependenciesMeta ?? {})
		.filter(([, meta]) => meta?.optional)
		.map(([name]) => name),
);
const allowed = new Set([
	...Object.keys(pkg.dependencies ?? {}),
	...Object.keys(pkg.peerDependencies ?? {}).filter((name) => !optional.has(name)),
	...builtinModules,
	...builtinModules.map((name) => `node:${name}`),
]);
const require = createRequire(join(tmp, 'package.json'));
const ts = require('typescript');

function packageName(spec) {
	if (spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('#') || spec.startsWith('node:')) return undefined;
	const parts = spec.split('/');
	return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

let bad = 0;
function checkSpec(spec, file) {
	const name = packageName(spec);
	if (!name || allowed.has(name)) return;
	console.error(`check-app: ${file} imports "${spec}", which the packed dependencies and required peers do not name`);
	bad++;
}

function files(dir, out = []) {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) files(path, out);
		else out.push(path);
	}
	return out;
}

for (const dir of ['src', 'theme', 'bin']) {
	const base = join(root, dir);
	if (!existsSync(base)) continue;
	for (const file of files(base)) {
		const rel = relative(root, file);
		const ext = extname(file);
		if (ext === '.css') {
			const text = readFileSync(file, 'utf8');
			for (const match of text.matchAll(/@import\s+(?:url\(\s*)?['"]([^'"]+)['"]/g)) checkSpec(match[1], rel);
			continue;
		}
		if (!['.ts', '.tsx', '.js', '.mjs', '.cjs'].includes(ext)) continue;
		const kind = ext === '.ts' ? ts.ScriptKind.TS : ext === '.tsx' ? ts.ScriptKind.TSX : ts.ScriptKind.JS;
		const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, kind);
		const visit = (node) => {
			if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
				if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) checkSpec(node.moduleSpecifier.text, rel);
			} else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference) && ts.isStringLiteral(node.moduleReference.expression)) {
				checkSpec(node.moduleReference.expression.text, rel);
			} else if (ts.isCallExpression(node)) {
				const isImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
				const isRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require';
				if ((isImport || isRequire) && node.arguments.length > 0 && ts.isStringLiteralLike(node.arguments[0])) {
					checkSpec(node.arguments[0].text, rel);
				}
			}
			ts.forEachChild(node, visit);
		};
		visit(source);
	}
}
if (bad > 0) process.exit(1);
NODE

# every.ts imports every export the packed package declares, one for each, so a new export is checked
# without a list here; an export that names no file fails before tsc runs.
node --input-type=module - "$TMP" <<'NODE'
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const tmp = process.argv[2];
const pkgRoot = join(tmp, 'node_modules/northernlights-ui');
const pkg = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'));
const entries = Object.entries(pkg.exports ?? {});
const lines = [];
const modules = [];
entries.forEach(([key, target], i) => {
	if (typeof target !== 'string' || !existsSync(join(pkgRoot, target))) {
		console.error(`check-app: export ${key} names no file: ${String(target)}`);
		process.exit(1);
	}
	const spec = `northernlights-ui/${key.replace(/^\.\//, '')}`;
	if (target.endsWith('.css')) lines.push(`import '${spec}';`);
	else {
		lines.push(`import * as m${i} from '${spec}';`);
		modules.push(`m${i}`);
	}
});
lines.push(`export const every = [${modules.join(', ')}] as const;`);
writeFileSync(join(tmp, 'every.ts'), `${lines.join('\n')}\n`);
NODE

cd "$TMP"
node "$TMP/node_modules/northernlights-ui/bin/theme.mjs" --app theme/app.ts --out src/theme
node "$TMP/node_modules/northernlights-ui/bin/icons.mjs" --names icons.json --out src/icons.ts
node "$WEB/node_modules/typescript/bin/tsc" -p .
node "$WEB/node_modules/vite/bin/vite.js" build
if ! grep -rq '@media (--' dist --include='*.css' --exclude-dir=node_modules 2>/dev/null; then
	echo "check-app: ok (no unexpanded @media (-- in the built CSS)"
else
	echo "check-app: the built CSS still holds @media (--: lightningcss did not expand custom media" >&2
	exit 1
fi

# The ESLint plugin loads from the unpacked package without any optional peer and refuses an own part.
cat > "$TMP/check-eslint.mjs" <<'NODE'
import { Linter } from 'eslint';
import plugin from 'northernlights-ui/eslint';

const linter = new Linter();
const messages = linter.verify(
	'function Button() {}\n',
	{
		files: ['**/*.{ts,tsx}'],
		plugins: { 'northernlights-ui': plugin },
		rules: { 'northernlights-ui/no-own-part': 'error' },
	},
	{ filename: 'src/Button.tsx' },
);
const refused = messages.length === 1
	&& messages[0].ruleId === 'northernlights-ui/no-own-part'
	&& messages[0].message.includes('Button is in northernlights-ui/button');
if (!refused) {
	console.error('check-app: northernlights-ui/eslint did not refuse an own Button:', JSON.stringify(messages));
	process.exit(1);
}
NODE
(cd "$TMP" && node check-eslint.mjs)

echo "check-app: linking optional peer dependencies for the stylelint plugin"
link_packages optional

cat > "$TMP/check-stylelint.mjs" <<'NODE'
import stylelint from 'stylelint';
import plugin from 'northernlights-ui/stylelint';

const { results } = await stylelint.lint({
	code: '.btn { color: red; }\n',
	config: { plugins: [plugin], rules: { 'northernlights-ui/no-own-look': true } },
});
const warnings = results[0]?.warnings ?? [];
const refused = warnings.length === 1 && /restyles a part from northernlights-ui/.test(warnings[0].text);
if (!refused) {
	console.error('check-app: northernlights-ui/stylelint did not refuse .btn { color: red }:', JSON.stringify(warnings));
	process.exit(1);
}
NODE
(cd "$TMP" && node check-stylelint.mjs)
echo "check-app: ok (eslint and stylelint plugins loaded from the unpacked package)"
