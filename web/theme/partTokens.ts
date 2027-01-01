// The names the parts declare for themselves in src/parts.css, read from the sheet so there is no second list.
import { readFileSync } from 'node:fs';

const COMMENT = /\/\*[\s\S]*?\*\//g;
const DECLARATION = /(?<=[;{]\s*)--([\w-]+)\s*:/g;

export const partTokens = (): string[] => {
	const css = readFileSync(new URL('../src/parts.css', import.meta.url), 'utf8').replace(COMMENT, '');
	return [...css.matchAll(DECLARATION)].map((found) => found[1]!);
};
