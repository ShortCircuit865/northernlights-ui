// RouteLines: colored lines that draw themselves once, one after another, then are still. PlayingLines: the three
// made-up lines drawing, resting and leaving over and over. Behind the content, never over it.
import type { CSSProperties } from 'react';
import { MADE_UP_BOX, madeUpLines, type Line } from './shapes.ts';
import './RouteLines.css';

/** RouteLines fills its parent's box (which must be positioned). */
export function RouteLines({ lines, viewBox, className = '' }: { lines: Line[]; viewBox: string; className?: string }) {
	return (
		<svg className={className ? `route-lines ${className}` : 'route-lines'} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			{lines.map((l, i) => <path key={i} d={l.d} pathLength={1} style={{ '--k': l.color } as CSSProperties} />)}
		</svg>
	);
}

/** PlayingLines fills the box its page gives it with the three made-up lines, each in its own box of that size that
 *  slides in and out while its drawing slides the other way: the line stands still and is uncovered, so only
 *  `transform` moves. `colors` holds the three CSS colors; `bright` is the stronger ink. */
export function PlayingLines({ colors, bright = false }: { colors: readonly [string, string, string]; bright?: boolean }) {
	const lines = madeUpLines(colors);
	return (
		<div className={bright ? 'play-lines is-bright' : 'play-lines'} aria-hidden="true">
			{lines.map((l, i) => (
				<div key={i} className="play-line" style={{ '--n': i } as CSSProperties}><RouteLines lines={[l]} viewBox={MADE_UP_BOX} className="is-still" /></div>
			))}
		</div>
	);
}
