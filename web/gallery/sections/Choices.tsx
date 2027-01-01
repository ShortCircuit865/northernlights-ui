import { useState } from 'react';
import { Choice, Choices, Filter, type Option } from 'northernlights-ui/choice';
import { Segment } from 'northernlights-ui/segment';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const UNITS = [
	{ value: 'mi', label: words.choices.mi },
	{ value: 'km', label: words.choices.km },
] as const;

const ICON_MODES = [
	{ value: 'map', label: words.choices.map, icon: 'map' },
	{ value: 'date', label: words.choices.date, icon: 'calendar' },
] as const;

const BASE_OPTIONS: readonly Option<'hike' | 'run' | 'walk'>[] = [
	{ value: 'hike', label: words.choices.hike, icon: 'place', count: 12 },
	{ value: 'run', label: words.choices.run, tone: { ink: 'var(--hue-green)', soft: 'color-mix(in srgb, var(--hue-green) 16%, transparent)' } },
	{ value: 'walk', label: words.choices.walk, divided: true, inner: true, tone: { ink: 'var(--hue-blue)', soft: 'color-mix(in srgb, var(--hue-blue) 16%, transparent)' } },
];

export function ChoicesSection() {
	const [unit, setUnit] = useState<'mi' | 'km'>('mi');
	const [mode, setMode] = useState<'map' | 'date'>('map');
	const [single, setSingle] = useState<'hike' | 'run' | 'walk'>('hike');
	const [filter, setFilter] = useState<'hike' | 'run' | 'walk' | null>(null);
	const [multi, setMulti] = useState<('hike' | 'run' | 'walk')[]>(['hike']);
	return (
		<Section title={words.sections.choices}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.choices.segment}>
					<Segment label={words.choices.segment} options={UNITS} value={unit} onChange={setUnit} />
				</Cell>
				<Cell name={words.choices.segmentSmall}>
					<Segment size="s" unmarked label={words.choices.segmentSmall} options={UNITS} value={unit} onChange={setUnit} />
				</Cell>
				<Cell name={words.choices.segmentIcons}>
					<Segment label={words.choices.segmentIcons} options={ICON_MODES} value={mode} onChange={setMode} />
				</Cell>
				<Cell name={words.choices.segmentDisabled}>
					<Segment label={words.choices.segmentDisabled} options={UNITS} value="mi" onChange={setUnit} disabled />
				</Cell>
				<Cell name={words.choices.choice}>
					<Choice label={words.choices.choice} options={BASE_OPTIONS} value={single} onChange={setSingle} />
				</Cell>
				<Cell name={words.choices.filter}>
					<Filter label={words.choices.filter} options={BASE_OPTIONS} value={filter} onChange={setFilter} />
				</Cell>
				<Cell name={words.choices.choices}>
					<Choices label={words.choices.choices} options={BASE_OPTIONS} values={multi} onChange={setMulti} />
				</Cell>
			</div>
		</Section>
	);
}
