// accent.ts: every accent and alert role worked out from one colour each (a preset's, or the person's own).
// Pure, and shared by the token generator and the browser.
import { contrast, deltaE, ok, toOklch } from './oklch.ts';
import type { Roles, Theme } from './themed.ts';

/** Ground: the theme colours an accent is measured against. */
export interface Ground { card: string; ink: string }

/** Preset: a preset's seeds and alerts, and any roles it states outright for a theme. */
export interface Preset {
	light: string;
	dark: string;
	alertLight: string;
	alertDark: string;
	roles?: { light?: Roles; dark?: Roles };
	/** ownSeedRoles: themes where an own colour equal to that theme's seed keeps this preset's stated roles. */
	ownSeedRoles?: readonly Theme[];
}

const WHITE = '#ffffff';
const FLOOR_TEXT = 7; // text on the accent fill
const FLOOR_STRONG = 4.5; // the accent as text or a line on a card
const FLOOR_EDGE = 3; // a fill nearer the card than this gets an edge
const L_STEP = 0.005;
const L_MIN = 0.15, L_MAX = 0.97, STRONG_L_MIN = 0.1; // where the search for a readable lightness stops
const DARK_FILL_MIN_L = 0.74; // dark mode wants the accent bright, with dark text on it
const DARK_STRONG_MIN_L = 0.7, LIGHT_STRONG_MAX_L = 0.55;
interface Tint { L: number; C: number } // C is the most chroma; a greyer seed stays as grey as it is
const DARK_INK: Tint = { L: 0.2, C: 0.04 };
const SOFT: Record<Theme, Tint> = { light: { L: 0.93, C: 0.06 }, dark: { L: 0.33, C: 0.07 } };
const ON_SOFT: Record<Theme, Tint> = { light: { L: 0.26, C: 0.07 }, dark: { L: 0.93, C: 0.035 } };
const SOFT_EDGE: Record<Theme, Tint> = { light: { L: 0.8, C: 0.08 }, dark: { L: 0.45, C: 0.08 } };
const EDGE_W = '1.5px';
export const NO_EDGE_W = '0px';

const ALERT_TINT: Tint = { L: 0.94, C: 0.045 };
const ON_ALERT_TINT: Tint = { L: 0.32, C: 0.11 };
const ALERT_EDGE: Record<Theme, Tint> = { light: { L: 0.8, C: 0.09 }, dark: { L: 0.47, C: 0.09 } };
/** ALERT_NEAR: an accent closer than this to its alert colour makes alerts blend in. */
export const ALERT_NEAR = 0.12;
/** BASE_ALERT: the orange-red alerts that go with "Your own". */
export const BASE_ALERT: Record<Theme, string> = { light: '#bb4629', dark: '#fd8263' };

/**
 * deriveAccent works out the accent roles for one theme. The colour picked is the fill; it moves lighter or
 * darker only as far as the text on it needs.
 */
export function deriveAccent(seed: string, theme: Theme, card: string) {
	const [seedL, C, H] = toOklch(seed);
	const dark = theme === 'dark';
	const tinted = (t: Tint): string => ok(t.L, Math.min(C, t.C), H);
	const inkDark = tinted(DARK_INK);
	const readable = (fill: string): string => (contrast(WHITE, fill) >= contrast(inkDark, fill) ? WHITE : inkDark);
	const textOn = (fill: string): string => (dark ? inkDark : readable(fill));

	let L = dark ? Math.max(seedL, DARK_FILL_MIN_L) : seedL;
	let accent = ok(L, C, H);
	const step = textOn(accent) === inkDark ? L_STEP : -L_STEP; // away from the text
	while (contrast(textOn(accent), accent) < FLOOR_TEXT && L > L_MIN && L < L_MAX) {
		L += step;
		accent = ok(L, C, H);
	}

	let strongL = dark ? Math.max(L, DARK_STRONG_MIN_L) : Math.min(seedL, LIGHT_STRONG_MAX_L);
	let accentStrong = ok(strongL, C, H);
	while (contrast(accentStrong, card) < FLOOR_STRONG && strongL > STRONG_L_MIN && strongL < L_MAX) {
		strongL += dark ? L_STEP : -L_STEP;
		accentStrong = ok(strongL, C, H);
	}

	return {
		accent, onAccent: textOn(accent), accentStrong, knobOn: readable(accentStrong),
		soft: tinted(SOFT[theme]), onSoft: tinted(ON_SOFT[theme]), softEdge: tinted(SOFT_EDGE[theme]),
		accentEdgeW: contrast(accent, card) < FLOOR_EDGE ? EDGE_W : NO_EDGE_W,
	};
}

/**
 * deriveAlert works out the alert family (badges, banners, callouts, Discard) from one colour. In light it
 * carries white words and sits on a pale tint of its hue; in dark it carries dark words and has no tint, because
 * dark mode has no washes.
 */
export function deriveAlert(seed: string, theme: Theme, ground: Ground) {
	const H = toOklch(seed)[2];
	const hued = (t: Tint): string => ok(t.L, t.C, H);
	const family = { alert: seed, badge: seed, alertEdge: hued(ALERT_EDGE[theme]) };
	return theme === 'light'
		? { ...family, onBadge: WHITE, alertTint: hued(ALERT_TINT), onAlertTint: hued(ON_ALERT_TINT) }
		: { ...family, onBadge: hued(DARK_INK), alertTint: ground.card, onAlertTint: ground.ink };
}

/** nearAlert: whether "Your own" colour, in one theme, comes out so close to its alert that alerts stand out less:
 *  as the fill of a button, or as words, links and switches. */
export function nearAlert(seed: string, theme: Theme, ground: Ground): boolean {
	const a = deriveAccent(seed, theme, ground.card);
	return [a.accent, a.accentStrong].some((c) => deltaE(c, BASE_ALERT[theme]) < ALERT_NEAR);
}

const SUGGEST_L: Record<Theme, number> = { dark: 0.81, light: 0.5 };
const SUGGEST_GREY_L: Record<Theme, number> = { dark: 0.88, light: 0.33 };
const SUGGEST_DARK_MAX_C = 0.13; // a bright accent on dark must not glare
const SUGGEST_LIGHT_MIN_C = 0.14; // a deep one on white keeps its hue
const GREY_C = 0.03; // under this chroma a colour reads as grey

/** suggestOwn is the colour for theme `to` that goes with one picked for the other: the same hue. */
export function suggestOwn(hex: string, to: Theme): string {
	const [, C, H] = toOklch(hex);
	if (C < GREY_C) return ok(SUGGEST_GREY_L[to], C, H);
	return ok(SUGGEST_L[to], to === 'dark' ? Math.min(C, SUGGEST_DARK_MAX_C) : Math.max(C, SUGGEST_LIGHT_MIN_C), H);
}

/** accentRoles names the derived colours after the jobs the stylesheets know (`c-*`). */
export function accentRoles(seed: string, alertSeed: string, theme: Theme, ground: Ground): Roles {
	const a = deriveAccent(seed, theme, ground.card);
	// A chosen chip, segment or date: light a pastel with its deep ink (the sidebar's way), dark the solid accent.
	const [action, onAction] = theme === 'light' ? [a.soft, a.onSoft] : [a.accent, a.onAccent];
	return {
		primary: a.accent, onPrimary: a.onAccent, primaryEdge: a.accentStrong, primaryEdgeW: a.accentEdgeW,
		accentStrong: a.accentStrong, switchOn: a.accentStrong, knobOn: a.knobOn,
		secondaryContainer: a.soft, onSecondaryContainer: a.onSoft, secondaryEdge: a.softEdge,
		action, onAction,
		...deriveAlert(alertSeed, theme, ground),
	};
}

/** presetRoles is a preset's accent and alert roles in one theme: its stated roles laid over the worked-out ones. */
export function presetRoles(preset: Preset, theme: Theme, ground: Ground): Roles {
	const [seed, alert] = theme === 'light' ? [preset.light, preset.alertLight] : [preset.dark, preset.alertDark];
	return { ...accentRoles(seed, alert, theme, ground), ...preset.roles?.[theme] };
}
