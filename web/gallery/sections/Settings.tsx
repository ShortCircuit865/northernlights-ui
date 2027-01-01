import { useState } from 'react';
import { Setting } from 'northernlights-ui/setting';
import { Switch } from 'northernlights-ui/switch';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function SettingsSection() {
	const [metric, setMetric] = useState(true);
	const [sync, setSync] = useState(false);
	const [labels, setLabels] = useState(true);
	return (
		<Section title={words.sections.settings}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.settings.row}>
					<div className="gallery-wide">
						<Setting label={words.settings.label} hint={words.settings.hint}>
							<Switch label={words.settings.metric} hint={words.settings.metricHint} checked={metric} onChange={setMetric} />
						</Setting>
					</div>
				</Cell>
				<Cell name={words.settings.off}>
					<div className="gallery-wide">
						<Switch label={words.settings.sync} checked={sync} onChange={setSync} />
					</div>
				</Cell>
				<Cell name={words.settings.bare}>
					<div className="gallery-wide">
						<Switch label={words.settings.bareLabel} checked={labels} bare onChange={setLabels} />
					</div>
				</Cell>
				<Cell name={words.settings.disabled}>
					<div className="gallery-wide">
						<Switch label={words.settings.disabledLabel} checked={false} disabled onChange={() => undefined} />
					</div>
				</Cell>
			</div>
		</Section>
	);
}
