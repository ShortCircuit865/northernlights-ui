import { tokens } from 'northernlights-ui/tokens';
import type { CSSProperties } from 'react';
import words from '../en.json';
import { Section } from '../Section.tsx';

const NAMES = Object.entries(tokens.dark).filter(([, value]) => value.startsWith('#')).map(([name]) => name);

export function Colors() {
	return (
		<Section title={words.sections.colors}>
			<ul className="gallery-swatches">
				{NAMES.map((name) => (
					<li key={name}>
						<span className="gallery-swatch" style={{ '--swatch': `var(--${name})` } as CSSProperties} />
						<span className="t-caption">{name}</span>
					</li>
				))}
			</ul>
		</Section>
	);
}
