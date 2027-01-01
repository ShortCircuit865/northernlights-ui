// ambient.ts: the seeded randomness behind ambient.css. Each element gets two
// numbers in [0, 1): --amb-u picks its period between --amb-min and --amb-max,
// --amb-v its phase. They come from a hash of the element's data (a tile title and
// an index), so the effect looks random but is the same on every render: no JS runs
// per frame, the stylesheet loops forever.
import type { CSSProperties } from 'react';

const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;
const UINT32 = 4294967296;
const SECOND_SALT = 'v';
// murmur3's finalizer: FNV-1a alone moves little when only a key's last characters differ,
// so neighbouring keys got neighbouring numbers; this mix gives every input bit a say in every output bit.
const MIX_HIGH_SHIFT = 16;
const MIX_LOW_SHIFT = 13;
const MIX_MUL_A = 0x85ebca6b;
const MIX_MUL_B = 0xc2b2ae35;

/** seeded returns a stable number in [0, 1) for a key (FNV-1a, then an avalanche mix). */
function seeded(key: string | number): number {
	let h = FNV_OFFSET;
	const s = String(key);
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, FNV_PRIME);
	}
	h ^= h >>> MIX_HIGH_SHIFT;
	h = Math.imul(h, MIX_MUL_A);
	h ^= h >>> MIX_LOW_SHIFT;
	h = Math.imul(h, MIX_MUL_B);
	h ^= h >>> MIX_HIGH_SHIFT;
	return (h >>> 0) / UINT32;
}

/** cssVars gives a style prop values that are only custom properties, typed here so no global declaration reaches an app. */
export function cssVars(values: Record<`--${string}`, string | number>): CSSProperties {
	return values as CSSProperties;
}

/** amb returns the style for one ambient element: its own period (--amb-u) and phase (--amb-v). */
export function amb(key: string | number): CSSProperties {
	return cssVars({
		'--amb-u': seeded(key),
		'--amb-v': seeded(`${key}${SECOND_SALT}`),
	});
}
