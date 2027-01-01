import { resolve } from 'node:path';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import plugin from './eslint.js';

const linter = new Linter();
const config = {
	files: ['**/*.{ts,tsx}'],
	plugins: { 'northernlights-ui': plugin },
	rules: { 'northernlights-ui/no-own-part': 'error' },
	languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
};

function messages(code, filename = 'src/Foo.tsx') {
	return linter.verify(code, config, { filename }).map((m) => m.message);
}

describe('northernlights-ui/no-own-part', () => {
	it.each([
		['a component function', 'function Button() { return null; }', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a const component', 'const Callout = () => null;', 'Callout is in northernlights-ui/callout: use it, or change it there.'],
		['a let component', 'let Button = null;', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a class', 'class Sheet {}', 'Sheet is in northernlights-ui/sheet: use it, or change it there.'],
		['a hook', 'function useCopy() {}', 'useCopy is in northernlights-ui/copy: use it, or change it there.'],
		['an exported const', 'export const Confirm = () => null;', 'Confirm is in northernlights-ui/confirm: use it, or change it there.'],
		['a default component function', 'export default function Button() {}', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a default class', 'export default class Button {}', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a named function inside a default call', 'export default memo(function Button() { return null; });', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a renamed export', 'function X() {}\nexport { X as Button };', 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a renamed re-export from an app file', "export { Mine as Button } from './mine.tsx';", 'Button is in northernlights-ui/button: use it, or change it there.'],
		['a re-export from an index', 'function useAttempt() {}', 'useAttempt is in northernlights-ui/api: use it, or change it there.'],
		['a re-exported component from an index', 'const Mark = () => null;', 'Mark is in northernlights-ui/icon: use it, or change it there.'],
		['a part from a package folder index', 'function Snacks() { return null; }', 'Snacks is in northernlights-ui/snacks: use it, or change it there.'],
	])('refuses %s', (_, code, message) => {
		expect(messages(code)).toEqual([message]);
	});

	it('refuses a top-level const in a .ts file too', () => {
		expect(messages('const Sheet = 1;', 'src/sheet.ts')).toEqual(['Sheet is in northernlights-ui/sheet: use it, or change it there.']);
	});

	it.each([
		['a type and an interface with a part name', 'type Button = string; interface Callout { x: number }'],
		['a helper with a lower-case name', 'function helper() {} const snackTime = 1;'],
		['a name that starts with use but is no hook', 'function useful() {}'],
		['a theme name the package skips', "const ground = 'x'; const tokens = 1;"],
		['a component with a name the package does not export', 'function Words() { return null; }'],
		['an internal provider name that is not an export', 'function useShared() {}\nconst SharedContext = 1;'],
		['a type-only export list', "export type { Words } from './words.ts';"],
		['a type-only re-export of a part', "export type { Button } from './mine.tsx';"],
		['an inline type export of a part', "export { type Button } from './mine.tsx';"],
		['a re-export of the package part', "export { Button } from 'northernlights-ui/button';"],
		['a pass-through of a package part imported here', "import { Button } from 'northernlights-ui/button';\nexport { Button };"],
		['an anonymous default call', 'export default memo(function () { return null; });'],
		['a nested function with a part name', 'function Outer() { function Button() {} return Button; }'],
	])('allows %s', (_, code) => {
		expect(messages(code)).toEqual([]);
	});
});

const rawControlConfig = {
	files: ['**/*.{ts,tsx}'],
	plugins: { 'northernlights-ui': plugin },
	rules: { 'northernlights-ui/no-raw-control': 'error' },
	languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
};

function rawMessages(code, filename = 'src/App.tsx') {
	return linter.verify(code, rawControlConfig, { filename }).map((m) => m.message);
}

describe('northernlights-ui/no-raw-control', () => {
	it.each([
		['button', 'const x = <button type="button">Go</button>;', 'northernlights-ui/button'],
		['text input', 'const x = <input type="text" />;', 'northernlights-ui/field'],
		['untyped input', 'const x = <input />;', 'northernlights-ui/field'],
		['dynamic-type input', 'const x = <input type={kind} />;', 'northernlights-ui/field'],
		['select', 'const x = <select><option>a</option></select>;', 'northernlights-ui/combobox'],
	])('refuses a raw <%s> and names the part to use', (_, code, part) => {
		const found = rawMessages(code);
		expect(found).toHaveLength(1);
		expect(found[0]).toContain(part);
	});

	it.each([
		['package parts', 'const x = <><Button /><TextField /><Combobox /></>;'],
		['other HTML elements', 'const x = <div><span><form><label /></form></span></div>;'],
		['app components named like elements', 'const x = <Form.button />;'],
		['textarea', 'const x = <textarea />;'],
		['checkbox input', 'const x = <input type="checkbox" />;'],
		['file input', 'const x = <input type="file" />;'],
		['hidden input', 'const x = <input type="hidden" />;'],
		['expression-literal hidden input', 'const x = <input type={"hidden"} />;'],
	])('allows %s', (_, code) => {
		expect(rawMessages(code)).toEqual([]);
	});

	it('exempts the package’s own source files', () => {
		const pkgFile = resolve(import.meta.dirname, '../src/button/Button.tsx');
		const appFile = resolve(import.meta.dirname, '../gallery/App.tsx');
		expect(rawMessages('const x = <button type="button">Ok</button>;', pkgFile)).toEqual([]);
		expect(rawMessages('const x = <button type="button">Ok</button>;', appFile)).toHaveLength(1);
	});

	it('is off unless an app turns it on', () => {
		expect(messages('const x = <button type="button">Ok</button>;')).toEqual([]);
	});
});
