// layout.ts: structural sizes and the stacking order. Breakpoints cannot be
// custom properties (CSS does not allow var() in @media), so they are
// @custom-media names (--compact, --narrow, --wide) written to
// media.css from the numbers below; a stylesheet imports that file
// and writes `@media (--compact)`.
export const layout: Record<string, string> = {
	'rail-w': '88px', 'sidebar-w': '256px', 'bar-h': '64px', 'sheet-max': '1180px',
	// stacking order, back to front: behind, raised (controls over a map or card), overlay
	// (nav, the status tray; menus and dialogs use the browser's top layer)
	'z-behind': '-1', 'z-raised': '2', 'z-overlay': '10',
	// panel and field widths, four steps
	'size-s': '128px', 'size-m': '192px', 'size-l': '256px', 'size-xl': '448px',
	'list-w': '368px', // a list beside its page (Settings)
	// text measure (§7): wrapping follows the window within limits; a card never narrower than min-card
	'measure-text': 'min(100%, clamp(46ch, 56vw, 88ch))', 
	'min-card': '20rem', 'page-min': '320px',
	// number tiles, thumbnails, the add button
	'tile-min-w': '15rem', 'metric-min-w': '9.5rem', 'label-min-w': '3.5rem', 'panel-w': '26rem', 'sheet-w': '36rem', 'picker-w': '60rem',
	'tile-min-h': '13rem', 'chart-h': '4rem', 'thumb-w': '88px', 'thumb-h': '64px', 'fab-h': '56px',
	// square things by size (icon tiles, avatars, logos, the state art): one name each, never spacing steps added up
	'box-xs': '28px', 'box-s': '36px', 'box-m': '40px', 'box-l': '56px', 'box-xl': '88px', 'box-2xl': '96px', 'art': '160px', 'loader-lg': '72px',
	// one-off parts with a job (-s: on a phone)
	'search-h': '36px', 'search-h-s': '44px', 'badge-h': '18px', 'col-time': '88px', 'col-num': '80px', 'side-w': '304px', 'page-narrow': '576px',
	'chart-l': '10rem',
	'num-col': '7rem', // the narrowest column a number gets: room for "26 h 12 min"
	'num-next': '6px', // from a unit to the next number of the same value ("5 h 5 min"): a little more than a number to its own unit, so it reads as one
};
/** Breakpoints in px: at or below `compact` the rail becomes a bottom bar; `wide` is where a page goes two-column. */
export const breakpoints = { compact: 839, narrow: 599, wide: 1120 } as const;
/** The media each name means (rendered as @custom-media in media.css). */
export const breakpointQueries: Record<keyof typeof breakpoints, string> = {
	compact: `(max-width: ${breakpoints.compact}px)`,
	narrow: `(max-width: ${breakpoints.narrow}px)`,
	wide: `(min-width: ${breakpoints.wide}px)`,
};
