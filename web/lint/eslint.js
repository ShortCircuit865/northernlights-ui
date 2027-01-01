// northernlights-ui/eslint: the no-own-part rule refuses an app's own top-level copy of a component or hook
// that the package exports. Its names are read from package.json's exports and the re-exports in index.ts files.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { packageJson, read, ROOT, stripComments } from './package.js';

const SKIPPED = /^\.\/(?:theme|tokens)/; // an app may have a `ground` of its own
const SOURCE = /\.(?:ts|tsx)$/;
const DECLARED = /^\s*export\s+(?:declare\s+)?(?:async\s+|abstract\s+)*(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm;
const LISTED = /^\s*export\s+(type\s+)?\{([^}]*)\}\s*(?:from\s*['"]([^'"]+)['"])?/gm;
const STAR = /^\s*export\s*\*\s*from\s*['"]([^'"]+)['"]/gm;
const RULE_NAME = 'no-own-part';
const RAW_CONTROL_RULE = 'no-raw-control';
// Opt-in no-raw-control lets <textarea> (used inside Field) and <input> of type checkbox, file or hidden through, because no part exists for them.
const ALLOWED_INPUT_TYPES = new Set(['checkbox', 'file', 'hidden']);
const RAW_CONTROLS = {
	button: 'Use <Button> from northernlights-ui/button (or <Switch> / <Choice> / <Menu> / <Copy> for those controls) instead of a raw <button>.',
	input: 'Use <TextField> / <SecretField> / <NumberField> from northernlights-ui/field or northernlights-ui/number-field (or <Segment> for radios) instead of a raw <input>.',
	select: 'Use <Combobox> from northernlights-ui/combobox (or <Segment> / <Choice> for a few choices) instead of a raw <select>.',
};

/** isPartName: a component (`Capital…`) or a hook (`use…`), not an all-caps key such as FAILED_KEY. */
function isPartName(name) {
	return name !== name.toUpperCase() && (/^[A-Z]/.test(name) || /^use[A-Z]/.test(name));
}

/** namesOf: every value name a source file exports, mapped to the file that declares it. */
function namesOf(file, out, seen) {
	if (seen.has(file) || !existsSync(file)) return;
	seen.add(file);
	const text = stripComments(read(file));
	for (const match of text.matchAll(DECLARED)) out.set(match[1], file);
	for (const match of text.matchAll(LISTED)) {
		if (match[1]) continue; // export type { … }
		const from = match[3] ? resolve(dirname(file), match[3]) : undefined;
		for (const raw of match[2].split(',')) {
			const entry = raw.trim();
			if (!entry || entry.startsWith('type ')) continue;
			const [local, alias] = entry.split(/\s+as\s+/).map((part) => part.trim());
			const name = alias ?? local;
			if (!name) continue;
			if (from) {
				const inner = new Map();
				namesOf(from, inner, new Set());
				out.set(name, inner.get(local) ?? from);
			} else {
				out.set(name, file); // a local re-export (`export { Ring }`)
			}
		}
	}
	for (const match of text.matchAll(STAR)) namesOf(resolve(dirname(file), match[1]), out, seen);
}

/** exportedParts: each part-like name the package exports, mapped to the export path it comes from. */
function exportedParts() {
	const entries = packageJson().exports ?? {};
	const candidates = new Map();
	for (const [key, target] of Object.entries(entries)) {
		if (SKIPPED.test(key) || typeof target !== 'string' || !SOURCE.test(target)) continue;
		const file = resolve(ROOT, target);
		const names = new Map();
		namesOf(file, names, new Set());
		for (const [name, declared] of names) {
			if (!isPartName(name)) continue;
			const list = candidates.get(name);
			if (list) list.push({ key, file, declared });
			else candidates.set(name, [{ key, file, declared }]);
		}
	}
	const parts = new Map();
	for (const [name, list] of candidates) {
		// A direct export path (`./confirm`) beats an index that re-exports the same part (`./dialog`).
		const chosen = list.find((entry) => entry.file === entry.declared) ?? list[0];
		parts.set(name, chosen.key.replace(/^\.\//, ''));
	}
	return parts;
}

let cached;
function parts() {
	cached ??= exportedParts();
	return cached;
}

/** exportedName: the name a specifier or export gives, identifier or string literal. */
function exportedName(node) {
	if (!node) return undefined;
	if (node.type === 'Identifier') return node.name;
	if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
	return undefined;
}

const rule = {
	meta: {
		type: 'problem',
		docs: { description: 'Refuse an app’s own copy of a part that northernlights-ui exports.' },
		schema: [],
	},
	create(context) {
		const exports = parts();
		let reported = new Set();
		const check = (node, name) => {
			const path = exports.get(name);
			if (path === undefined || reported.has(name)) return;
			reported.add(name);
			context.report({ node, message: `${name} is in northernlights-ui/${path}: use it, or change it there.` });
		};
		const checkDeclaration = (node) => {
			if (!node) return;
			if ((node.type === 'FunctionDeclaration' || node.type === 'ClassDeclaration') && node.id) check(node.id, node.id.name);
			else if (node.type === 'VariableDeclaration') {
				for (const declarator of node.declarations) {
					if (declarator.id.type === 'Identifier') check(declarator.id, declarator.id.name);
				}
			}
		};
		/** checkDefault: the default export's function or class, and a named function inside a call (memo(…)). */
		const checkDefault = (node) => {
			const visit = (value) => {
				if (!value || typeof value !== 'object') return;
				if (Array.isArray(value)) {
					for (const item of value) visit(item);
					return;
				}
				if (value.type === 'FunctionExpression' || value.type === 'ClassExpression' || value.type === 'FunctionDeclaration' || value.type === 'ClassDeclaration') {
					if (value.id) check(value.id, value.id.name);
					return; // a function body is not top level
				}
				if (value.type === 'ArrowFunctionExpression') return;
				for (const key of Object.keys(value)) {
					if (key === 'parent' || key === 'loc' || key === 'range' || key === 'tokens' || key === 'comments') continue;
					visit(value[key]);
				}
			};
			visit(node.declaration);
		};
		return {
			Program(program) {
				reported = new Set();
				const fromPackage = new Set();
				for (const node of program.body) {
					if (node.type !== 'ImportDeclaration' || typeof node.source.value !== 'string') continue;
					if (!node.source.value.startsWith('northernlights-ui')) continue;
					for (const specifier of node.specifiers) {
						if (specifier.local) fromPackage.add(specifier.local.name);
					}
				}
				const checkSpecifiers = (node) => {
					if (!node.specifiers || node.specifiers.length === 0) return;
					if (node.exportKind === 'type') return;
					const source = typeof node.source?.value === 'string' ? node.source.value : undefined;
					if (source?.startsWith('northernlights-ui')) return; // re-exporting the package's own part
					for (const specifier of node.specifiers) {
						if (specifier.type !== 'ExportSpecifier') continue;
						if (specifier.exportKind === 'type') continue;
						const name = exportedName(specifier.exported);
						if (name === undefined) continue;
						const local = exportedName(specifier.local);
						if (!source && local !== undefined && local === name && fromPackage.has(local)) continue;
						check(specifier.exported, name);
					}
				};
				for (const node of program.body) {
					if (node.type === 'ExportNamedDeclaration') {
						checkDeclaration(node.declaration);
						checkSpecifiers(node);
					} else if (node.type === 'ExportDefaultDeclaration') {
						checkDefault(node);
					} else if (node.type === 'ExportAllDeclaration') {
						// export * from './mine' has no name to check
					} else {
						checkDeclaration(node);
					}
				}
			},
		};
	},
};

/** staticInputType: the literal string value of a JSX `type` attribute, if it is a plain string. */
function staticInputType(node) {
	const attr = node.attributes.find((a) => a.type === 'JSXAttribute' && a.name?.name === 'type');
	if (!attr?.value) return undefined;
	if (attr.value.type === 'Literal' && typeof attr.value.value === 'string') return attr.value.value;
	if (attr.value.type === 'JSXExpressionContainer' && attr.value.expression.type === 'Literal' && typeof attr.value.expression.value === 'string') {
		return attr.value.expression.value;
	}
	return undefined;
}

/** inPackageSource: true when the linted file lives inside northernlights-ui's own src/. */
function inPackageSource(filename) {
	if (!filename) return false;
	const normalized = filename.replaceAll('\\', '/');
	const pkgSrc = `${resolve(ROOT, 'src').replaceAll('\\', '/')}/`;
	return normalized.startsWith(pkgSrc);
}

const rawControlRule = {
	meta: {
		type: 'problem',
		docs: { description: 'Refuse raw button, select and replaceable input elements in app JSX; opt in to enable. Lets textarea and checkbox/file/hidden inputs through.' },
		schema: [],
	},
	create(context) {
		if (inPackageSource(context.filename)) return {};
		return {
			JSXOpeningElement(node) {
				if (node.name?.type !== 'JSXIdentifier') return;
				const name = node.name.name;
				if (name === 'input' && ALLOWED_INPUT_TYPES.has(staticInputType(node))) return;
				const message = RAW_CONTROLS[name];
				if (message) context.report({ node, message });
			},
		};
	},
};

export default {
	meta: { name: 'northernlights-ui' },
	rules: { [RULE_NAME]: rule, [RAW_CONTROL_RULE]: rawControlRule },
};
