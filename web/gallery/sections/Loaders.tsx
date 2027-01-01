import { Loader, Loading } from 'northernlights-ui/loader';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function Loaders() {
	return (
		<Section title={words.sections.loader}>
			<div className="gallery-row">
				<Cell name={words.loader.default}><Loader /></Cell>
				<Cell name={words.loader.small}><Loader size="s" /></Cell>
				<Cell name={words.loader.loading}><Loading /></Cell>
			</div>
		</Section>
	);
}
