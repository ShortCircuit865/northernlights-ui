// color.ts: colour maths for the token generator (never shipped to the
// browser; what the browser needs too is in oklch.ts). HCT comes from Material's
// library; colour-blind simulation uses the Machado et al. (2009) matrices at
// full severity.
// The package index has extensionless imports that Node's own loader refuses (0.4.0), so whatever
// runs this goes through Vite (bin/theme.mjs; an app's tests set server.deps.inline for it).
import { argbFromHex, Hct, hexFromArgb } from '@material/material-color-utilities';
import { linearRgb, oklab, type Triple } from './oklch.ts';

/** hct returns the sRGB hex of an HCT colour; chroma is clamped to the gamut. */
export const hct = (h: number, c: number, t: number): string => hexFromArgb(Hct.from(h, c, t).toInt());

/** tone keeps a colour's hue at tone t, with at least minChroma. */
export function tone(hex: string, t: number, minChroma = 0): string {
	const h = Hct.fromInt(argbFromHex(hex));
	return hct(h.hue, Math.max(h.chroma, minChroma), t);
}

export const hueOf = (hex: string): number => Hct.fromInt(argbFromHex(hex)).hue;

export type Vision = 'normal' | 'protan' | 'deutan' | 'tritan';

type M3 = [Triple, Triple, Triple];
const MACHADO: Record<Exclude<Vision, 'normal'>, M3> = {
	protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
	deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
	tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};

function seen(hex: string, v: Vision): Triple {
	const c = linearRgb(hex);
	if (v === 'normal') return c;
	const clamp = (x: number): number => Math.min(1, Math.max(0, x));
	const row = ([p, q, s]: Triple): number => clamp(p * c[0] + q * c[1] + s * c[2]);
	const m = MACHADO[v];
	return [row(m[0]), row(m[1]), row(m[2])];
}

/** distance is the OKLab Euclidean distance as a viewer with vision v sees it (0.02 ≈ just noticeable). */
export function distance(a: string, b: string, v: Vision = 'normal'): number {
	const p = oklab(seen(a, v));
	const q = oklab(seen(b, v));
	return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

export const round2 = (n: number): number => Math.round(n * 100) / 100;
