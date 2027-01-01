import { Actions } from 'northernlights-ui/actions';
import { Button } from 'northernlights-ui/button';
import { FormActions } from 'northernlights-ui/form-actions';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function ActionRows() {
	return (
		<Section title={words.sections.actions}>
			<div className="gallery-row">
				<Cell name={words.actions.end}>
					<Actions>
						<Button>{words.actions.cancel}</Button>
						<Button look="filled">{words.actions.save}</Button>
					</Actions>
				</Cell>
				<Cell name={words.actions.center}>
					<Actions align="center">
						<Button look="filled">{words.actions.save}</Button>
					</Actions>
				</Cell>
				<Cell name={words.actions.form}>
					<form onSubmit={(e) => e.preventDefault()}>
						<FormActions><Button look="filled">{words.actions.save}</Button></FormActions>
					</form>
				</Cell>
				<Cell name={words.actions.stacked}>
					<Actions phone="stacked">
						<Button look="filled">{words.actions.save}</Button>
						<Button>{words.actions.cancel}</Button>
					</Actions>
				</Cell>
				<Cell name={words.actions.halves}>
					<Actions phone="halves">
						<Button>{words.actions.cancel}</Button>
						<Button look="filled">{words.actions.save}</Button>
					</Actions>
				</Cell>
				<Cell name={words.actions.long}>
					<Actions>
						<Button className="is-wrap">{words.actions.longLabel}</Button>
						<Button look="filled">{words.actions.save}</Button>
					</Actions>
				</Cell>
			</div>
		</Section>
	);
}
