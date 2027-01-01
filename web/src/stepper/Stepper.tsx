// Stepper: a way back and a way on round one thing: two icon buttons with whatever stands between them.
// An arrow with nowhere to go looks off and stays focusable (a press does nothing); a held arrow looks as
// before but waits, while where it leads is still being read. Neither takes the `disabled` attribute, which
// would drop the keyboard focus.
import type { ReactNode } from 'react';
import { Button, type ButtonLook } from '../button/Button.tsx';
import type { PartIcon } from '../icon/Mark.tsx';

/** Way is one arrow: its name, what a press does (null: nowhere, so it is off) and whether it waits. */
export interface Way {
	label: string;
	go: (() => void) | null;
	held?: boolean;
}

function Step({ way, icon, look, size }: { way: Way; icon: PartIcon; look: ButtonLook; size: 'm' | 's' }) {
	const off = way.go === null;
	const dead = off || Boolean(way.held);
	const press = () => {
		if (!dead) way.go?.();
	};
	return <Button icon={icon} look={look} size={size} className={`step${off ? ' is-off' : ''}`} aria-label={way.label} aria-disabled={dead || undefined} onClick={press} />;
}

export function Stepper({ back, next, look = 'gray', size = 'm', signs, children }: {
	back: Way;
	next: Way;
	look?: ButtonLook;
	size?: 'm' | 's';
	signs?: boolean; // a minus and a plus instead of the two chevrons (a number box)
	children?: ReactNode;
}) {
	return (
		<>
			<Step way={back} icon={{ own: signs ? 'less' : 'back' }} look={look} size={size} />
			{children}
			<Step way={next} icon={{ own: signs ? 'more' : 'next' }} look={look} size={size} />
		</>
	);
}
