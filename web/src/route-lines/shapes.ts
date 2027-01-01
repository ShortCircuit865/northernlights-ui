// The three made-up decorative route shapes and their viewBox, colored by the caller.
export interface Line { d: string; color: string }

export const MADE_UP_BOX = '0 0 1200 800';

const MADE_UP_PATHS = [
	'M-20,640C180,560,260,420,430,470S700,640,820,520S1050,260,1230,300',
	'M-20,200C150,260,300,120,470,180S760,330,900,230S1100,90,1230,140',
	'M300,860C380,700,520,760,640,700S900,620,960,800',
] as const;

/** madeUpLines: the three made-up decorative route lines tinted with three CSS colors. */
export function madeUpLines(colors: readonly [string, string, string]): Line[] {
	return [
		{ d: MADE_UP_PATHS[0], color: colors[0] },
		{ d: MADE_UP_PATHS[1], color: colors[1] },
		{ d: MADE_UP_PATHS[2], color: colors[2] },
	];
}
