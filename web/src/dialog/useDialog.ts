// useDialog: one place for opening and closing a native modal <dialog> from `open`, and for
// reporting a close the browser made itself (Escape, a form) through onClose. A close through
// `open` fires the close event too, so onClose may be called twice for one close; callers must
// bear a second call. With `backdrop`, a press that begins on the dialog element itself closes
// it.
import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

type BackdropProps = {
	onPointerDown?: (e: ReactPointerEvent<HTMLDialogElement>) => void;
	onClick?: (e: ReactMouseEvent<HTMLDialogElement>) => void;
};

export function useDialog(open: boolean, onClose: () => void, { backdrop }: { backdrop: boolean }) {
	const ref = useRef<HTMLDialogElement>(null);
	const pressedBackdrop = useRef(false);
	useEffect(() => {
		const d = ref.current;
		if (!d) return;
		if (open && !d.open) d.showModal();
		if (!open && d.open) d.close();
	}, [open]);
	// A drag that starts inside (a map pin) and ends on the padding is not a press on the backdrop:
	// the press must begin on the dialog element itself.
	const backdropProps: BackdropProps = backdrop
		? {
			onPointerDown: (e) => {
				pressedBackdrop.current = e.target === e.currentTarget;
			},
			onClick: (e) => {
				if (e.target === e.currentTarget && pressedBackdrop.current) onClose();
			},
		}
		: {};
	return { ref, onClose, ...backdropProps };
}
