// Setting: one row in Settings: its name, the control, and a short note under it.
import type { ReactNode } from 'react';
import './Setting.css';

export function Setting({ label, hint, className = '', children }: {
	label: ReactNode;
	hint?: ReactNode;
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={className ? `setting ${className}` : 'setting'}>
			<span className="t-label">{label}</span>
			{children}
			{hint && <span className="t-caption">{hint}</span>}
		</div>
	);
}
