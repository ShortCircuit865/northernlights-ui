// NumberField: one whole number in a box between a minus and a plus. `value` is the only number it
// knows: typing that is not a number from min to max is kept as a draft here and never sent, and
// leaving the box or stepping drops the draft first. The saved line sits in a live status that is
// always there, so it is read out when it appears.
import { useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react';
import { Mark } from '../icon/Mark.tsx';
import { useShared } from '../provider/context.ts';
import { Stepper } from '../stepper/Stepper.tsx';
import './NumberField.css';

const digitsOf = (text: string) => text.replace(/\D/g, '');

export interface NumberFieldProps {
	label: string;
	value: number;
	min: number;
	max: number;
	unit: string;
	saved: boolean;
	onChange: (n: number) => void;
}

/** NumberField: a stepper with signs around a centered number box, its unit and "Saved". */
export function NumberField({ label, value, min, max, unit, saved, onChange }: NumberFieldProps) {
	const { words } = useShared();
	const [draft, setDraft] = useState<string | null>(null);
	const maxDigits = String(max).length;
	const shown = draft ?? String(value);
	const accept = (n: number) => {
		setDraft(null);
		if (n !== value) onChange(n);
	};
	const step = (delta: number) => accept(Math.min(max, Math.max(min, value + delta)));
	const type = (e: ChangeEvent<HTMLInputElement>) => {
		const digits = digitsOf(e.target.value);
		const n = Number(digits);
		if (digits !== '' && digits.length <= maxDigits && n >= min && n <= max) accept(n);
		else setDraft(digits);
	};
	const paste = (e: ClipboardEvent<HTMLInputElement>) => {
		const { value, selectionStart, selectionEnd } = e.currentTarget;
		const start = selectionStart ?? value.length;
		const end = selectionEnd ?? value.length;
		const inserted = value.slice(0, start) + e.clipboardData.getData('text') + value.slice(end);
		const digits = digitsOf(inserted);
		if (digits.length <= maxDigits) return;
		e.preventDefault();
		setDraft(digits);
	};
	const keys = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			step(1);
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			step(-1);
		}
	};
	return (
		<div className="numberfield">
			<Stepper signs
				back={{ label: words.oneLess, go: value > min ? () => step(-1) : null }}
				next={{ label: words.oneMore, go: value < max ? () => step(1) : null }}>
				<input className="control numberfield-box" type="text" inputMode="numeric"
					role="spinbutton" aria-label={label} aria-valuenow={value} aria-valuemin={min} aria-valuemax={max}
					maxLength={maxDigits} value={shown} onChange={type} onFocus={(e) => e.currentTarget.select()}
					onPaste={paste} onBlur={() => setDraft(null)} onKeyDown={keys} />
			</Stepper>
			<span className="muted">{unit}</span>
			<span className="numberfield-saved t-label" role="status">
				{saved && draft === null && <><Mark icon={{ own: 'check' }} size="s" />{words.saved}</>}
			</span>
		</div>
	);
}
