// space.ts: the eight-step scale (--sp-N, N in quarter-steps of 4 px: sp-4 = 16 px) and five distances by meaning:
// tight 4 (a title and its line, a label and its box), near 8 (a box and its note, a mark and its word), related 12 (one group), group 20 (field to field, heading to content, a card's padding), section 32.
// Group 20 is allowed as its own step because 16 is too tight and 24 too loose for those places.
export const space: Record<string, string> = {
	'sp-1': '4px', 'sp-2': '8px', 'sp-3': '12px', 'sp-4': '16px', 'sp-6': '24px', 'sp-8': '32px', 'sp-12': '48px', 'sp-16': '64px',
	'gap-tight': 'var(--sp-1)', 'gap-near': 'var(--sp-2)', 'gap-related': 'var(--sp-3)', 'gap-group': '20px', 'gap-section': 'var(--sp-8)',
};
