// Sheet: a native modal <dialog> as a side sheet (a bottom sheet on phones).
// place picks the wide-screen placement (side, center or corner); fit keeps it
// only as tall as its content and roomy makes a centred sheet wider. The
// browser gives the backdrop, Escape and the focus trap.
import type { ReactNode } from 'react';
import { Button } from '../button/Button.tsx';
import { Icon } from '../icon/Icon.tsx';
import type { IconName } from '../icon/index.ts';
import { useShared } from '../provider/context.ts';
import { useDialog } from './useDialog.ts';
import './dialog.css';

export function Sheet({ open, title, icon, className = '', place = 'side', fit = false, roomy = false, onClose, children }: {
	open: boolean;
	title: string;
	icon?: IconName;
	className?: string;
	place?: 'side' | 'center' | 'corner';
	fit?: boolean;
	roomy?: boolean;
	onClose: () => void;
	children: ReactNode;
}) {
	const { words } = useShared();
	const dialog = useDialog(open, onClose, { backdrop: true });
	const classes = ['dialog', 'sheet', `is-${place}`, fit && 'is-fit', roomy && 'is-roomy', className].filter(Boolean).join(' ');
	return (
		<dialog {...dialog} className={classes} aria-label={title}>
			{open && (
				<>
					<div className="sheet-head">
						{icon && <Icon name={icon} />}
						<h2>{title}</h2>
						<Button icon={{ own: 'close' }} aria-label={words.close} onClick={onClose} />
					</div>
					{children}
				</>
			)}
		</dialog>
	);
}
