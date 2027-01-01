// compare-tokens.mjs <ours.css> <theirs.css>: every token of ours, in every block (theme and accent), against the
// same token in the same block of theirs. Prints totals and the differences; exits 1 when there are any.
// A hue is compared with the app token it came from (--hue-blue was --c-tile-blue).
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const [ours, theirs] = process.argv.slice(2);
if (!ours || !theirs) {
	console.error('usage: node tools/compare-tokens.mjs <ours.css> <theirs.css>');
	process.exit(2);
}
const theirName = (name) => name.replace(/^--hue-([a-z]+)/, (_, hue) => `--c-tile-${hue}`);

/** blocks: the custom properties of every rule, keyed by its media query and selector. */
function blocks(file) {
	const out = new Map();
	postcss.parse(readFileSync(file, 'utf8')).walkRules((rule) => {
		const media = rule.parent.type === 'atrule' ? `@${rule.parent.name} ${rule.parent.params} ` : '';
		const tokens = new Map();
		rule.walkDecls(/^--/, (d) => tokens.set(d.prop, d.value.trim()));
		out.set(media + rule.selector, tokens);
	});
	return out;
}

const mine = blocks(ours);
const other = blocks(theirs);
const names = new Set();
const differences = [];
let compared = 0;
for (const [block, tokens] of mine) {
	for (const [name, value] of tokens) {
		compared += 1;
		names.add(name);
		const want = other.get(block)?.get(theirName(name));
		if (want !== value) differences.push(`${block} ${name}: ours ${value}, theirs ${want ?? 'not defined'}`);
	}
}
console.log(`${mine.size} blocks (themes and accents), ${names.size} token names, ${compared} values compared, ${differences.length} different`);
for (const d of differences) console.log(`  ${d}`);
process.exit(differences.length > 0 ? 1 : 0);
