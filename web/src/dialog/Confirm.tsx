// Confirm: the in-app dialog for large or bulk changes (tier 2: names the
// count and what happens) and for what cannot be undone (tier 3: red, the
// person types DELETE). The browser's confirm() is never used.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Actions } from '../actions/Actions.tsx';
import { Button } from '../button/Button.tsx';
import { Problem } from '../callout/Callout.tsx';
import { TextField } from '../field/TextField.tsx';
import { Mark } from '../icon/Mark.tsx';
import { useExplain, useShared, type Failure } from '../provider/context.ts';
import { FAILED_KEY } from '../provider/SharedProvider.tsx';
import { snack } from '../snacks/snacks.ts';
import { useDialog } from './useDialog.ts';
import './dialog.css';

/** A caller answers with a Failure or null (null when it worked); a Promise<void> is not an answer. */
export type ConfirmPress = () => Promise<Failure | null>;

const CONFIRM_WORD = 'DELETE'; // the word that confirms an irreversible change, asked for by words.typeToConfirm

export function Confirm({ open, title, children, action, cancel, danger, typed, disabled, onConfirm, onClose }: {
	open: boolean;
	title: string;
	children?: ReactNode;
	action: string; // the button names what happens ("Move 12 to the trash")
	cancel?: string; // the other button, when "Cancel" is not plain enough ("Keep device")
	danger?: boolean;
	typed?: boolean; // ask for the word DELETE first (irreversible)
	disabled?: boolean; // the question cannot be answered yet (no kind chosen, no title typed)
	onConfirm: ConfirmPress;
	onClose: () => void;
}) {
	const { words } = useShared();
	const explainRef = useExplain();
	const [word, setWord] = useState('');
	const [reason, setReason] = useState<Failure | null>(null);
	const [pending, setPending] = useState(false);
	const dialog = useDialog(open, onClose, { backdrop: false });
	// The opening on screen: an answer only belongs to the opening it was sent from.
	const live = useRef(0);
	const openings = useRef(0);
	// The guard is a ref: two presses in one frame come before the next render.
	const sending = useRef(false);
	const closeRef = useRef(onClose);
	closeRef.current = onClose;
	useEffect(() => {
		if (!open) {
			setWord('');
			setReason(null);
			return;
		}
		const id = ++openings.current;
		live.current = id;
		setWord('');
		setReason(null);
		return () => {
			if (live.current === id) live.current = 0;
		};
	}, [open]);
	const ok = !typed || word === CONFIRM_WORD;
	const press = () => {
		if (sending.current) return;
		sending.current = true;
		setReason(null);
		const from = live.current;
		const explainNow = explainRef.current;
		setPending(true);
		// A send that throws is a failure like a refusal, in the app's words.
		const sent = async (): Promise<Failure | null> => {
			try {
				return await onConfirm();
			} catch (e) {
				return explainNow(e, { failed: FAILED_KEY });
			}
		};
		void sent().then((failure) => {
			if (failure) {
				if (live.current === from) setReason(failure);
				else snack({ text: failure.text, icon: { own: 'warning' } });
			} else if (live.current === from) {
				closeRef.current();
			}
		}).finally(() => {
			sending.current = false;
			setPending(false);
		});
	};
	return (
		<dialog {...dialog} className="dialog dlg" aria-label={title}>
			{danger && <span className="tile-danger" aria-hidden="true"><Mark icon={{ own: 'warning' }} /></span>}
			<h2>{title}</h2>
			{children}
			{typed && (
				<TextField
					label={words.typeToConfirm(CONFIRM_WORD)}
					value={word}
					onChange={(e) => setWord(e.target.value)}
					autoComplete="off"
					spellCheck={false}
				/>
			)}
			<Problem f={reason} />
			<Actions>
				<Button onClick={onClose}>{cancel ?? words.cancel}</Button>
				<Button look={danger ? 'danger-filled' : 'filled'} disabled={!ok || disabled || pending} onClick={press}>{action}</Button>
			</Actions>
		</dialog>
	);
}
