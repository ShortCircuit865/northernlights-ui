import { useState } from 'react';
import { Button } from 'northernlights-ui/button';
import { Confirm } from 'northernlights-ui/confirm';
import type { Failure } from 'northernlights-ui/provider';
import { snack } from 'northernlights-ui/snacks';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const WORK_MS = 800; // long enough to see the button turn off while it sends

function wait(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, WORK_MS));
}

type Ask = 'works' | 'refused' | 'typed' | 'long' | null;

export function Confirms() {
	const [ask, setAsk] = useState<Ask>(null);
	const close = () => setAsk(null);
	const sendWorks = async (): Promise<Failure | null> => {
		await wait();
		snack({ text: words.confirm.worked, icon: 'check' });
		return null;
	};
	const sendRefused = async (): Promise<Failure | null> => {
		await wait();
		return { text: words.confirm.refusedText, detail: words.confirm.detailText };
	};
	return (
		<Section title={words.sections.confirm}>
			<div className="gallery-row">
				<Cell name={words.confirm.works}>
					<Button onClick={() => setAsk('works')}>{words.confirm.ask}</Button>
					<Confirm open={ask === 'works'} title={words.confirm.title} action={words.confirm.action} onConfirm={sendWorks} onClose={close}>
						<p>{words.confirm.body}</p>
					</Confirm>
				</Cell>
				<Cell name={words.confirm.refused}>
					<Button onClick={() => setAsk('refused')}>{words.confirm.ask}</Button>
					<Confirm open={ask === 'refused'} title={words.confirm.refusedTitle} action={words.confirm.refusedAction} onConfirm={sendRefused} onClose={close}>
						<p>{words.confirm.refusedBody}</p>
					</Confirm>
				</Cell>
				<Cell name={words.confirm.typed}>
					<Button onClick={() => setAsk('typed')}>{words.confirm.ask}</Button>
					<Confirm open={ask === 'typed'} danger typed title={words.confirm.typedTitle} action={words.confirm.typedAction} onConfirm={sendWorks} onClose={close}>
						<p>{words.confirm.typedBody}</p>
					</Confirm>
				</Cell>
				<Cell name={words.confirm.long}>
					<Button onClick={() => setAsk('long')}>{words.confirm.ask}</Button>
					<Confirm open={ask === 'long'} title={words.confirm.longTitle} action={words.confirm.longAction} onConfirm={sendWorks} onClose={close}>
						<p>{words.confirm.longBody}</p>
					</Confirm>
				</Cell>
			</div>
		</Section>
	);
}
