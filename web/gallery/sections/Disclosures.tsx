import { Icon } from 'northernlights-ui/icon';
import { Disclosure } from 'northernlights-ui/disclosure';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function Disclosures() {
	return (
		<Section title={words.sections.disclosure}>
			<div className="gallery-row">
				<Cell name={words.disclosure.closed}>
					<div className="gallery-wide"><Disclosure summary={words.disclosure.summary}>{words.disclosure.body}</Disclosure></div>
				</Cell>
				<Cell name={words.disclosure.lead}>
					<div className="gallery-wide">
						<Disclosure summary={words.disclosure.summary} lead={<Icon name="person" size="s" />}>{words.disclosure.body}</Disclosure>
					</div>
				</Cell>
				<Cell name={words.disclosure.end}>
					<div className="gallery-wide">
						<Disclosure summary={words.disclosure.summary} says={words.disclosure.says} end={<Icon name="map" size="s" />}>{words.disclosure.body}</Disclosure>
					</div>
				</Cell>
				<Cell name={words.disclosure.open}>
					<div className="gallery-wide"><Disclosure summary={words.disclosure.summary} open>{words.disclosure.body}</Disclosure></div>
				</Cell>
			</div>
		</Section>
	);
}
