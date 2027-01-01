// northernlights-theme as an app runs it: a theme file it does not understand stops it, and nothing is written.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const TOOL = fileURLToPath(new URL('../bin/theme.mjs', import.meta.url));

let dir = '';
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'nl-theme-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const run = (app: string) => spawnSync(process.execPath, [TOOL, '--app', app, '--out', join(dir, 'out')], { encoding: 'utf8' });

describe('northernlights-theme', () => {
	it.each([
		['has no default export', 'export const theme = { scales: { "drawer-w": "20rem" } };', /default export/],
		['is missing', undefined, /app\.ts/],
	])('stops when the app file %s', (_, source, says) => {
		const app = join(dir, 'app.ts');
		if (source !== undefined) writeFileSync(app, source);
		const done = run(app);
		expect(done.status).toBe(1);
		expect(done.stderr).toMatch(says);
		expect(done.stderr).not.toMatch(/\n\s+at /);
		expect(existsSync(join(dir, 'out'))).toBe(false);
	});
});
