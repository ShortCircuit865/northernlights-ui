import { useState } from 'react';
import { Button } from 'northernlights-ui/button';
import { Card } from 'northernlights-ui/card';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const TONE = 'var(--hue-blue)';

export function Cards() {
	const [picked, setPicked] = useState<'a' | 'b'>('a');
	const noop = () => undefined;
	return (
		<Section title={words.sections.cards}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.cards.sizeL}>
					<div className="gallery-card">
						<Card size="l" title={words.cards.title} sub={words.cards.sub}><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.sizeM}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.title} sub={words.cards.sub}><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.sizeS}>
					<div className="gallery-card">
						<Card size="s" title={words.cards.title} sub={words.cards.sub}><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.tone}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.title} tone={TONE} icon="map"><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.media}>
					<div className="gallery-card">
						<Card size="m" media label={words.cards.media}><div className="gallery-media">{words.cards.mediaBody}</div></Card>
					</div>
				</Cell>
				<Cell name={words.cards.stripe}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.title} tone={TONE} stripe><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.float}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.title} float><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.opens}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.opensTitle} to="/trips/1" tone={TONE}><p>{words.cards.body}</p></Card>
					</div>
				</Cell>
				<Cell name={words.cards.titleTarget}>
					<div className="gallery-card">
						<Card size="m" title={words.cards.titleTargetTitle} to="/trips/2" target="title" action={<Button size="s" onClick={noop}>{words.cards.action}</Button>}>
							<p>{words.cards.body}</p>
						</Card>
					</div>
				</Cell>
				<Cell name={words.cards.selectable}>
					<div className="gallery-card gallery-stack">
						<Card size="s" title={words.cards.optionA} tone={TONE} selected={picked === 'a'} onSelect={() => setPicked('a')} />
						<Card size="s" title={words.cards.optionB} tone={TONE} selected={picked === 'b'} onSelect={() => setPicked('b')} />
					</div>
				</Cell>
			</div>
		</Section>
	);
}
