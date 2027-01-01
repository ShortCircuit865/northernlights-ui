import { Button, type ButtonLook } from 'northernlights-ui/button';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const LOOKS: readonly ButtonLook[] = ['gray', 'filled', 'tonal', 'quiet', 'danger', 'danger-filled'];
const STATES = ['default', 'hover', 'focus', 'press', 'disabled', 'off'] as const;

function LookRow({ look }: { look: ButtonLook }) {
	return (
		<div className="gallery-part">
			<h3 className="t-label">{look}</h3>
			<div className="gallery-row">
				{STATES.map((state) => (
					<Cell key={state} name={words.states[state]}>
						<Button look={look} disabled={state === 'disabled'} className={state === 'off' ? 'is-off' : undefined} aria-disabled={state === 'off' || undefined} data-state={state}>{words.button.words}</Button>
					</Cell>
				))}
				<Cell name={words.button.icon}><Button look={look} icon="add">{words.button.add}</Button></Cell>
				<Cell name={words.button.small}><Button look={look} size="s">{words.button.words}</Button></Cell>
				<Cell name={words.button.iconOnly}><Button look={look} icon="close" aria-label={words.button.iconOnly} /></Cell>
				<Cell name={words.button.smallIconOnly}><Button look={look} size="s" icon="close" aria-label={words.button.smallIconOnly} /></Cell>
				{/* a floating icon has no filled looks: its ground is the raised one */}
				{look !== 'filled' && look !== 'danger-filled' && <Cell name={words.button.float}><Button look={look} float icon="place" aria-label={words.button.float} /></Cell>}
				<Cell name={words.button.link}><Button look={look} to="#link">{words.button.link}</Button></Cell>
			</div>
		</div>
	);
}

export function Buttons() {
	return (
		<Section title={words.sections.buttons}>
			{LOOKS.map((look) => <LookRow key={look} look={look} />)}
		</Section>
	);
}
