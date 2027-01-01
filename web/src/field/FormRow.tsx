// FormRow: a field with the button that acts on it beside its box; on a phone the button goes under it.
import type { ReactNode } from 'react';
import './Field.css';

export function FormRow({ action, children }: { action: ReactNode; children: ReactNode }) {
	return (
		<div className="form-row">
			{children}
			<div className="form-row-act">{action}</div>
		</div>
	);
}
