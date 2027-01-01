// FormActions: the buttons under a form; they share its width, and on a touch screen are as tall as its boxes.
import type { ReactNode } from 'react';
import '../actions/Actions.css';
import './FormActions.css';

export function FormActions({ children }: { children: ReactNode }) {
	return <div className="actions is-form">{children}</div>;
}
