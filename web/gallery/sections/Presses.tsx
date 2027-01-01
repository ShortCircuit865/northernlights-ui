import { useState } from 'react';
import { useAct, useAttempt } from 'northernlights-ui/api';
import { Button } from 'northernlights-ui/button';
import { Loader } from 'northernlights-ui/loader';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const WORK_MS = 1200; // long enough to see busy before the answer

function wait(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, WORK_MS));
}

async function sendFailing(): Promise<void> {
	await wait();
	throw new Error(words.provider.messages.rawError);
}

export function Presses() {
	const act = useAct({ failed: 'couldNotSave' });
	const card = useAct({ failed: 'couldNotSave', inPlace: true });
	const { attemptOn } = useAttempt();
	const [answer, setAnswer] = useState<string | null>(null);
	const ask = () => {
		void attemptOn(act, 'ask', sendFailing, { failed: 'couldNotSave' }).then((failure) => {
			setAnswer(failure?.text ?? words.presses.worked);
		});
	};
	const cardFailure = card.failed('card');
	return (
		<Section title={words.sections.presses}>
			<div className="gallery-row">
				<Cell name={words.presses.save}>
					<span className="gallery-row">
						{act.busy('save') && <Loader size="s" />}
						<Button disabled={act.busy('save')} onClick={() => { void act.run('save', sendFailing); }}>{words.presses.save}</Button>
					</span>
				</Cell>
				<Cell name={words.presses.saveInPlace}>
					<span className="gallery-row">
						{card.busy('card') && <Loader size="s" />}
						<Button disabled={card.busy('card')} onClick={() => { void card.run('card', sendFailing); }}>{words.presses.saveInPlace}</Button>
						{cardFailure && <span className="t-caption">{cardFailure.text}</span>}
					</span>
				</Cell>
				<Cell name={words.presses.ask}>
					<span className="gallery-row">
						{act.busy('ask') && <Loader size="s" />}
						<Button disabled={act.busy('ask')} onClick={ask}>{words.presses.ask}</Button>
						{answer && <span className="t-caption">{answer}</span>}
					</span>
				</Cell>
			</div>
		</Section>
	);
}
