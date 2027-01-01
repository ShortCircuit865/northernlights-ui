// Combobox: a text box with a floating list of suggestions under it. The caller fetches and says what state
// the answer is in; this only shows the options, marks one and reports a pick. The list opens on typing, on
// Up or Down, and on focus when there are options; it shuts on a pick, Escape and when focus leaves. Enter takes
// the marked option only when the answer is ready and never sends the form; Escape is the browser's when the
// list is shut. Keys during composing are left to the input. Where CSS anchor positioning exists the panel is
// a manual popover placed by CSS (Combobox.css), as wide as the box and never taking the focus; elsewhere it
// is an ordinary box under the input. A hidden popover is silent, so the status line stands outside it.
import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Field } from '../field/Field.tsx';
import type { PartIcon } from '../icon/Mark.tsx';
import './Combobox.css';

const listIdOf = (id: string): string => `${id}-list`;
const optionIdOf = (id: string, index: number): string => `${id}-${index}`;

/** Whether the browser places the panel by CSS anchor positioning; without it (jsdom too) the panel stays absolute. */
const ANCHORED = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('position-area', 'block-end') && CSS.supports('selector(:popover-open)');

export type ComboboxState = 'idle' | 'waiting' | 'ready' | 'failed';

const POPOVER_MANUAL = 'manual'; // a popover the list shows and hides by hand

interface Props<T> {
	label: string;
	icon?: PartIcon;
	name: string;
	error?: string;
	placeholder: string;
	text: string;
	onText: (text: string) => void;
	options: readonly T[];
	state: ComboboxState;
	listLabel: string;
	keyOf: (item: T) => string;
	row: (item: T) => ReactNode;
	onPick: (item: T) => void;
	emptyText: string;
	failedText: string;
	autoFocus?: boolean;
}

export function Combobox<T>({ label, icon, name, error, placeholder, text, onText, options, state,
	listLabel, keyOf, row, onPick, emptyText, failedText, autoFocus }: Props<T>) {
	const [open, setOpen] = useState(false);
	const [focused, setFocused] = useState(false);
	const [active, setActive] = useState(0);
	const wrap = useRef<HTMLDivElement>(null);
	const panel = useRef<HTMLDivElement>(null);
	const panelOpen = useRef(false);
	const listShown = open && options.length > 0 && state !== 'failed';
	const mark = Math.min(active, Math.max(0, options.length - 1));
	const markedItem = options[mark];
	const markedKey = markedItem === undefined ? undefined : keyOf(markedItem);
	const lineText = !focused ? '' : state === 'failed' ? failedText : state === 'ready' && options.length === 0 ? emptyText : '';
	const shown = listShown || lineText !== '';

	// A shorter list never leaves the mark outside it.
	useEffect(() => {
		if (active !== mark) setActive(mark);
	}, [active, mark]);

	// The marked option stays in sight.
	useEffect(() => {
		if (!listShown) return;
		wrap.current?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
	}, [listShown, mark, markedKey]);

	// The panel is a manual popover where it floats: shown while it has a list or a line, hidden otherwise.
	useEffect(() => {
		if (!ANCHORED) return;
		const p = panel.current;
		if (!p) return;
		if (shown && !panelOpen.current) {
			p.showPopover?.();
			panelOpen.current = true;
		} else if (!shown && panelOpen.current) {
			p.hidePopover?.();
			panelOpen.current = false;
		}
	}, [shown]);

	const pick = (item: T) => {
		setOpen(false);
		onPick(item);
	};
	const change = (e: ChangeEvent<HTMLInputElement>) => {
		onText(e.target.value);
		setOpen(true);
		setActive(0);
	};
	const focus = () => {
		setFocused(true);
		if (options.length > 0 && state !== 'failed') setOpen(true);
	};
	const blur = () => {
		setOpen(false);
		setFocused(false);
	};
	const key = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.nativeEvent.isComposing) return;
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			if (options.length === 0) return;
			e.preventDefault();
			setOpen(true);
			if (state !== 'ready') return;
			setActive((i) => (Math.min(i, options.length - 1) + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length);
		} else if (e.key === 'Enter') {
			e.preventDefault(); // never sends the form, whatever the list shows
			const picked = options[mark];
			if (state === 'ready' && listShown && picked !== undefined) pick(picked);
		} else if (e.key === 'Escape' && listShown) {
			e.preventDefault(); // the list shuts first; a second Escape is the dialog's
			setOpen(false);
		}
	};

	return (
		<Field label={label} icon={icon} error={error}>
			{(control) => {
				const list = listShown && (
					<ul id={listIdOf(control.id)} className="combobox-list" role="listbox" aria-label={listLabel}>
						{options.map((item, i) => (
							<li key={keyOf(item)} id={optionIdOf(control.id, i)} role="option" aria-selected={i === mark}
								className={`combobox-option${i === mark ? ' is-highlighted' : ''}`}
								onClick={() => pick(item)}>
								{row(item)}
							</li>
						))}
					</ul>
				);
				return (
					<div ref={wrap} className="combobox">
						<input {...control} name={name} value={text} onChange={change} onKeyDown={key} onFocus={focus} onBlur={blur}
							placeholder={placeholder} role="combobox" aria-expanded={listShown} aria-controls={listIdOf(control.id)}
							aria-activedescendant={listShown ? optionIdOf(control.id, mark) : undefined} aria-autocomplete="list" autoComplete="off" autoFocus={autoFocus} />
						<div ref={panel} className="combobox-panel menu is-scroll" popover={ANCHORED ? POPOVER_MANUAL : undefined} hidden={ANCHORED ? undefined : !shown} onMouseDown={(e) => e.preventDefault()}>
							{list}
							<div className="combobox-line" aria-hidden="true">{lineText}</div>
						</div>
						<div className="combobox-status visually-hidden" role="status">{lineText}</div>
					</div>
				);
			}}
		</Field>
	);
}
