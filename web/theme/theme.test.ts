import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastFailures } from './contrast.ts';
import { media } from './media.ts';
import { render, values, type AppTheme } from './render.ts';

const checkedIn = (file: string): string => readFileSync(new URL(file, import.meta.url), 'utf8');

describe('the checked-in theme', () => {
	const fresh = render();
	it.each([['tokens.css', fresh.css], ['tokens.ts', fresh.ts], ['media.css', media()]])('%s is what the spec writes (run `make theme`)', (file, text) => {
		expect(checkedIn(`./${file}`)).toBe(text);
	});
	it('keeps every pair above its floor', () => expect(contrastFailures()).toEqual([]));
});

describe('an app theme file', () => {
	const app: AppTheme = {
		values: (th) => ({ 'c-nav-home': th === 'dark' ? '#3ddc97' : '#17764b' }),
		scales: { 'drawer-w': '20rem' },
		checks: [['home icon on the page', 'c-nav-home', 'c-surface', 3]],
	};
	it('adds its tokens to the shared ones in one stylesheet and one module', () => {
		const out = render(app);
		expect(out.css).toContain('--c-nav-home: #3ddc97;');
		expect(out.css).toContain('--drawer-w: 20rem;');
		expect(out.css).toContain('--c-surface:');
		expect(out.ts).toContain('"c-nav-home": "#17764b"');
		expect(contrastFailures(app)).toEqual([]);
	});
	it('is held to the same contrast check', () => {
		const dim: AppTheme = { values: () => ({ 'c-dim': '#141413' }), checks: [['dim words', 'c-dim', 'c-surface', 7]] };
		expect(contrastFailures(dim)).toContainEqual(expect.stringContaining('dark, sun: dim words'));
	});
	it.each([
		['a shared colour', { values: () => ({ 'c-surface': '#000000' }) }],
		['a shared scale', { scales: { 'sp-4': '18px' } }],
	])('may not redefine %s', (_, taken: AppTheme) => expect(() => values('dark', taken)).toThrow(/redefines/));
	it('follows a var() to the colour it names', () => {
		const same: AppTheme = { values: () => ({ 'c-alias': 'var(--c-surface)' }), checks: [['alias words', 'c-alias', 'c-surface', 7]] };
		expect(contrastFailures(same)).toContainEqual(expect.stringContaining('alias words (#'));
	});
	it.each(['#fff', 'rgb(19 19 18)', 'var(--c-nope)', 'var(--c-odd)'])('refuses to pass a colour it cannot read: %s', (value) => {
		const odd: AppTheme = { values: () => ({ 'c-odd': value }), checks: [['odd words', 'c-odd', 'c-surface', 7]] };
		expect(() => contrastFailures(odd)).toThrow(/--c-/);
	});
	it.each(['dark', 'light'])('may not give a token for %s only', (only) => {
		const half: AppTheme = { values: (th): Record<string, string> => (th === only ? { 'c-half': '#000000' } : {}) };
		expect(() => values('dark', half)).toThrow(/--c-half/);
		expect(() => values('light', half)).toThrow(/--c-half/);
	});
	it.each([
		['a value', { values: () => ({ control: '99px' }) }],
		['a scale', { scales: { touch: '1px' } }],
	])('may not redefine a token of the parts as %s', (_, taken: AppTheme) => expect(() => values('dark', taken)).toThrow(/redefines/));
	it('cannot check a token nobody defines', () => {
		expect(() => contrastFailures({ checks: [['typo', 'c-nope', 'c-surface', 3]] })).toThrow(/--c-nope/);
	});
});
