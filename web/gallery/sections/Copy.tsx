import { Copy } from 'northernlights-ui/copy';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function Copies() {
	return (
		<Section title={words.sections.copy}>
			<div className="gallery-row">
				<Cell name={words.copy.default}>
					<div className="gallery-wide"><Copy text={words.copy.sample} name={words.copy.deviceKey} /></div>
				</Cell>
				<Cell name={words.copy.long}>
					<div className="gallery-wide"><Copy text={words.copy.longText} name={words.copy.deviceKey} /></div>
				</Cell>
			</div>
		</Section>
	);
}
