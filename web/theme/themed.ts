// themed.ts: how a set of token values becomes CSS that follows the app's theme switch. The generator writes the
// base tokens and every accent preset through it and the browser writes "Your own", so the selectors have one home.
export type Theme = 'dark' | 'light';
export const THEMES: readonly Theme[] = ['dark', 'light'];
export const otherTheme = (th: Theme): Theme => (th === 'light' ? 'dark' : 'light');
export type Roles = Record<string, string>;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

/** named turns roles (onSurface) into token names (c-on-surface). */
export const named = (prefix: string, roles: Roles): Roles =>
	Object.fromEntries(Object.entries(roles).map(([k, v]) => [prefix + kebab(k), v]));

/** accentAttr is the attribute the root wears while an accent is chosen. */
export const accentAttr = (id: string): string => `[data-accent="${id}"]`;

/**
 * themedCss writes the tokens of both themes: dark by default, light when the system or data-theme says so.
 * `attr` narrows it to roots with that attribute; each selector gains the same weight, so an accent's light
 * block still beats its own dark one and the base's.
 */
export function themedCss(dark: Roles, light: Roles, attr = ''): string {
	const block = (selector: string, theme: Theme, tokens: Roles, indent = ''): string =>
		`${indent}${selector} {\n${indent}  color-scheme: ${theme};\n${Object.entries(tokens).map(([k, v]) => `${indent}  --${k}: ${v};\n`).join('')}${indent}}\n`;
	return block(`:root${attr}`, 'dark', dark)
		+ `@media (prefers-color-scheme: light) {\n${block(`:root:not([data-theme="dark"])${attr}`, 'light', light, '  ')}}\n`
		+ block(`:root[data-theme="light"]${attr}`, 'light', light);
}
