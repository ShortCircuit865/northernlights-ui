// oklch.ts: colour maths that runs in the token generator and in the browser ("Your own" accent), so it is
// pure and imports nothing. OKLab is Björn Ottosson's (2020, published matrices); contrast is WCAG 2.
export type Triple = [number, number, number];

const BYTE_MAX = 255;
const HALF_TURN_DEG = 180;
const TURN_DEG = 360;
const RAD_PER_DEG = Math.PI / HALF_TURN_DEG;
const CHROMA_STEP = 0.002; // how finely ok() lowers chroma to reach the gamut
const GAMUT_SLACK = 0.001; // a channel this far outside 0..1 still rounds to a byte
const WCAG_FLARE = 0.05;

/** isHex: #rrggbb in lower case, the one spelling the rest of this file and the server take. */
export const isHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/.test(s);

export function hexToRgb(hex: string): Triple {
	const channel = (i: number): number => parseInt(hex.slice(i, i + 2), 16) / BYTE_MAX;
	return [channel(1), channel(3), channel(5)];
}

export const rgbToHex = (rgb: readonly number[]): string =>
	'#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * BYTE_MAX).toString(16).padStart(2, '0')).join('');

/* the sRGB transfer curve, both ways */
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function linearRgb(hex: string): Triple {
	const [r, g, b] = hexToRgb(hex);
	return [toLinear(r), toLinear(g), toLinear(b)];
}

export function luminance(hex: string): number {
	const [r, g, b] = linearRgb(hex);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** contrast is the WCAG 2 ratio, 1..21. */
export function contrast(a: string, b: string): number {
	const la = luminance(a), lb = luminance(b);
	return (Math.max(la, lb) + WCAG_FLARE) / (Math.min(la, lb) + WCAG_FLARE);
}

/** oklab converts linear-light sRGB to OKLab. */
export function oklab([r, g, b]: Triple): Triple {
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** toOklch reads a hex as lightness (0..1), chroma and hue (degrees). */
export function toOklch(hex: string): Triple {
	const [L, a, b] = oklab(linearRgb(hex));
	return [L, Math.hypot(a, b), (Math.atan2(b, a) / RAD_PER_DEG + TURN_DEG) % TURN_DEG];
}

/** oklchToRgb gives sRGB channels, outside 0..1 when the colour is outside the gamut. */
export function oklchToRgb(L: number, C: number, H: number): Triple {
	const a = C * Math.cos(H * RAD_PER_DEG), b = C * Math.sin(H * RAD_PER_DEG);
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
		fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
		fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}

/** ok is the sRGB hex of an OKLCH colour, its chroma lowered until it fits the gamut. */
export function ok(L: number, C: number, H: number): string {
	const fits = (v: number): boolean => v >= -GAMUT_SLACK && v <= 1 + GAMUT_SLACK;
	let c = C;
	let rgb = oklchToRgb(L, c, H);
	while (c > 0 && !rgb.every(fits)) {
		c -= CHROMA_STEP;
		rgb = oklchToRgb(L, c, H);
	}
	return rgbToHex(rgb);
}

/** deltaE is the distance of two colours in OKLab: 0 is the same, 0.02 just noticeable, 0.12 clearly different side by side. */
export function deltaE(a: string, b: string): number {
	const p = oklab(linearRgb(a)), q = oklab(linearRgb(b));
	return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
