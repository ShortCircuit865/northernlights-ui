// Ring: a ring of radial ticks that turns slowly, each tick jittering on its own clock. Alone it is the busy mark
// (panels in progress); inside a Pulse it rings the newest point (around). Its own drawing, so an app's icon set can
// neither miss nor replace it.
import { amb, cssVars } from './ambient.ts';
import './ambient.css';
import '../motion/motion.css';

const WAIT_TICKS = 48; // a busy ring is big, so it carries many ticks
const PULSE_TICKS = 12; // the ring round a pulsing point is small: a tick every hour of a clock face

export function Ring({ seed = 'ring', around, className = '' }: { seed?: string | number; around?: boolean; className?: string }) {
	const ticks = around ? PULSE_TICKS : WAIT_TICKS;
	return (
		<span className={`ring${around ? '' : ' is-wait'} ${className}`} aria-hidden="true" data-live>
			{Array.from({ length: ticks }, (_, i) => <span key={i} className="tk" style={cssVars({ '--a': `${i / ticks}turn` })}><i className="amb" style={amb(`${seed}:${i}`)} /></span>)}
		</span>
	);
}
