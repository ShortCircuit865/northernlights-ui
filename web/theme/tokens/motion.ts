// motion.ts: every duration, delay, stagger, loop period and easing the
// shared parts know; an app adds its own in its theme file. One place to retune how fast the whole UI feels. Names say the job
// (motion-bar-y: a bar growing), not the number. Reduced motion zeroes them
// in base.css.
export const motion: Record<string, string> = {
	// durations: four steps
	'motion-fast': '200ms', 'motion-default': '350ms', 'motion-slow': '600ms',
		'motion-long': '1600ms', // bars growing, a line drawing, a number counting up
	// how long a hover card stays open after the pointer leaves, so a drift off the map or between map and card does not slam it shut
	'motion-hold': '300ms',
	// one stagger step
	stagger: '40ms',
	// ambient effects (never still): each element gets its own period between amb-min and amb-max (ambient.ts)
	// the welcome: the words rise in turn
	'rise-delay': '250ms', 'rise-step': '90ms',
	'amb-min': '2.4s', 'amb-max': '7s', 'motion-draw': '2400ms',
	// the alive vocabulary (pulse, ring, moments, roll, lift): one layer each, seeded per element (ambient.ts)
	'pulse-min': '2.6s', 'pulse-max': '3.6s', // the newest point sends one soft halo every 2.6-3.6 s
	'moment-play': '1200ms', // one hop or ripple
	'moment-min': '8s', 'moment-max': '16s', // the quiet between two moments on a page
	crowd: '0.3', // the share of moments that land on 2 or 3 points at once
	'hop-rise': '-4px', // a hop rises one spacing step
	'ripple-grow': '4', // a ripple ends at 4 times its dot
	'enter-scale': '0.97', // a card or menu that arrives starts this much smaller and settles to full size
	'beat-scale': '1.6', // the newest point beats once, this much bigger, when new data lands
	'jit-min': '1.4s', 'jit-max': '3.2s', 'jit-steps': '3', // each ring tick jitters on its own clock, in small jumps (Rehoboam)
	'ring-turn': '90s', // the ring turns once in a minute and a half
	'ring-d': '28px', // the ring around a pulsing point
	'tick-l': '4px', 'tick-o': '0.55', // one tick's length and ink
	lift: '-4px', // the bar or point under the pointer rises one spacing step
	roll: 'var(--motion-long)', // number roll: digits roll into place on the spatial spring
	'float-rise': '-2px', // how far a resting card floats and a hovered card lifts
	// route lines (RouteLines, PlayingLines): drawn once or looping behind content
	'route-draw': '6s',
	'route-delay-1': '500ms',
	'route-delay-2': '1600ms',
	'route-delay-3': '2600ms',
	'route-play': '24s',
	'route-play-gap': '4s',
	'route-o': '0.3',
	'route-o-welcome': '0.6',
	// easings
	'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
	'ease-away': 'cubic-bezier(0.5, 0, 1, 1)', // slow to leave, then gone
	settle: 'cubic-bezier(0.16, 1, 0.3, 1)', // fast start, long gentle landing
	'spring-spatial': 'linear(0, 0.006, 0.025 2.8%, 0.101 6.1%, 0.539 18.9%, 0.721 25.3%, 0.849 31.5%, 0.937 38.1%, 0.968 41.8%, 0.991 45.7%, 1.006 50.1%, 1.015 55%, 1.017 63.9%, 1.001)',
	'spring-bouncy': 'linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1)',
};
