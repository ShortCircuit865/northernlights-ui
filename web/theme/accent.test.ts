import { describe, expect, it } from 'vitest';
import { accentRoles, deriveAccent, deriveAlert, nearAlert, presetRoles, suggestOwn } from './accent.ts';

// The approved values, on the themes' card and ink.
const GROUND = { light: { card: '#ffffff', ink: '#1c2024' }, dark: { card: '#1d1d1b', ink: '#f3f1ea' } };

describe('deriveAccent', () => {
	it.each([
		['trail', 'light', '#07724f', '#046546', '#ffffff', '#07724f'],
		['trail', 'dark', '#7fd6b4', '#7fd6b4', '#011c12', '#7fd6b4'],
		['lake', 'light', '#0160c1', '#0156af', '#ffffff', '#0160c1'],
		['lake', 'dark', '#89c3ff', '#89c3ff', '#071727', '#89c3ff'],
		['lagoon', 'light', '#057080', '#056270', '#ffffff', '#057080'],
		['lagoon', 'dark', '#67def2', '#67def2', '#001a1f', '#67def2'],
		['meadow', 'light', '#4a710a', '#3f6301', '#ffffff', '#4a710a'],
		['meadow', 'dark', '#c1e069', '#c1e069', '#131904', '#c1e069'],
		['berry', 'light', '#b51c79', '#a9046f', '#ffffff', '#b51c79'],
		['berry', 'dark', '#fc9ac9', '#fc9ac9', '#230e18', '#fc9ac9'],
		['graphite', 'light', '#2f353b', '#2f353b', '#ffffff', '#2f353b'],
		['graphite', 'dark', '#dad7cf', '#dad7cf', '#181610', '#dad7cf'],
		['a mid orange takes dark text and moves lighter', 'light', '#e86f51', '#f87d5f', '#250f09', '#bb4629'],
		['the same orange', 'dark', '#e86f51', '#fd8263', '#250f09', '#fd8263'],
	] as const)('%s, %s', (_, theme, seed, accent, onAccent, accentStrong) => {
		expect(deriveAccent(seed, theme, GROUND[theme].card)).toMatchObject({ accent, onAccent, accentStrong });
	});
	it('gives a fill that is close to the card an edge, and only then', () => {
		expect(deriveAccent('#fff3b0', 'light', GROUND.light.card).accentEdgeW).toBe('1.5px');
		expect(deriveAccent('#07724f', 'light', GROUND.light.card).accentEdgeW).toBe('0px');
	});
});

describe('deriveAlert', () => {
	it('light: white on the colour, dark words on a pale tint of it', () => {
		expect(deriveAlert('#cc323e', 'light', GROUND.light)).toMatchObject({ alert: '#cc323e', badge: '#cc323e', onBadge: '#ffffff', alertTint: '#fee4e2', onAlertTint: '#5f1117' });
	});
	it('dark: dark words on the colour, and the card instead of a tint', () => {
		expect(deriveAlert('#fd7f7e', 'dark', GROUND.dark)).toMatchObject({ alert: '#fd7f7e', onBadge: '#250e0e', alertTint: '#1d1d1b', onAlertTint: '#f3f1ea' });
	});
});

describe('nearAlert', () => {
	it.each([
		['a red-orange whose fill is far from the alert', 'light', '#d2502d', true], // the fill is 0.18 away, the words 0.015
		['only the words near it', 'light', '#e86f51', true],
		['a bright coral in dark', 'dark', '#ff8a65', true],
		['a blue', 'light', '#3a7bd5', false],
		['a mint', 'dark', '#8bd78a', false],
		['a grey', 'light', '#808080', false],
	] as const)('%s, %s %s: %s', (_, theme, hex, near) => expect(nearAlert(hex, theme, GROUND[theme])).toBe(near));
});

describe('suggestOwn', () => {
	it.each([
		['#2e7d32', 'dark', '#8bd78a'],
		['#3a7bd5', 'dark', '#99c3ff'],
		['#e86f51', 'dark', '#ffa790'],
		['#7fd6b4', 'light', '#027557'],
		['#808080', 'dark', '#d7d7d7'],
		['#808080', 'light', '#353535'],
	] as const)('%s for %s is %s', (hex, to, want) => expect(suggestOwn(hex, to)).toBe(want));
});

describe('presetRoles', () => {
	const base = { light: '#07724f', dark: '#0f7a55', alertLight: '#cc323e', alertDark: '#fd7f7e' };
	const stated = { primary: '#123456', accentStrong: '#654321' };
	it.each([
		{ theme: 'light' as const, seed: base.light, alert: base.alertLight, roles: { light: stated } },
		{ theme: 'dark' as const, seed: base.dark, alert: base.alertDark, roles: { dark: stated } },
	])('$theme: a stated role wins, the others are worked out as before', ({ theme, seed, alert, roles }) => {
		expect(presetRoles({ ...base, roles }, theme, GROUND[theme])).toEqual({ ...accentRoles(seed, alert, theme, GROUND[theme]), ...stated });
	});
	it('works out every role when a preset states none', () => {
		expect(presetRoles(base, 'dark', GROUND.dark)).toEqual(accentRoles(base.dark, base.alertDark, 'dark', GROUND.dark));
		expect(presetRoles(base, 'light', GROUND.light)).toEqual(accentRoles(base.light, base.alertLight, 'light', GROUND.light));
	});
	it('works out the switch and the fill edge from accentStrong when a colour states neither', () => {
		const roles = accentRoles('#07724f', '#cc323e', 'light', GROUND.light);
		expect(roles.switchOn).toBe(roles.accentStrong);
		expect(roles.primaryEdge).toBe(roles.accentStrong);
	});
});
