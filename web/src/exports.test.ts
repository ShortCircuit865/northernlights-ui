// What an app can import: every path in package.json's exports is a file. The gallery imports through these names.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import pkg from '../package.json';

describe('the package exports', () => {
	it.each(Object.entries(pkg.exports))('%s is %s', (_, path) => {
		expect(existsSync(new URL(`../${path}`, import.meta.url))).toBe(true);
	});
});
