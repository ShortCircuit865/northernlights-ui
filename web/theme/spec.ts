// spec.ts: the design tokens every app gets. The UI colours are written out (one literal table per theme,
// chosen by eye, so dark is not light inverted); accents and alerts are worked out from one colour each (accent.ts).
// An app's own tokens and roles come from its theme file (app.ts); build.ts writes both into one tokens.css and
// refuses to when a pair in a check list is below its floor, for any accent.
import { BASE_ALERT, presetRoles, type Ground, type Preset } from './accent.ts';
import { hct, hueOf } from './color.ts';
import type { Roles, Theme } from './themed.ts';
import { elevation } from './tokens/elevation.ts';
import { layout } from './tokens/layout.ts';
import { motion } from './tokens/motion.ts';
import { shape } from './tokens/shape.ts';
import { space } from './tokens/space.ts';
import { type } from './tokens/type.ts';

/* ---- surfaces and ink ----------------------------------------------------------- */

// surface: the page; card and raised (menus, dialogs, what floats) sit on it. surfaceContainer: a well inside a card.
// surfaceContainerHigh: a quiet fill that shows on the page and on a card (icon buttons, skeletons, hovered rows).
// surfaceContainerHighest: the empty part of a track. unsel*: a chip or segment nobody chose. onTint: a glyph on a
// solid sidebar, group or data colour.
const SURFACES = {
	dark: {
		surface: '#131312', surfaceContainerLow: '#131312', surfaceContainer: '#0c0c0b', surfaceContainerHigh: '#282826', surfaceContainerHighest: '#3a3a37',
		card: '#1d1d1b', cardEdge: '#2c2c29', cardEdgeStrong: '#45443f', raised: '#282826', raisedEdge: '#3a3a37',
		onSurface: '#f3f1ea', onSurfaceVariant: '#cfccc2', outline: '#8d8a80', outlineVariant: '#2f2f2c', unselEdge: '#7d7a71', unselInk: '#e2dfd6',
		fieldBg: '#161615', switchOff: '#0c0c0b', knobOff: '#8d8a80', onTint: '#121212', scrim: '#000000',
	},
	light: {
		surface: '#f6f6f3', surfaceContainerLow: '#f6f6f3', surfaceContainer: '#ededea', surfaceContainerHigh: '#ededea', surfaceContainerHighest: '#dedfd9',
		card: '#ffffff', cardEdge: '#e4e4df', cardEdgeStrong: '#c9cac3', raised: '#ffffff', raisedEdge: '#dedfd9',
		onSurface: '#1c2024', onSurfaceVariant: '#42484f', outline: '#7d838b', outlineVariant: '#e2e2dd', unselEdge: '#898f97', unselInk: '#333a41',
		fieldBg: '#ffffff', switchOff: '#ededea', knobOff: '#737980', onTint: '#ffffff', scrim: '#000000',
	},
} satisfies Record<Theme, Roles>;

// Done (the person's own word): a colour of its own, so retuning a data ramp never turns "done" yellow.
// What needs care or went wrong is the alert colour, told apart by its icon and words.
const STATES: Record<Theme, Roles> = {
	dark: { success: hct(145, 70, 72) },
	light: { success: hct(145, 70, 52) },
};

/* ---- accents ---------------------------------------------------------------------- */

/** PresetId: the accents a person can pick by name. The names live here; an app checks its API against them. */
export type PresetId = 'sun' | 'trail' | 'lake' | 'lagoon' | 'meadow' | 'berry' | 'graphite';
/** AccentId: a preset, or "Your own" colour. */
export type AccentId = PresetId | 'own';

/** ground: the theme's card and ink, which an accent's roles are measured against. */
export const ground = (th: Theme): Ground => ({ card: SURFACES[th].card, ink: SURFACES[th].onSurface });

const SUN_EDGE_W = '1px'; // the edge round sun's yellow fill in light; dark has none
const SUN_SEED = '#ffc53d'; // one colour in both themes
const TRAIL_SEED = { dark: '#0f7a55', light: '#07724f' };
const LAKE_SEED = { dark: '#1a66d9', light: '#0160c1' };
const TRAIL_DARK_STRONG = '#7fd6b4';
const LAKE_DARK_STRONG = '#89c3ff';

// A preset is the colour for each theme (the one its swatch and "Your own" show) and the shade of red that goes
// with it there (OKLab distance at least 0.12). Its stated roles, where they are stated, sit over those
// worked out from the colour.
const SUN_ROLES: NonNullable<Preset['roles']> = {
	dark: {
		primary: SUN_SEED, onPrimary: '#1c1600', action: SUN_SEED, onAction: '#1c1600',
		secondaryContainer: '#453202', onSecondaryContainer: '#f3e7ce', secondaryEdge: '#6a5118',
		accentStrong: SUN_SEED, switchOn: SUN_SEED, knobOn: '#1c1600',
	},
	light: {
		primary: SUN_SEED, onPrimary: '#1c1600', primaryEdge: '#8a6a12', primaryEdgeW: SUN_EDGE_W,
		action: SUN_SEED, onAction: '#1c1600',
		secondaryContainer: '#fbe5bb', onSecondaryContainer: '#302101', secondaryEdge: '#d6ba82',
		accentStrong: '#1c2024', switchOn: SUN_SEED, knobOn: '#1c1600',
	},
};
const TRAIL_ROLES: NonNullable<Preset['roles']> = {
	dark: {
		primary: TRAIL_SEED.dark, onPrimary: '#ffffff', primaryEdge: TRAIL_DARK_STRONG,
		action: TRAIL_SEED.dark, onAction: '#ffffff', switchOn: TRAIL_SEED.dark, knobOn: '#ffffff',
		accentStrong: TRAIL_DARK_STRONG, secondaryContainer: '#03402e', onSecondaryContainer: '#d3f0e3', secondaryEdge: '#1c634c',
	},
	light: { primary: TRAIL_SEED.light, onPrimary: '#ffffff', action: TRAIL_SEED.light, onAction: '#ffffff', switchOn: TRAIL_SEED.light, knobOn: '#ffffff' },
};
const LAKE_ROLES: NonNullable<Preset['roles']> = {
	dark: {
		primary: LAKE_SEED.dark, onPrimary: '#ffffff', primaryEdge: LAKE_DARK_STRONG,
		action: LAKE_SEED.dark, onAction: '#ffffff', switchOn: LAKE_SEED.dark, knobOn: '#ffffff',
		accentStrong: LAKE_DARK_STRONG, secondaryContainer: '#153758', onSecondaryContainer: '#d7eaff', secondaryEdge: '#305880',
	},
	light: { primary: LAKE_SEED.light, onPrimary: '#ffffff', action: LAKE_SEED.light, onAction: '#ffffff', switchOn: LAKE_SEED.light, knobOn: '#ffffff' },
};

// ownSeedRoles: themes where an own colour equal to that theme's seed keeps the preset's stated roles. New seeds
// only: the light Trail and Lake seeds were saved by people pressing "Your own" earlier and must look as they did.
export const PRESETS: Record<PresetId, Preset> = {
	sun: { light: SUN_SEED, dark: SUN_SEED, alertLight: BASE_ALERT.light, alertDark: BASE_ALERT.dark, roles: SUN_ROLES, ownSeedRoles: ['light', 'dark'] },
	trail: { light: TRAIL_SEED.light, dark: TRAIL_SEED.dark, alertLight: '#cc323e', alertDark: '#fd7f7e', roles: TRAIL_ROLES, ownSeedRoles: ['dark'] },
	lake: { light: LAKE_SEED.light, dark: LAKE_SEED.dark, alertLight: '#cc323e', alertDark: '#fd7f7e', roles: LAKE_ROLES, ownSeedRoles: ['dark'] },
	lagoon: { light: '#057080', dark: '#67def2', alertLight: '#cc323e', alertDark: '#fd7f7e' },
	meadow: { light: '#4a710a', dark: '#c1e069', alertLight: '#cc323e', alertDark: '#fd7f7e' },
	berry: { light: '#b51c79', dark: '#fc9ac9', alertLight: '#bb0916', alertDark: '#fb615a' },
	graphite: { light: '#2f353b', dark: '#dad7cf', alertLight: BASE_ALERT.light, alertDark: BASE_ALERT.dark },
};
export const PRESET_IDS = Object.keys(PRESETS) as PresetId[];
/** DEFAULT_PRESET: what a person who chose no accent wears, in both themes. */
export const DEFAULT_PRESET: PresetId = 'sun';

/** rolesWith is every UI role of a theme under a preset. */
export const rolesWith = (id: PresetId, th: Theme): Roles => ({ ...SURFACES[th], ...presetRoles(PRESETS[id], th, ground(th)), ...STATES[th] });
export const roles: Record<Theme, Roles> = { dark: rolesWith(DEFAULT_PRESET, 'dark'), light: rolesWith(DEFAULT_PRESET, 'light') };

/** TEXT_FLOOR: text on its surface needs 7 : 1; the shared floor of every text pair in `checks`. */
export const TEXT_FLOOR = 7;
/** LOW_TEXT_FLOOR: trail and lake may carry white words on their deep fill at 5.3 : 1, which keeps
 *  both colours clear of black; every other preset and pair, and FLOOR_TEXT in accent.ts, keeps TEXT_FLOOR. */
export const LOW_TEXT_FLOOR: { presets: PresetId[]; floor: number } = { presets: ['trail', 'lake'], floor: 5.3 };

/** Check: [label, fg token, bg token, minimum ratio], tokens named without their `--`; `edge` lets a fill with a
 *  drawn edge (c-primary-edge-w above 0) pass. An app's theme file adds its own in the same form. */
export type Check = [label: string, fg: string, bg: string, min: number, edge?: 'edge'];
/** checks: every pair the shared tokens promise, for every accent in both themes. */
export const checks: Check[] = [
	['body text on card', 'c-on-surface', 'c-card', TEXT_FLOOR],
	['body text on page', 'c-on-surface', 'c-surface', TEXT_FLOOR],
	['body text on a raised surface', 'c-on-surface', 'c-raised', TEXT_FLOOR],
	['secondary text on card', 'c-on-surface-variant', 'c-card', TEXT_FLOOR],
	['secondary text on page', 'c-on-surface-variant', 'c-surface', TEXT_FLOOR],
	['secondary text on a raised surface', 'c-on-surface-variant', 'c-raised', TEXT_FLOOR],
	['text on an unselected chip', 'c-unsel-ink', 'c-card', TEXT_FLOOR],
	['chip edge, unselected', 'c-unsel-edge', 'c-surface', 3],
	['field and button edge', 'c-outline', 'c-surface', 3],
	['switch knob, off', 'c-knob-off', 'c-switch-off', 3],
	['switch knob, on', 'c-knob-on', 'c-switch-on', 4.5],
	['text on selected chip/segment', 'c-on-action', 'c-action', TEXT_FLOOR],
	['text on a filled button', 'c-on-primary', 'c-primary', TEXT_FLOOR],
	['text on a tonal button or highlighted row', 'c-on-secondary-container', 'c-secondary-container', TEXT_FLOOR],
	['accent text and lines on card', 'c-accent-strong', 'c-card', 4.5],
	['selected vs page (state)', 'c-accent-strong', 'c-surface', 3],
	['edge of a chosen thing on card', 'c-primary-edge', 'c-card', 3],
	['primary fill on card', 'c-primary', 'c-card', 3, 'edge'],
	['switch on, on card', 'c-switch-on', 'c-card', 3, 'edge'],
	['alert text on card', 'c-alert', 'c-card', 4.5],
	['count on its badge', 'c-on-badge', 'c-badge', 4.5],
	['alert text on its tint', 'c-on-alert-tint', 'c-alert-tint', 4.5],
	['alert icon on its tint', 'c-alert', 'c-alert-tint', 3],
];

/* ---- hues ------------------------------------------------------------------------- */

// Named by the hue, never by what an app means by it: an app maps its meanings (its tabs, its kinds of thing) onto
// these. soft: the pill behind a current one, a pastel in light; dark has no washes, so there it is the raised surface.
export interface Hue { ink: string; soft: string }
const INK = {
	green: { dark: '#3ddc97', light: '#17764b' }, blue: { dark: '#5aa9ff', light: '#1f5fd1' },
	violet: { dark: '#b98cff', light: '#6d3fd6' }, mint: { dark: '#5fe0b0', light: '#00756a' }, orange: { dark: '#ffa45c', light: '#b04a00' },
	pink: { dark: '#ff8fc7', light: '#b0246f' }, cyan: { dark: '#5fe0ee', light: '#007d96' }, slate: { dark: '#a9b8c9', light: '#4a5d73' },
};
export type HueName = keyof typeof INK;
const PASTEL: Record<HueName, string> = { green: '#d6f4e1', blue: '#dce9fe', violet: '#e8deff', mint: '#cdf3dc', orange: '#ffe3cf', pink: '#ffdcec', cyan: '#c0effa', slate: '#e1e8f0' };
export const HUE_NAMES = Object.keys(INK) as HueName[];
const huesOf = (th: Theme): Record<HueName, Hue> =>
	Object.fromEntries(HUE_NAMES.map((h) => [h, { ink: INK[h][th], soft: th === 'dark' ? SURFACES.dark.raised : PASTEL[h] }])) as Record<HueName, Hue>;
export const hues: Record<Theme, Record<HueName, Hue>> = { dark: huesOf('dark'), light: huesOf('light') };

/** hueChecks: a hue's ink on its soft fill, words on that fill, and a glyph on the solid colour. */
export const hueChecks: Check[] = HUE_NAMES.flatMap((h): Check[] => [
	[`icon on its pill (${h})`, `hue-${h}`, `hue-${h}-soft`, 3],
	[`label on its pill (${h})`, 'c-on-surface', `hue-${h}-soft`, TEXT_FLOOR],
	[`glyph on the solid colour (${h})`, 'c-on-tint', `hue-${h}`, 4.5],
]);

/* ---- data palette (32- §7) ------------------------------------------------------- */

// Data colours sit on cards; their tones keep them ≥ 3 : 1 against the card.
export const DATA_TONE: Record<Theme, number> = { dark: 72, light: 46 };
const SPEED_HUE_SEED = '#1a73e8'; // the speed line's hue

// Charts: elevation is violet in both themes. Light's are tuned for white: a thicker line.
interface Charts { ele: string; eleFill: string; line: string }
const CHARTS: Record<Theme, Charts> = {
	dark: { ele: '#a78bfa', eleFill: '#403853', line: '2.5' },
	light: { ele: '#7c3aed', eleFill: '#e7dcfc', line: '3' },
};

/** series: the colours of charts and of numbers, by what they measure. */
export const series = (th: Theme): Roles => {
	const c = CHARTS[th];
	return { ele: c.ele, 'ele-fill': c.eleFill, speed: hct(hueOf(SPEED_HUE_SEED), 70, DATA_TONE[th]), distance: INK.green[th], line: c.line };
};

/* ---- scales ------------------------------------------------------------------------ */

export const scales: Record<string, string> = { ...space, ...shape, ...type, ...layout, ...elevation, ...motion };
