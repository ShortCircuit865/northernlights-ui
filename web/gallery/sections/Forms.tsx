import { useRef, useState } from 'react';
import { missing, useSubmit } from 'northernlights-ui/api';
import { Button } from 'northernlights-ui/button';
import { Problem } from 'northernlights-ui/callout';
import { FieldGroup, FieldRow, Fieldset, FormRow, SecretField, TextField } from 'northernlights-ui/field';
import { FormActions } from 'northernlights-ui/form-actions';
import { NumberField } from 'northernlights-ui/number-field';
import { Stepper } from 'northernlights-ui/stepper';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const MIN_RATE = 100;
const MAX_RATE = 240;
const START_RATE = 150;
const NAME_TAKEN = 'name_taken';

/** refused: the gallery's stand-in for a server error, with its message and, when given, its code. */
function refused(message: string, code?: string): Error {
	return Object.assign(new Error(message), code === undefined ? {} : { code });
}

function SavedNumber() {
	const [rate, setRate] = useState(START_RATE);
	return (
		<NumberField label={words.forms.numberLabel} value={rate} min={MIN_RATE} max={MAX_RATE} unit={words.forms.numberUnit} saved onChange={setRate} />
	);
}

/** ProfileForm: the first send is refused at the name box; the next is refused as the form's own failure. */
function ProfileForm() {
	const [name, setName] = useState(words.forms.sampleName);
	const [token, setToken] = useState(words.forms.sampleToken);
	const presses = useRef(0);
	const form = useSubmit({ name, token }, {
		send: async () => {
			presses.current += 1;
			if (presses.current % 2 === 1) throw refused(words.forms.nameTakenDetail, NAME_TAKEN);
			throw refused(words.forms.sendFailedDetail);
		},
		check: () => missing('name', name, words.forms.nameNeeded),
		blame: { [NAME_TAKEN]: { field: 'name' } },
		words: { [NAME_TAKEN]: words.forms.nameTaken },
		fallback: 'couldNotSave',
	});
	return (
		<form onSubmit={form.submit} noValidate>
			<Fieldset legend={words.forms.legend}>
				<TextField
					label={words.forms.name}
					name="name"
					value={name}
					onChange={(e) => setName(e.target.value)}
					hint={words.forms.nameHint}
					error={form.error('name')}
				/>
				<SecretField
					label={words.forms.secret}
					name="token"
					autoComplete="off"
					value={token}
					onChange={(e) => setToken(e.target.value)}
					error={form.error('token')}
				/>
				<Problem f={form.failed} />
				<FormActions><Button type="submit" look="filled">{words.forms.send}</Button></FormActions>
			</Fieldset>
		</form>
	);
}

export function Forms() {
	return (
		<Section title={words.sections.forms}>
			<div className="gallery-row">
				<Cell name={words.forms.withHint}>
					<div className="gallery-wide">
						<TextField label={words.forms.name} name="hintName" hint={words.forms.nameHint} />
					</div>
				</Cell>
				<Cell name={words.forms.optionalIcon}>
					<div className="gallery-wide">
						<TextField label={words.forms.nickname} name="nickname" optional icon="calendar" />
					</div>
				</Cell>
				<Cell name={words.forms.withError}>
					<div className="gallery-wide">
						<TextField label={words.forms.name} name="errorName" error={words.forms.nameError} />
					</div>
				</Cell>
				<Cell name={words.forms.off}>
					<div className="gallery-wide">
						<TextField label={words.forms.accountId} name="accountId" value={words.forms.accountValue} readOnly disabled />
					</div>
				</Cell>
				<Cell name={words.forms.group}>
					<div className="gallery-wide">
						<FieldGroup label={words.forms.groupLabel} hint={words.forms.groupHint}>
							{(ids) => (
								<div role="group" aria-labelledby={ids.labelledBy} aria-describedby={ids.describedBy} className="gallery-list">
									<span>{words.forms.groupOne}</span>
									<span>{words.forms.groupTwo}</span>
								</div>
							)}
						</FieldGroup>
					</div>
				</Cell>
				<Cell name={words.forms.row}>
					<div className="gallery-wide">
						<FieldRow>
							<TextField label={words.forms.name} name="rowName" />
							<TextField label={words.forms.email} name="rowEmail" type="email" />
						</FieldRow>
					</div>
				</Cell>
				<Cell name={words.forms.secretRow}>
					<div className="gallery-wide">
						<FieldRow>
							<SecretField label={words.forms.secret} name="rowSecret" autoComplete="off" />
							<TextField label={words.forms.email} name="secretEmail" type="email" />
						</FieldRow>
					</div>
				</Cell>
				<Cell name={words.forms.formRow}>
					<div className="gallery-wide">
						<FormRow action={<Button>{words.forms.formRowAction}</Button>}>
							<TextField label={words.forms.formRowLabel} name="stopName" hint={words.forms.formRowHint} />
						</FormRow>
					</div>
				</Cell>
				<Cell name={words.forms.stepper}>
					<div className="gallery-stepper">
						<Stepper
							back={{ label: words.forms.back, go: null }}
							next={{ label: words.forms.next, go: () => undefined, held: true }}
						>
							<span className="t-label">{words.forms.step}</span>
						</Stepper>
					</div>
				</Cell>
				<Cell name={words.forms.number}>
					<SavedNumber />
				</Cell>
				<Cell name={words.forms.form}>
					<div className="gallery-wide"><ProfileForm /></div>
				</Cell>
			</div>
		</Section>
	);
}
