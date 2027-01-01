// SecretField: a TextField whose value can be seen for a moment: the input and a Show / Hide button beside it.
// Showing is the box's own state: never stored, hidden again each time it mounts; the button never submits.
import { useState, type InputHTMLAttributes } from 'react';
import { Button } from '../button/Button.tsx';
import { useShared } from '../provider/context.ts';
import { Field, type ControlProps, type FieldProps } from './Field.tsx';

export function SecretField({ label, hint, error, optional, icon, ...input }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, keyof ControlProps | 'type'>) {
	const { words } = useShared();
	const [shown, setShown] = useState(false);
	return (
		<Field label={label} hint={hint} error={error} optional={optional} icon={icon}>
			{(control, labelId) => (
				<div className="secret">
					<input {...input} {...control} type={shown ? 'text' : 'password'} spellCheck={input.spellCheck ?? false} autoCapitalize={input.autoCapitalize ?? 'none'} />
					<Button type="button" aria-describedby={labelId} onClick={() => setShown((s) => !s)}>{shown ? words.hide : words.show}</Button>
				</div>
			)}
		</Field>
	);
}
