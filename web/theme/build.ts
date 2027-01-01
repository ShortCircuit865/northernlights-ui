// build.ts writes the theme into one folder: tokens.css (components use only these custom properties), tokens.ts
// (the same values for scripts) and media.css. Run it through bin/theme.mjs, with an app's theme file or without.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contrastFailures } from './contrast.ts';
import { media } from './media.ts';
import { render, type AppTheme } from './render.ts';

export function build(out: string, app: AppTheme = {}): void {
	const failures = contrastFailures(app);
	if (failures.length > 0) throw new Error(`theme: contrast below the floor, nothing written:\n  ${failures.join('\n  ')}`);
	const { css, ts } = render(app);
	mkdirSync(out, { recursive: true });
	writeFileSync(join(out, 'tokens.css'), css);
	writeFileSync(join(out, 'tokens.ts'), ts);
	writeFileSync(join(out, 'media.css'), media());
}
