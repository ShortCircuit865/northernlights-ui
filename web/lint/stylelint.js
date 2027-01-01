// northernlights-ui/stylelint: the northernlights-ui/no-own-look rule refuses an app's rule that restyles a
// package part on its own class alone. Free are a selector with an ancestor or a class of the app's own, and a
// rule that sets only custom properties. It reads the package's classes from the sheets styles.ts loads.
import { dirname, resolve } from 'node:path';
import selectorParser from 'postcss-selector-parser';
import stylelint from 'stylelint';
import { filesUnder, read, ROOT, stripComments } from './package.js';

const RULE_NAME = 'northernlights-ui/no-own-look';
const SHEET_IMPORT = /^\s*import\s+['"]([^'"]+\.css)['"]/gm;
const STATE_CLASS = /(?<![-\w])is-[a-z][a-z0-9-]*/g;

/** splitTopLevel: a comma-separated selector list, keeping commas inside () or []. */
function splitTopLevel(selector) {
	const parts = [];
	let depth = 0;
	let from = 0;
	for (let i = 0; i < selector.length; i++) {
		const c = selector[i];
		if (c === '(' || c === '[') depth++;
		else if (c === ')' || c === ']') depth--;
		else if (c === ',' && depth === 0) {
			parts.push(selector.slice(from, i).trim());
			from = i + 1;
		}
	}
	parts.push(selector.slice(from).trim());
	return parts.filter(Boolean);
}

/** customOnly: true when a rule's block declares nothing but custom properties. */
function customOnly(body) {
	let seen = false;
	for (const part of body.split(';')) {
		const decl = part.trim();
		if (!decl || decl.startsWith('/*')) continue;
		const colon = decl.indexOf(':');
		if (colon < 0) continue;
		seen = true;
		if (!decl.startsWith('--')) return false;
	}
	return seen;
}

/** sheetRules: each style rule's selector list in a sheet, walking @media and skipping keyframes. */
function sheetRules(css) {
	const text = stripComments(css);
	const out = [];
	let i = 0;
	let start = 0;
	while (i < text.length) {
		const c = text[i];
		if (c === '{') {
			const prelude = text.slice(start, i).trim();
			let depth = 1;
			let end = i + 1;
			while (end < text.length && depth > 0) {
				if (text[end] === '{') depth++;
				else if (text[end] === '}') depth--;
				end++;
			}
			if (prelude.startsWith('@')) {
				if (/^@(?:-\w+-)?(?:media|supports|layer|container|scope)\b/.test(prelude)) {
					out.push(...sheetRules(text.slice(i + 1, end - 1)));
				}
			} else if (prelude && !prelude.includes(';')) {
				out.push({ selectors: splitTopLevel(prelude), custom: customOnly(text.slice(i + 1, end - 1)) });
			}
			i = end;
			start = end;
		} else if (c === '}' || c === ';') {
			i++;
			start = i;
		} else {
			i++;
		}
	}
	return out;
}

/** aloneClass: the class name when a selector is nothing but that one class, else undefined. */
function aloneClass(selector) {
	try {
		const root = selectorParser().astSync(selector);
		const one = root.nodes.length === 1 ? root.nodes[0] : undefined;
		if (!one || one.nodes.length !== 1) return undefined;
		return one.nodes[0].type === 'class' ? one.nodes[0].value : undefined;
	} catch {
		return undefined;
	}
}

let cached;
/** packageClasses: package classes are classes with a rule alone in a sheet styles.ts loads; states are is-*. */
function packageClasses() {
	if (cached) return cached;
	const stylesFile = resolve(ROOT, 'src/styles.ts');
	const sheets = [...read(stylesFile).matchAll(SHEET_IMPORT)].map((match) => resolve(dirname(stylesFile), match[1]));
	const classes = new Set();
	for (const sheet of sheets) {
		for (const rule of sheetRules(read(sheet))) {
			if (rule.custom) continue; // a rule of custom properties alone makes no class the package's
			for (const selector of rule.selectors) {
				const name = aloneClass(selector);
				if (name) classes.add(name);
			}
		}
	}
	const states = new Set();
	for (const file of filesUnder(resolve(ROOT, 'src'), ['.ts', '.tsx', '.css'])) {
		for (const match of read(file).matchAll(STATE_CLASS)) states.add(match[0]);
	}
	cached = { classes, states };
	return cached;
}

function classAllowed(name, pkg) {
	return pkg.classes.has(name) || pkg.states.has(name);
}

/** anyAllowedClass: every class inside a non-:is/:where pseudo (its :not, :has, …) must be the package's. */
function anyAllowedClass(node, pkg) {
	if (node.type === 'class') return classAllowed(node.value, pkg);
	if (node.nodes) return node.nodes.every((child) => anyAllowedClass(child, pkg));
	return true;
}

function pseudoCheck(pseudo, pkg) {
	const children = pseudo.nodes ?? [];
	if (children.length === 0) return { ok: true, hasClass: false };
	if (pseudo.value === ':is' || pseudo.value === ':where') {
		let hasClass = false;
		let allOk = true;
		for (const child of children) {
			const result = selectorCheck(child.toString(), pkg);
			if (!result.ok) {
				allOk = false;
				continue;
			}
			if (result.hasClass) hasClass = true;
		}
		// One branch that is only the package's is enough to refuse, as with a top-level selector list.
		if (hasClass) return { ok: true, hasClass: true };
		return allOk ? { ok: true, hasClass: false } : { ok: false, hasClass: false };
	}
	for (const child of children) {
		if (!anyAllowedClass(child, pkg)) return { ok: false, hasClass: false };
	}
	return { ok: true, hasClass: false };
}

/** selectorCheck: ok when the selector is only package/state classes and pseudos; hasClass says it named one. */
function selectorCheck(selector, pkg) {
	let root;
	try {
		root = selectorParser().astSync(selector);
	} catch {
		return { ok: false, hasClass: false };
	}
	if (root.nodes.length !== 1) return { ok: false, hasClass: false };
	let hasClass = false;
	for (const node of root.nodes[0].nodes) {
		if (node.type === 'combinator') return { ok: false, hasClass: false };
		if (node.type === 'comment') continue;
		if (node.type === 'class') {
			if (!classAllowed(node.value, pkg)) return { ok: false, hasClass: false };
			if (pkg.classes.has(node.value)) hasClass = true; // a state alone is never the package's look
		} else if (node.type === 'pseudo') {
			const inner = pseudoCheck(node, pkg);
			if (!inner.ok) return { ok: false, hasClass: false };
			if (inner.hasClass) hasClass = true;
		} else {
			return { ok: false, hasClass: false };
		}
	}
	return { ok: true, hasClass };
}

function inKeyframes(node) {
	for (let parent = node.parent; parent; parent = parent.parent) {
		if (parent.type === 'atrule' && /(?:^|-)keyframes$/.test(parent.name)) return true;
	}
	return false;
}

/** declsOf: a rule's declarations, including those inside nested at-rules (a nested rule owns its own). */
function declsOf(node) {
	const out = [];
	node.each((child) => {
		if (child.type === 'decl') out.push(child);
		else if (child.type === 'atrule' && child.nodes) out.push(...declsOf(child));
	});
	return out;
}

/** resolvedSelectors: the rule's selectors with CSS nesting applied (parent joined by a space, `&` replaced). */
function resolvedSelectors(rule) {
	const own = splitTopLevel(rule.selector);
	let parentRule;
	for (let parent = rule.parent; parent; parent = parent.parent) {
		if (parent.type === 'rule') {
			parentRule = parent;
			break;
		}
	}
	if (!parentRule) return own;
	const parents = resolvedSelectors(parentRule);
	const out = [];
	for (const parent of parents) {
		for (const selector of own) out.push(selector.includes('&') ? selector.replaceAll('&', parent) : `${parent} ${selector}`);
	}
	return out;
}

/** ownLook: true when a rule's selector is nothing but the package's classes, states and pseudos. */
function ownLook(rule, pkg) {
	const decls = declsOf(rule);
	if (decls.length === 0 || decls.every((decl) => decl.prop.startsWith('--'))) return false;
	return resolvedSelectors(rule).some((selector) => {
		const result = selectorCheck(selector, pkg);
		return result.ok && result.hasClass;
	});
}

const ruleFunction = (primaryOption) => (root, result) => {
	if (!primaryOption) return;
	const pkg = packageClasses();
	root.walkRules((node) => {
		if (inKeyframes(node) || !ownLook(node, pkg)) return;
		stylelint.utils.report({
			ruleName: RULE_NAME,
			result,
			node,
			message: `${node.selector} restyles a part from northernlights-ui: place it under an app selector, or change the part there.`,
		});
	});
};

export default stylelint.createPlugin(RULE_NAME, ruleFunction);
