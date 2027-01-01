/** @vitest-environment jsdom */
import { cleanup, createEvent, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider, WORDS } from '../test/provider.tsx';
import { NumberField } from './NumberField.tsx';

afterEach(cleanup);

const LABEL = 'Maximum heart rate in beats per minute';
const UNIT = 'bpm';
const MIN = 100;
const MAX = 240;

function Harness({ start, onChange = () => undefined }: { start: number; onChange?: (n: number) => void }) {
	const [value, setValue] = useState(start);
	return (
		<NumberField label={LABEL} value={value} min={MIN} max={MAX} unit={UNIT} saved={false}
			onChange={(n) => {
				onChange(n);
				setValue(n);
			}} />
	);
}

const box = () => screen.getByRole('spinbutton', { name: LABEL }) as HTMLInputElement;
const less = () => screen.getByRole('button', { name: WORDS.oneLess });
const more = () => screen.getByRole('button', { name: WORDS.oneMore });
const type = (value: string) => fireEvent.change(box(), { target: { value } });
const paste = (text: string) => fireEvent.paste(box(), { clipboardData: { getData: () => text } });
/** press types one character as a browser does: over the selection, refusing a fourth digit. */
const press = (ch: string) => {
	const el = box();
	const start = el.selectionStart ?? el.value.length;
	const end = el.selectionEnd ?? el.value.length;
	const next = el.value.slice(0, start) + ch + el.value.slice(end);
	if (el.maxLength >= 0 && next.length > el.maxLength) return;
	fireEvent.change(el, { target: { value: next } });
	const after = Math.min(start + ch.length, box().value.length);
	box().setSelectionRange(after, after);
};

describe('NumberField', () => {
	it('names the spinbutton and its range, and shows the unit', () => {
		renderWith(<Harness start={150} />);
		expect(box().getAttribute('aria-valuenow')).toBe('150');
		expect(box().getAttribute('aria-valuemin')).toBe(String(MIN));
		expect(box().getAttribute('aria-valuemax')).toBe(String(MAX));
		expect(box().inputMode).toBe('numeric');
		expect(screen.getByText(UNIT)).toBeTruthy();
	});

	it('typing 1, 17 and 178 hands on only 178', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={150} onChange={onChange} />);
		type('1');
		expect(box().value).toBe('1');
		expect(onChange).not.toHaveBeenCalled();
		type('17');
		expect(box().value).toBe('17');
		expect(onChange).not.toHaveBeenCalled();
		type('178');
		expect(box().value).toBe('178');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(178);
	});

	it('keeps only digits, and more digits than fit stay a draft and send nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={150} onChange={onChange} />);
		type('a2b5c');
		expect(box().value).toBe('25');
		type('1650');
		expect(box().value).toBe('1650');
		expect(onChange).not.toHaveBeenCalled();
		fireEvent.blur(box());
		expect(box().value).toBe('150');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('a paste of more digits than fit is a draft and sends nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={178} onChange={onChange} />);
		fireEvent.focus(box());
		paste('1650');
		expect(box().value).toBe('1650');
		expect(onChange).not.toHaveBeenCalled();
		fireEvent.blur(box());
		expect(box().value).toBe('178');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('selects the whole number on focus, so typing 165 replaces it and sends 165', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={178} onChange={onChange} />);
		expect(box().maxLength).toBe(String(MAX).length);
		fireEvent.focus(box());
		expect(box().selectionStart).toBe(0);
		expect(box().selectionEnd).toBe(3);
		press('1');
		press('6');
		press('5');
		expect(box().value).toBe('165');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(165);
	});

	it('refuses a fourth digit, so typing at the start of a full box changes nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={178} onChange={onChange} />);
		fireEvent.focus(box());
		box().setSelectionRange(0, 0);
		press('1');
		press('7');
		expect(box().value).toBe('178');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('typing 25 and leaving brings the last good number back and sends nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={150} onChange={onChange} />);
		type('25');
		expect(box().value).toBe('25');
		fireEvent.blur(box());
		expect(box().value).toBe('150');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('the number it already shows sends nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={178} onChange={onChange} />);
		type('178');
		expect(onChange).not.toHaveBeenCalled();
		fireEvent.keyDown(box(), { key: 'ArrowUp' });
		fireEvent.keyDown(box(), { key: 'ArrowDown' });
		fireEvent.keyDown(box(), { key: 'ArrowDown' });
		expect(onChange.mock.calls).toEqual([[179], [178], [177]]);
	});

	it('at the low end the minus looks off, keeps the focus and does nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={MIN} onChange={onChange} />);
		const button = less();
		button.focus();
		expect(button.classList.contains('is-off')).toBe(true);
		expect(button.getAttribute('aria-disabled')).toBe('true');
		expect((button as HTMLButtonElement).disabled).toBe(false);
		fireEvent.click(button);
		expect(document.activeElement).toBe(button);
		expect(onChange).not.toHaveBeenCalled();
		const down = createEvent.keyDown(box(), { key: 'ArrowDown' });
		fireEvent(box(), down);
		expect(down.defaultPrevented).toBe(true);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('at the high end the plus looks off, keeps the focus and does nothing', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={MAX} onChange={onChange} />);
		const button = more();
		button.focus();
		expect(button.classList.contains('is-off')).toBe(true);
		expect(button.getAttribute('aria-disabled')).toBe('true');
		expect((button as HTMLButtonElement).disabled).toBe(false);
		fireEvent.click(button);
		expect(document.activeElement).toBe(button);
		expect(onChange).not.toHaveBeenCalled();
		const up = createEvent.keyDown(box(), { key: 'ArrowUp' });
		fireEvent(box(), up);
		expect(up.defaultPrevented).toBe(true);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('the minus and plus step by one from the value', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={150} onChange={onChange} />);
		fireEvent.click(more());
		expect(onChange).toHaveBeenLastCalledWith(151);
		fireEvent.click(less());
		expect(onChange).toHaveBeenLastCalledWith(150);
	});

	it('Up and Down step from the value, drop a draft first, and leave Left and Right to the caret', () => {
		const onChange = vi.fn();
		renderWith(<Harness start={150} onChange={onChange} />);
		type('25');
		const up = createEvent.keyDown(box(), { key: 'ArrowUp' });
		fireEvent(box(), up);
		expect(up.defaultPrevented).toBe(true);
		expect(box().value).toBe('151');
		expect(onChange).toHaveBeenLastCalledWith(151);
		const down = createEvent.keyDown(box(), { key: 'ArrowDown' });
		fireEvent(box(), down);
		expect(down.defaultPrevented).toBe(true);
		expect(onChange).toHaveBeenLastCalledWith(150);
		const left = createEvent.keyDown(box(), { key: 'ArrowLeft' });
		fireEvent(box(), left);
		expect(left.defaultPrevented).toBe(false);
		const right = createEvent.keyDown(box(), { key: 'ArrowRight' });
		fireEvent(box(), right);
		expect(right.defaultPrevented).toBe(false);
	});

	it('shows the value when it is set back from outside', () => {
		const onChange = vi.fn();
		const props = { label: LABEL, min: MIN, max: MAX, unit: UNIT, saved: false, onChange };
		const { rerender } = renderWith(<NumberField {...props} value={150} />);
		type('200');
		expect(onChange).toHaveBeenCalledWith(200);
		rerender(withProvider(<NumberField {...props} value={150} />));
		expect(box().value).toBe('150');
	});

	it('keeps its status line in the page and shows Saved with a check once saved', () => {
		const props = { label: LABEL, value: 150, min: MIN, max: MAX, unit: UNIT, onChange: () => undefined, saved: false };
		const { rerender } = renderWith(<NumberField {...props} />);
		const status = screen.getByRole('status');
		expect(status.textContent).toBe('');
		rerender(withProvider(<NumberField {...props} saved />));
		expect(screen.getByRole('status')).toBe(status);
		expect(status.textContent).toBe(WORDS.saved);
		expect(status.querySelector('.icon')).toBeTruthy();
	});

	it('hides Saved while a draft is in the box and brings it back when the draft leaves', () => {
		const props = { label: LABEL, value: 150, min: MIN, max: MAX, unit: UNIT, saved: true, onChange: () => undefined };
		renderWith(<NumberField {...props} />);
		const status = screen.getByRole('status');
		expect(status.textContent).toBe(WORDS.saved);
		type('25');
		expect(status.textContent).toBe('');
		fireEvent.blur(box());
		expect(status.textContent).toBe(WORDS.saved);
	});
});
