// Popover: one button that opens a popover box, and where the box sits. The browser's popover gives Escape,
// a press outside, the top layer and focus back on the button when it closes; CSS anchor positioning places
// the box by its `place` (Popover.css). Without anchor positioning the browser centres the box, as before.
import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type ToggleEvent } from 'react';
import './Popover.css';

export type PopoverRole = 'menu' | 'dialog';
export type Place = 'below' | 'under' | 'above' | 'beside';

/** What the trigger button must carry for the browser to open and describe its popover. */
export interface TriggerProps {
	popoverTarget: string;
	'aria-haspopup': PopoverRole;
	'aria-expanded': boolean;
}

interface PopoverProps {
	role: PopoverRole;
	label: string;
	place?: Place;
	className?: string;
	trigger: (p: TriggerProps) => ReactNode;
	onToggle?: (open: boolean, box: HTMLDivElement | null) => void;
	onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
	children: ReactNode | ((close: () => void) => ReactNode);
}

export function Popover({ role, label, place = 'below', className, trigger, onToggle, onKeyDown, children }: PopoverProps) {
	const id = useId();
	const box = useRef<HTMLDivElement>(null);
	const [open, setOpen] = useState(false);
	const close = () => box.current?.hidePopover();
	const toggle = (e: ToggleEvent<HTMLDivElement>) => {
		const next = e.newState === 'open';
		setOpen(next);
		onToggle?.(next, box.current);
	};
	return (
		<>
			{trigger({ popoverTarget: id, 'aria-haspopup': role, 'aria-expanded': open })}
			<div id={id} ref={box} popover="auto" className={`menu popover is-${place}${className ? ` ${className}` : ''}`} role={role} aria-label={label} onToggle={toggle} onKeyDown={onKeyDown}>
				{typeof children === 'function' ? children(close) : children}
			</div>
		</>
	);
}
