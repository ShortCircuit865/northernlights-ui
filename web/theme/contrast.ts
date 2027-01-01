// contrast.ts: text contrast is a hard floor: a colour change that drops any checked pair below
// its ratio, in either theme under any accent, stops the build. So does an alert too close to its accent to stand out.
import { ALERT_NEAR, NO_EDGE_W } from './accent.ts';
import { contrast, deltaE, isHex } from './oklch.ts';
import { values, type AppTheme } from './render.ts';
import { checks, hueChecks, LOW_TEXT_FLOOR, PRESET_IDS, rolesWith, TEXT_FLOOR, type Check, type PresetId } from './spec.ts';
import { named, THEMES, type Roles, type Theme } from './themed.ts';

const ACCENT_FILLS = ['c-primary', 'c-accent-strong', 'c-switch-on', 'c-action'];

/** floorFor: the ratio a check needs for one preset, or undefined when a drawn edge excuses the fill. Trail and
 *  lake may carry white words on their deep fill at LOW_TEXT_FLOOR. */
function floorFor(id: PresetId, v: Roles, [, , bg, min, edge]: Check): number | undefined {
	if (edge && v['c-primary-edge-w'] !== NO_EDGE_W) return undefined;
	const low = min === TEXT_FLOOR && LOW_TEXT_FLOOR.presets.includes(id) && (bg === 'c-primary' || bg === 'c-action');
	return low ? LOW_TEXT_FLOOR.floor : min;
}

const ALIAS = /^var\(--([\w-]+)\)$/;

/** color is the hex a token stands for, following plain var() aliases. What cannot be read never passes. */
function color(v: Roles, token: string, seen: string[] = []): string {
	const value = v[token];
	if (value === undefined) throw new Error(`theme: a contrast check names --${token}, which no one defines`);
	const alias = ALIAS.exec(value)?.[1];
	if (alias !== undefined && !seen.includes(alias)) return color(v, alias, [...seen, token]);
	if (!isHex(value)) throw new Error(`theme: a contrast check names --${token}, whose value ${value} is not a #rrggbb colour`);
	return value;
}

function failuresOf(theme: Theme, id: PresetId, v: Roles, list: Check[]): string[] {
	const failures: string[] = [];
	for (const check of list) {
		const [label, fg, bg] = check;
		const needed = floorFor(id, v, check);
		if (needed === undefined) continue;
		const ratio = contrast(color(v, fg), color(v, bg));
		if (ratio < needed) failures.push(`${theme}, ${id}: ${label} (${color(v, fg)} on ${color(v, bg)}) is ${ratio.toFixed(2)} : 1, needs ${needed} : 1`);
	}
	for (const fill of ACCENT_FILLS) {
		const d = deltaE(color(v, 'c-alert'), color(v, fill));
		if (d < ALERT_NEAR) failures.push(`${theme}, ${id}: the alert is ${d.toFixed(2)} from --${fill}, needs ${ALERT_NEAR}`);
	}
	return failures;
}

/** contrastFailures: every pair below its floor, the shared ones and the app's. Empty means the theme may be written. */
export function contrastFailures(app: AppTheme = {}): string[] {
	const list = [...checks, ...hueChecks, ...(app.checks ?? [])];
	// The default accent is a preset, so the presets cover it.
	return THEMES.flatMap((theme) => {
		const all = values(theme, app);
		return PRESET_IDS.flatMap((id) => failuresOf(theme, id, { ...all, ...named('c-', rolesWith(id, theme)) }, list));
	});
}
