/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { renderWith } from '../test/provider.tsx';
import { Menu, type MenuItem } from './Menu.tsx';

declare module '../icon/index.ts' {
	interface AppIcons { edit: true; delete: true; settings: true; map: true }
}
const svg = (name: string) => `<svg viewBox="0 0 48 48"><path id="${name}" /></svg>`;
registerIcons({ edit: svg('edit'), delete: svg('delete'), settings: svg('settings'), map: svg('map') });

const hide = vi.fn();
const run = vi.fn();

beforeEach(() => {
	hide.mockClear();
	run.mockClear();
	HTMLElement.prototype.hidePopover = hide; // jsdom has no popovers
	history.replaceState(null, '', '/');
});
afterEach(cleanup);

const ITEMS: MenuItem[] = [
	{ key: 'first', icon: 'edit', label: 'First', run },
	{ key: 'second', icon: 'delete', label: 'Second', run },
	{ key: 'third', icon: 'settings', label: 'Third', run },
];
const box = () => document.querySelector('[popover]') as HTMLElement;
// jsdom's popover stylesheet keeps a closed popover display:none, which refuses focus; open it as the browser would.
const open = () => {
	box().setAttribute('style', 'display: flex');
	fireEvent(box(), Object.assign(new Event('toggle'), { newState: 'open' }));
};
const item = (name: string) => screen.getByRole('menuitem', { name, hidden: true });

describe('Menu', () => {
	it('opens with the first item focused; arrows, Home and End move round; Tab closes it', () => {
		renderWith(<Menu label="Actions" items={ITEMS} />);
		open();
		expect(document.activeElement).toBe(item('First'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
		expect(document.activeElement).toBe(item('Second'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
		expect(document.activeElement).toBe(item('Third'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
		expect(document.activeElement).toBe(item('First'));
		fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
		expect(document.activeElement).toBe(item('Third'));
		fireEvent.keyDown(document.activeElement!, { key: 'Home' });
		expect(document.activeElement).toBe(item('First'));
		fireEvent.keyDown(document.activeElement!, { key: 'End' });
		expect(document.activeElement).toBe(item('Third'));
		fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
		expect(hide).toHaveBeenCalledOnce();
	});

	it('an item runs and closes the menu', () => {
		renderWith(<Menu label="Actions" items={ITEMS} />);
		fireEvent.click(item('First'));
		expect(hide).toHaveBeenCalledOnce();
		expect(run).toHaveBeenCalledOnce();
	});

	it('an item with to navigates and closes, and with Ctrl leaves the page to the browser', () => {
		const items: MenuItem[] = [{ key: 'map', icon: 'map', label: 'Open map', to: '/map' }];
		const navigate = vi.fn();
		renderWith(<Menu label="Actions" items={items} />, { navigate });
		fireEvent.click(item('Open map'));
		expect(hide).toHaveBeenCalledTimes(1);
		expect(navigate).toHaveBeenCalledWith('/map');
		fireEvent.click(item('Open map'), { ctrlKey: true });
		expect(hide).toHaveBeenCalledTimes(2);
		expect(navigate).toHaveBeenCalledTimes(1);
	});

	it('takes a trigger of its own and a place, which the popover carries', () => {
		renderWith(
			<Menu label="Actions" place="above" items={ITEMS}
				trigger={(p) => <button type="button" {...p} aria-label="Open actions">open</button>} />,
		);
		const trigger = screen.getByRole('button', { name: 'Open actions' });
		expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(trigger.getAttribute('popovertarget')).toBe(box().id);
		expect(box().classList.contains('is-above')).toBe(true);
		open();
		expect(trigger.getAttribute('aria-expanded')).toBe('true');
	});
});
