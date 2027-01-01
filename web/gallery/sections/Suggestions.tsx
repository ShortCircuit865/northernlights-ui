import { useState } from 'react';
import { Combobox, type ComboboxState } from 'northernlights-ui/combobox';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

interface Town { code: string; name: string }
const TOWNS: Town[] = [
	{ code: 'ALD', name: words.suggestions.townA },
	{ code: 'BIR', name: words.suggestions.townB },
	{ code: 'CED', name: words.suggestions.townC },
];

function SuggestionBox({ id, state, options }: { id: string; state: ComboboxState; options: readonly Town[] }) {
	const [text, setText] = useState('');
	return (
		<Combobox
			label={words.suggestions.label}
			icon="place"
			name={id}
			placeholder={words.suggestions.placeholder}
			text={text}
			onText={setText}
			options={options}
			state={state}
			listLabel={words.suggestions.listLabel}
			keyOf={(town) => town.code}
			row={(town) => (
				<span className="grow">
					<span>{town.name}</span>
					<span className="t-caption">{town.code}</span>
				</span>
			)}
			onPick={(town) => setText(town.name)}
			emptyText={words.suggestions.emptyText}
			failedText={words.suggestions.failedText}
		/>
	);
}

export function Suggestions() {
	return (
		<Section title={words.sections.suggestions}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.suggestions.found}>
					<div className="gallery-suggest"><SuggestionBox id="towns-found" state="ready" options={TOWNS} /></div>
				</Cell>
				<Cell name={words.suggestions.noneFound}>
					<div className="gallery-suggest"><SuggestionBox id="towns-none" state="ready" options={[]} /></div>
				</Cell>
				<Cell name={words.suggestions.failed}>
					<div className="gallery-suggest"><SuggestionBox id="towns-failed" state="failed" options={[]} /></div>
				</Cell>
			</div>
		</Section>
	);
}
