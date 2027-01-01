import words from '../en.json';
import { Section } from '../Section.tsx';

const STYLES = ['t-display', 't-headline', 't-title-l', 't-title-m', 't-body', 't-label', 't-detail', 't-caption'];

export function TextStyles() {
	return (
		<Section title={words.sections.text}>
			{STYLES.map((style) => (
				<p key={style} className="gallery-text">
					<span className="t-caption">{style}</span>
					<span className={style}>{words.sample}</span>
				</p>
			))}
		</Section>
	);
}
