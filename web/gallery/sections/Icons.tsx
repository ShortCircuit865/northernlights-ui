import { Icon } from 'northernlights-ui/icon';
import words from '../en.json';
import { icons, type IconName } from '../icons.ts';
import { Cell, Section } from '../Section.tsx';

export function Icons() {
	return (
		<Section title={words.sections.icons}>
			<div className="gallery-row">
				{(Object.keys(icons) as IconName[]).map((name) => (
					<Cell key={name} name={name}>
						<span className="gallery-row"><Icon name={name} /><Icon name={name} size="s" /></span>
					</Cell>
				))}
			</div>
		</Section>
	);
}
