// Nudge: the small tinted box that asks one thing (red when something waits or
// is wrong, calm when it only asks). Its icon can be a node, like a home's dot.
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Icon } from '../icon/Icon.tsx';
import type { IconName } from '../icon/index.ts';
import './Nudge.css';

type Role = ComponentPropsWithRef<'div'>['role'];

export function Nudge({ icon, lead, tone, title, note, actions, role, label, id, focusable, heading }: {
	icon?: IconName;
	lead?: ReactNode; // a node in the icon's place (a home's coloured dot)
	tone: 'alert' | 'calm';
	title: ReactNode;
	note?: ReactNode;
	actions?: ReactNode;
	role?: Role;
	label?: string;
	id?: string;
	focusable?: boolean; // a jump may put focus on it
	heading?: boolean; // the title is an h2
}) {
	const Title = heading ? 'h2' : 'span';
	const mark = lead ?? (icon && <Icon name={icon} />);
	return (
		<div id={id} role={role} aria-label={label} tabIndex={focusable ? -1 : undefined} className={`nudge nudge-${tone}`}>
			{mark && <span className="nudge-lead">{mark}</span>}
			<div className="nudge-body">
				<div className="nudge-text">
					<Title className="nudge-title">{title}</Title>
					{note && <span className="nudge-note">{note}</span>}
				</div>
				{actions && <div className="nudge-actions">{actions}</div>}
			</div>
		</div>
	);
}
