import { useState } from 'react';
import { Button } from 'northernlights-ui/button';
import { Sheet } from 'northernlights-ui/sheet';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const ITEM_COUNT = 24; // long enough that a side sheet scrolls

const ITEMS = Array.from({ length: ITEM_COUNT }, (_, i) => `${words.sheet.item} ${i + 1}`);

type Which = 'side' | 'center' | 'corner' | 'roomy' | 'long' | null;

export function Sheets() {
	const [which, setWhich] = useState<Which>(null);
	const close = () => setWhich(null);
	const open = (name: Which) => <Button onClick={() => setWhich(name)}>{words.sheet.open}</Button>;
	return (
		<Section title={words.sections.sheet}>
			<div className="gallery-row">
				<Cell name={words.sheet.side}>
					{open('side')}
					<Sheet open={which === 'side'} title={words.sheet.titleSide} onClose={close}>
						<ol className="gallery-list">
							{ITEMS.map((item) => <li key={item}>{item}</li>)}
						</ol>
					</Sheet>
				</Cell>
				<Cell name={words.sheet.center}>
					{open('center')}
					<Sheet open={which === 'center'} place="center" title={words.sheet.titleCenter} icon="map" onClose={close}>
						<p>{words.sheet.body}</p>
					</Sheet>
				</Cell>
				<Cell name={words.sheet.corner}>
					{open('corner')}
					<Sheet open={which === 'corner'} place="corner" fit title={words.sheet.titleCorner} onClose={close}>
						<p>{words.sheet.body}</p>
					</Sheet>
				</Cell>
				<Cell name={words.sheet.roomy}>
					{open('roomy')}
					<Sheet open={which === 'roomy'} place="center" roomy title={words.sheet.titleRoomy} onClose={close}>
						<p>{words.sheet.body}</p>
					</Sheet>
				</Cell>
				<Cell name={words.sheet.long}>
					{open('long')}
					<Sheet open={which === 'long'} place="center" fit title={words.sheet.titleLong} onClose={close}>
						<p>{words.sheet.longText}</p>
					</Sheet>
				</Cell>
			</div>
		</Section>
	);
}
