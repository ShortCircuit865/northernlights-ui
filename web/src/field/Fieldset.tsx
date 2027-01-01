// Fieldset: a named set of fields or stops, with the shared legend and spacing of the question forms.
import type { ReactNode } from 'react';
import './Field.css';

export function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
	return (
		<fieldset className="fieldset">
			<legend>{legend}</legend>
			{children}
		</fieldset>
	);
}
