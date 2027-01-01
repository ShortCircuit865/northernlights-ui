// What both lint rules read from the package's own files, so no list of parts or classes is kept by hand.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** ROOT: the package folder (the parent of lint/), wherever it is installed. */
export const ROOT = fileURLToPath(new URL('../', import.meta.url));

export function packageJson() {
	return JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
}

export function read(file) {
	return readFileSync(file, 'utf8');
}

/** filesUnder: every file under dir whose name ends with one of the endings. */
export function filesUnder(dir, endings) {
	const out = [];
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) out.push(...filesUnder(path, endings));
		else if (endings.some((end) => name.endsWith(end))) out.push(path);
	}
	return out;
}

/** stripComments: source without block or line comments, so a name in a comment is not a name. */
export function stripComments(text) {
	return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}
