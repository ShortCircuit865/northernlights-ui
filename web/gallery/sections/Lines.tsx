import { MADE_UP_BOX, PlayingLines, RouteLines, madeUpLines } from 'northernlights-ui/route-lines';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const COLORS = ['var(--hue-green)', 'var(--hue-blue)', 'var(--hue-orange)'] as const;

export function Lines() {
	return (
		<Section title={words.sections.lines}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.lines.once}>
					<div className="gallery-lines lines-host">
						<RouteLines lines={madeUpLines(COLORS)} viewBox={MADE_UP_BOX} className="is-around" />
						<span className="on-lines">{words.lines.caption}</span>
					</div>
				</Cell>
				<Cell name={words.lines.still}>
					<div className="gallery-lines lines-host">
						<RouteLines lines={madeUpLines(COLORS)} viewBox={MADE_UP_BOX} className="is-still is-after-words" />
						<span className="on-lines">{words.lines.stillCaption}</span>
					</div>
				</Cell>
				<Cell name={words.lines.playing}>
					<div className="gallery-lines lines-host">
						<PlayingLines colors={COLORS} bright />
						<span className="on-lines">{words.lines.playingCaption}</span>
					</div>
				</Cell>
			</div>
		</Section>
	);
}
