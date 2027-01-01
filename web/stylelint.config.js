// Stylelint: every visual value is a token. Raw colours, lengths, durations, z-indexes and
// font settings live in theme/ alone. Media-query widths are named breakpoints.

const rawTime = '/(^|[^\\w-])\\d*\\.?\\d+(ms|s)\\b/';

export default {
	ignoreFiles: ['theme/**', 'dist/**'],
	rules: {
		'color-no-hex': true,
		'color-named': 'never',
		'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
		'unit-disallowed-list': [['px', 'rem', 'em', 'ms', 's'], { ignoreMediaFeatureNames: { px: ['min-width', 'max-width', 'width'] } }],
		'media-feature-name-disallowed-list': ['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height'],
		'declaration-property-value-allowed-list': {
			'font-family': ['/^var\\(/', 'inherit'],
			font: ['/^var\\(/', 'inherit'],
			'font-size': ['/^var\\(/', 'inherit'],
			'font-weight': ['/^var\\(/', 'inherit'],
			'line-height': ['/^var\\(/', 'inherit', 'normal'],
			'letter-spacing': ['/^var\\(/', 'inherit', 'normal'],
			'z-index': ['/^var\\(/', 'auto'],
		},
		'declaration-property-value-disallowed-list': {
			'/^(transition|animation)(-duration|-delay)?$/': [rawTime],
		},
	},
};
