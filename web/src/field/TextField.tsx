// TextField: a Field with a native input; every other prop is the input's own.
import type { InputHTMLAttributes } from 'react';
import { Field, type ControlProps, type FieldProps } from './Field.tsx';

export function TextField({ label, hint, error, optional, icon, ...input }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, keyof ControlProps>) {
	return (
		<Field label={label} hint={hint} error={error} optional={optional} icon={icon}>
			{(control) => <input {...input} {...control} />}
		</Field>
	);
}
