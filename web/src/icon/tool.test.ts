// northernlights-icons: the checked-in sets are what it writes, and what it cannot write it says in words.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const web = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));

let dir = '';
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'nl-icons-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(names: string, ...more: string[]) {
	const out = join(dir, 'icons.ts');
	const done = spawnSync(process.execPath, [web('bin/icons.mjs'), '--names', names, '--out', out, ...more], { cwd: web(''), encoding: 'utf8' });
	return { ...done, written: () => readFileSync(out, 'utf8') };
}

function namesFile(names: Record<string, string>): string {
	const file = join(dir, 'icons.json');
	writeFileSync(file, JSON.stringify(names));
	return file;
}

describe('northernlights-icons', () => {
	it.each([
		['gallery/icons.json', 'gallery/icons.ts', []],
		['src/icon/own.json', 'src/icon/own.ts', ['--own']],
	])('%s writes the checked-in %s', (names, out, flags: string[]) => {
		const done = run(web(names), ...flags);
		expect(done.stderr).toBe('');
		expect(done.written()).toBe(readFileSync(web(out), 'utf8'));
	});

	it('keeps two names apart that make the same identifier', () => {
		const source = run(namesFile({ 'a-b': 'add', a_b: 'close' })).written();
		expect(source).toMatch(/'a-b': svg_a_b,/);
		expect(source).toMatch(/a_b: svg_a_b_2,/);
		expect(source).toMatch(/import svg_a_b from '.*\/add\.svg\?raw'/);
		expect(source).toMatch(/import svg_a_b_2 from '.*\/close\.svg\?raw'/);
	});

	it('names the icon and the symbol the set does not have', () => {
		const done = run(namesFile({ lost: 'no_such_symbol' }));
		expect(done.status).toBe(1);
		expect(done.stderr).toContain('lost');
		expect(done.stderr).toContain('no_such_symbol');
		expect(done.stderr).not.toMatch(/\n\s+at /);
	});
});
