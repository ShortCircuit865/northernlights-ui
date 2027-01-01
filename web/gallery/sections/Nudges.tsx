import { Button } from 'northernlights-ui/button';
import { Nudge } from 'northernlights-ui/nudge';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function Nudges() {
	return (
		<Section title={words.sections.nudge}>
			<div className="gallery-row">
				<Cell name={words.nudge.alert}>
					<div className="gallery-wide">
						<Nudge
							tone="alert"
							icon="warning"
							title={words.nudge.alertTitle}
							note={words.nudge.note}
							actions={<Button size="s">{words.nudge.action}</Button>}
						/>
					</div>
				</Cell>
				<Cell name={words.nudge.calm}>
					<div className="gallery-wide">
						<Nudge tone="calm" icon="place" title={words.nudge.calmTitle} note={words.nudge.calmNote} />
					</div>
				</Cell>
				<Cell name={words.nudge.heading}>
					<div className="gallery-wide">
						<Nudge
							tone="calm"
							heading
							title={words.nudge.calmTitle}
							note={words.nudge.calmNote}
							actions={<Button size="s" look="tonal">{words.nudge.action}</Button>}
						/>
					</div>
				</Cell>
				<Cell name={words.nudge.long}>
					<div className="gallery-wide">
						<Nudge
							tone="alert"
							icon="warning"
							title={words.nudge.longTitle}
							note={words.nudge.longNote}
							actions={<Button size="s">{words.nudge.action}</Button>}
						/>
					</div>
				</Cell>
			</div>
		</Section>
	);
}
