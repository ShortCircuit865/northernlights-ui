#!/usr/bin/env node
// northernlights-theme [--app <theme file>] --out <folder>: writes tokens.css, tokens.ts and media.css.
// The builder is TypeScript shipped as source, and Node refuses to strip types under node_modules, so it is
// loaded through the app's own Vite.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { runnerImport } from 'vite';

const { values } = parseArgs({ options: { app: { type: 'string' }, out: { type: 'string' } } });
if (!values.out) {
	console.error('usage: northernlights-theme [--app <theme file>] --out <folder>');
	process.exit(2);
}
// Silent: the one message below says what Vite would print with a stack.
const load = async (file) => (await runnerImport(file, { configFile: false, logLevel: 'silent', resolve: { noExternal: true } })).module;
async function appTheme(file) {
	const app = (await load(resolve(file))).default;
	if (app === undefined) throw new Error(`theme: ${file} has no default export`);
	return app;
}
try {
	const { build } = await load(fileURLToPath(new URL('../theme/build.ts', import.meta.url)));
	build(resolve(values.out), values.app ? await appTheme(values.app) : undefined);
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
console.log(`theme: wrote tokens.css, tokens.ts and media.css into ${values.out}`);
