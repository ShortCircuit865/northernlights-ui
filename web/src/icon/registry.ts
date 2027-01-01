// The icons an app brings: the shared parts know no drawing by name. An app's generated icons.ts (northernlights-icons)
// registers its set once, at start, and adds the names to IconName.
import type { IconName } from './index.ts';

const drawings = new Map<string, string>();

/** registerIcons takes SVG sources by name, from a build-time dependency, never from user data. */
export function registerIcons(icons: Record<string, string>): void {
	for (const [name, source] of Object.entries(icons)) drawings.set(name, source);
}

export function drawingOf(name: IconName): string {
	const source = drawings.get(name);
	if (source === undefined) throw new Error(`no icon named ${String(name)}: import the app's generated icons file at start`);
	return source;
}
