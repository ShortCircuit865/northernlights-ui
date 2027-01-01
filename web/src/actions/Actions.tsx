// Actions: a row of buttons under a dialog, a sheet, a form or a state panel.
// It is aligned to the end by default; `align="center"` centres it. On a phone
// `phone="stacked"` puts the main action on top, `phone="halves"` makes two halves.
import type { ReactNode } from 'react';
import './Actions.css';

export function Actions({ align = 'end', phone, children }: { align?: 'end' | 'center'; phone?: 'stacked' | 'halves'; children: ReactNode }) {
	const classes = ['actions'];
	if (align === 'center') classes.push('is-center');
	if (phone) classes.push(`is-${phone}`);
	return <div className={classes.join(' ')}>{children}</div>;
}
