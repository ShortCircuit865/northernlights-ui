// type.ts: the type scale. Each role is a whole `font` shorthand (weight
// size/line-height family); stylesheets use `font: var(--type-*)` and nothing
// else, so no page invents a size, weight or line height.
// The words are in the device's own face, so nothing is fetched and nothing jumps. Weights are 400, 600 and 700
// only: every system has those (Windows' Segoe UI draws 500 as 400 and 650 as 700).
export const type: Record<string, string> = {
	font: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
	'type-display': '600 2.75rem/1.05 var(--font)', 'type-headline': '700 1.875rem/1.15 var(--font)', 'type-title-l': '700 1.375rem/1.25 var(--font)',
	'type-title-m': '600 1rem/1.35 var(--font)',
	'type-body': '400 1rem/1.45 var(--font)', // 16 px, the text in a box too: under 16 px an iPhone zooms the page in
	'type-label': '600 0.9375rem/1.3 var(--font)',
	'type-caption': '400 0.875rem/1.45 var(--font)',
	'type-detail': '400 0.9375rem/1.45 var(--font)', // the line under a row's title
	'type-axis': '400 0.8125rem/1.3 var(--font)', // the marks on a chart's or a map's axis, and the names inside a chart's band
	// numbers (N-1): the only two numeral sizes, and the grey unit that sits on their baseline
	'num-l': '700 2.375rem/1 var(--font)', 'num-s': '700 1.5rem/1 var(--font)', 'num-unit': '400 1rem/1 var(--font)',
	// chart labels read from arm's length: scale, months and last year's values; this year's value at its line's end
	'type-chart': '400 0.875rem/1 var(--font)', 'type-chart-strong': '700 1rem/1 var(--font)',
	'tracking-num': '-0.03em',
	// emphasis and tracking used outside the roles above
	'weight-strong': '600', 'tracking-display': '-0.02em', 'tracking-headline': '-0.01em',
	// two icon sizes: small beside words (buttons, chips, facts), md alone or as a headline; md is the grid the symbols are drawn on
	'icon-sm': '1.25rem', 'icon-md': '1.5rem',
};
