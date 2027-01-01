/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { Combobox, type ComboboxState } from './Combobox.tsx';

interface Item { code: string; name: string }
const ITEMS: Item[] = [
	{ code: 'AAA', name: 'Alpha Field' },
	{ code: 'BBB', name: 'Beta Field' },
	{ code: 'CCC', name: 'Gamma Field' },
];

function Box({ state = 'ready', options = ITEMS, onPick = () => undefined, onText = () => undefined }: {
	state?: ComboboxState;
	options?: readonly Item[];
	onPick?: (item: Item) => void;
	onText?: (text: string) => void;
}) {
	const [text, setText] = useState('');
	return (
		<form onSubmit={(e) => e.preventDefault()}>
			<Combobox label="From" name="from" placeholder="Code, city or name" text={text}
				onText={(v) => { setText(v); onText(v); }} options={options} state={state} listLabel="Suggestions"
				keyOf={(a) => a.code} row={(a) => <span>{a.name}</span>} onPick={onPick}
				emptyText="Nothing found" failedText="Search failed" />
			<button type="submit">Send</button>
		</form>
	);
}
const input = () => screen.getByRole('combobox', { name: 'From' }) as HTMLInputElement;
const list = () => screen.queryByRole('listbox', { name: 'Suggestions' });
const options = () => screen.getAllByRole('option');
const selected = () => options().findIndex((o) => o.getAttribute('aria-selected') === 'true');
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });

beforeAll(() => {
	Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe('Combobox', () => {
	it('opens on typing and marks the first option; options hold no buttons', () => {
		renderWith(<Box />);
		expect(list()).toBeNull();
		type('a');
		expect(list()).toBeTruthy();
		expect(options()).toHaveLength(3);
		expect(selected()).toBe(0);
		expect(within(list()!).queryAllByRole('button')).toHaveLength(0);
		expect(input().getAttribute('aria-expanded')).toBe('true');
		expect(input().getAttribute('aria-activedescendant')).toBe(options()[0]!.id);
	});

	it('opens on focus when there are options and shuts on blur', () => {
		renderWith(<Box />);
		fireEvent.focus(input());
		expect(list()).toBeTruthy();
		fireEvent.blur(input());
		expect(list()).toBeNull();
	});

	it('Up and Down go round, mark, and scroll the marked option into view', () => {
		const scroll = vi.mocked(Element.prototype.scrollIntoView);
		scroll.mockClear();
		renderWith(<Box />);
		type('a');
		expect(fireEvent.keyDown(input(), { key: 'ArrowDown' })).toBe(false);
		expect(selected()).toBe(1);
		expect(input().getAttribute('aria-activedescendant')).toBe(options()[1]!.id);
		expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest' });
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		expect(selected()).toBe(2);
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		expect(selected()).toBe(0);
		fireEvent.keyDown(input(), { key: 'ArrowUp' });
		expect(selected()).toBe(2);
	});

	it('typing marks the first again, and a shorter list never leaves the mark outside it', () => {
		const view = renderWith(<Box />);
		type('a');
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		expect(selected()).toBe(2);
		view.rerender(withProvider(<Box options={ITEMS.slice(0, 2)} />));
		expect(selected()).toBe(1);
		view.rerender(withProvider(<Box options={ITEMS.slice(0, 1)} />));
		expect(selected()).toBe(0);
		view.rerender(withProvider(<Box options={ITEMS} />));
		type('al');
		expect(selected()).toBe(0);
	});

	it('Up and Down while waiting leave the mark, and ready marks the first option', () => {
		const view = renderWith(<Box state="waiting" />);
		type('a');
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		expect(selected()).toBe(0);
		view.rerender(withProvider(<Box state="ready" options={ITEMS.slice(0, 2)} />));
		expect(selected()).toBe(0);
	});

	it('Enter takes the marked option only when ready and never sends the form', () => {
		const onPick = vi.fn();
		renderWith(<Box onPick={onPick} />);
		type('a');
		fireEvent.keyDown(input(), { key: 'ArrowDown' });
		expect(fireEvent.keyDown(input(), { key: 'Enter' })).toBe(false);
		expect(onPick).toHaveBeenCalledWith(ITEMS[1]);
		expect(list()).toBeNull();
	});

	it('Enter while waiting picks nothing and sends no form, whatever the list shows', () => {
		const onPick = vi.fn();
		const view = renderWith(<Box state="waiting" onPick={onPick} />);
		type('a');
		expect(list()).toBeTruthy();
		expect(fireEvent.keyDown(input(), { key: 'Enter' })).toBe(false);
		expect(onPick).not.toHaveBeenCalled();
		view.rerender(withProvider(<Box state="ready" onPick={onPick} />));
		type('a');
		expect(list()).toBeTruthy();
		fireEvent.keyDown(input(), { key: 'Enter' });
		expect(onPick).toHaveBeenCalledOnce();
	});

	it('a click picks, and mousedown only keeps the focus', () => {
		const onPick = vi.fn();
		renderWith(<Box onPick={onPick} />);
		type('a');
		const second = options()[1]!;
		expect(fireEvent.mouseDown(second)).toBe(false);
		fireEvent.click(second);
		expect(onPick).toHaveBeenCalledWith(ITEMS[1]);
		expect(list()).toBeNull();
	});

	it('a press on the panel’s own padding or scrollbar keeps the focus and the list', () => {
		renderWith(<Box />);
		type('a');
		const panel = document.querySelector('.combobox-panel')!;
		expect(fireEvent.mouseDown(panel)).toBe(false);
	});

	it('Escape shuts the list and keeps the text; with the list shut it is the browser’s', () => {
		renderWith(<Box />);
		type('a');
		expect(list()).toBeTruthy();
		expect(fireEvent.keyDown(input(), { key: 'Escape' })).toBe(false);
		expect(list()).toBeNull();
		expect(input().value).toBe('a');
		expect(fireEvent.keyDown(input(), { key: 'Escape' })).toBe(true);
	});

	it('keys during composing are left alone', () => {
		const onPick = vi.fn();
		renderWith(<Box onPick={onPick} />);
		type('a');
		expect(fireEvent.keyDown(input(), { key: 'ArrowDown', isComposing: true })).toBe(true);
		expect(selected()).toBe(0);
		expect(fireEvent.keyDown(input(), { key: 'Enter', isComposing: true })).toBe(true);
		expect(onPick).not.toHaveBeenCalled();
		expect(list()).toBeTruthy();
	});

	it('says none found when ready with no options, and failed when failed, while focused; the status line is always there', () => {
		const view = renderWith(<Box options={[]} />);
		const status = screen.getByRole('status');
		expect(status.textContent).toBe('');
		fireEvent.focus(input());
		expect(status.textContent).toBe('Nothing found');
		fireEvent.blur(input());
		expect(status.textContent).toBe('');
		view.rerender(withProvider(<Box state="failed" options={[]} />));
		fireEvent.focus(input());
		expect(status.textContent).toBe('Search failed');
		expect(list()).toBeNull();
	});

	it('leaving closes the list and clears the line', () => {
		renderWith(<Box />);
		fireEvent.focus(input());
		type('a');
		expect(list()).toBeTruthy();
		fireEvent.blur(input());
		expect(list()).toBeNull();
		expect(screen.getByRole('status').textContent).toBe('');
	});

	it('the status line stands outside the panel and the visible line is hidden from a screen reader', () => {
		const view = renderWith(<Box options={[]} />);
		fireEvent.focus(input());
		const status = screen.getByRole('status');
		expect(status.textContent).toBe('Nothing found');
		expect(status.closest('.combobox-panel')).toBeNull();
		const visible = view.container.querySelector('.combobox-line')!;
		expect(visible.getAttribute('aria-hidden')).toBe('true');
		expect(visible.closest('.combobox-panel')).toBeTruthy();
	});

	it('anchored, the panel is a manual popover shown and hidden by hand, never taking the focus', async () => {
		vi.resetModules();
		vi.stubGlobal('CSS', { supports: () => true });
		const show = vi.fn();
		const hide = vi.fn();
		HTMLElement.prototype.showPopover = show;
		HTMLElement.prototype.hidePopover = hide;
		const { Combobox: Anchored } = await import('./Combobox.tsx');
		const { withProvider } = await import('../test/provider.tsx');
		const { container } = render(withProvider(
			<Anchored label="From" name="from" placeholder="Code" text="" onText={() => undefined} options={[]} state="ready"
				listLabel="Suggestions" keyOf={(a: Item) => a.code} row={(a: Item) => a.name} onPick={() => undefined}
				emptyText="Nothing found" failedText="Search failed" />,
		));
		const box = screen.getByRole('combobox', { name: 'From' }) as HTMLInputElement;
		const panel = container.querySelector('.combobox-panel') as HTMLElement;
		expect(panel.getAttribute('popover')).toBe('manual');
		fireEvent.focus(box);
		expect(show).toHaveBeenCalledOnce();
		expect(screen.getByRole('status').textContent).toBe('Nothing found');
		expect(container.querySelector('.combobox-line')?.getAttribute('aria-hidden')).toBe('true');
		fireEvent.blur(box);
		expect(hide).toHaveBeenCalledOnce();
		delete (HTMLElement.prototype as unknown as Record<string, unknown>).showPopover;
		delete (HTMLElement.prototype as unknown as Record<string, unknown>).hidePopover;
	});
});
