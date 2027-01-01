import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';
import plugin from './stylelint.js';

async function warnings(code) {
	const { results } = await stylelint.lint({
		code,
		config: { plugins: [plugin], rules: { 'northernlights-ui/no-own-look': true } },
	});
	return results[0].warnings.map((w) => w.text);
}

describe('northernlights-ui/no-own-look', () => {
	it.each([
		['a package class alone', '.btn { color: var(--c-on-surface); }'],
		['a package class with a pseudo', '.btn:hover { color: var(--c-on-surface); }'],
		['a package class with its own state class', '.btn.is-off { opacity: 1; }'],
		['a package class with a state pseudo list', '.btn:not(:disabled, .is-off) { cursor: pointer; }'],
		['another package class alone', '.callout-title { display: block; }'],
		['a package class inside :is()', ':is(.btn, .callout) { margin: 0; }'],
		['a package class inside :where()', ':where(.btn):hover { color: red; }'],
		['a package class in a list with an app class', '.btn, .mine { color: red; }'],
		['a package class in :is() with an app class', ':is(.btn, .mine) { color: red; }'],
		['a package class in :where() with an app class', ':where(.btn, .mine) { color: red; }'],
		['a package class inside @media', '@media (min-width: 1px) { .btn { color: red; } }'],
		['a nested &:hover inside a package class', '.btn { &:hover { color: red; } }'],
		['declarations in a nested @media inside a package class', '.btn { @media (min-width: 1px) { color: red; } }'],
	])('refuses %s', async (_, code) => {
		const out = await warnings(code);
		expect(out).toHaveLength(1);
		expect(out[0]).toMatch(/restyles a part from northernlights-ui/);
	});

	it.each([
		['an app ancestor', '.selbar .btn { color: var(--c-on-surface); }'],
		['a nested package class under an app ancestor', '.selbar { .btn { color: red; } }'],
		['a nested package class under an app ancestor inside @media', '.selbar { @media (min-width: 1px) { .btn { color: red; } } }'],
		['an app class beside it', '.btn.mine { max-width: 100%; }'],
		['a state class alone', '.is-off { color: red; }'],
		['a rule setting only custom properties', '.snacks { --floor: 0; }'],
		['a class the package has no rule for alone (.grow)', '.grow { flex: 1; }'],
		['a class the package has no rule for alone (.count)', '.count { opacity: 0.8; }'],
		['a class only in a compound package selector (.menu-label)', '.menu-label { padding: 0; }'],
		['a tag with a package class', 'button.btn { color: red; }'],
		['an attribute selector', '.btn[data-state="hover"] { color: red; }'],
		['a child combinator', '.btn > .icon { width: 1em; }'],
		['a custom property on the package class beside another app class', '.btn.my-own { color: red; }'],
	])('allows %s', async (_, code) => {
		expect(await warnings(code)).toEqual([]);
	});
});
