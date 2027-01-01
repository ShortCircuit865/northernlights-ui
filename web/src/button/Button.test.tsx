/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { SharedProvider } from '../provider/SharedProvider.tsx';
import { HOME, WORDS, explain } from '../test/provider.tsx';
import { Button } from './Button.tsx';

declare module '../icon/index.ts' {
	interface AppIcons { add: true }
}
registerIcons({ add: '<svg width="48" height="48" viewBox="0 0 48 48"></svg>' });

afterEach(cleanup);

beforeEach(() => {
	history.replaceState(null, '', '/');
});

describe('Button', () => {
	it('sends no form by default', () => {
		const submit = vi.fn();
		render(
			<form onSubmit={(e) => { e.preventDefault(); submit(); }}>
				<Button onClick={() => undefined}>Plain</Button>
			</form>,
		);
		const button = screen.getByRole('button', { name: 'Plain' });
		expect(button).toHaveProperty('type', 'button');
		fireEvent.click(button);
		expect(submit).not.toHaveBeenCalled();
	});

	it('an explicit type={undefined} still sends no form', () => {
		const submit = vi.fn();
		render(
			<form onSubmit={(e) => { e.preventDefault(); submit(); }}>
				<Button type={undefined} onClick={() => undefined}>Plain</Button>
			</form>,
		);
		const button = screen.getByRole('button', { name: 'Plain' });
		expect(button).toHaveProperty('type', 'button');
		fireEvent.click(button);
		expect(submit).not.toHaveBeenCalled();
	});

	it('with to is an in-app link that asks the app to navigate', () => {
		const navigate = vi.fn();
		render(<SharedProvider navigate={navigate} explain={explain} words={WORDS} home={HOME}><Button to="/settings">Settings</Button></SharedProvider>);
		const link = screen.getByRole('link', { name: 'Settings' });
		expect(link).toHaveProperty('href', `${location.origin}/settings`);
		fireEvent.click(link);
		expect(navigate).toHaveBeenCalledExactlyOnceWith('/settings');
	});

	it.each([['a modifier key', { ctrlKey: true }], ['the middle button', { button: 1 }]])('a click with %s is left to the browser', (_, click) => {
		const navigate = vi.fn();
		render(<SharedProvider navigate={navigate} explain={explain} words={WORDS} home={HOME}><Button to="/settings">Settings</Button></SharedProvider>);
		fireEvent.click(screen.getByRole('link', { name: 'Settings' }), click);
		expect(navigate).not.toHaveBeenCalled();
	});

	it.each([
		['without a provider, to', <Button key="to" to="/settings">Open</Button>],
		['href', <Button key="href" href="https://example.org/files">Open</Button>],
	])('%s is a plain link the browser follows', (_, button) => {
		render(button);
		let prevented: boolean | undefined;
		const stop = (e: Event) => {
			prevented = e.defaultPrevented;
			e.preventDefault();
		};
		document.addEventListener('click', stop);
		try {
			fireEvent.click(screen.getByRole('link', { name: 'Open' }));
		} finally {
			document.removeEventListener('click', stop);
		}
		expect(prevented).toBe(false);
	});

	it('an icon button has its name and acts on press', () => {
		const click = vi.fn();
		render(<Button icon="add" aria-label="Zoom in" onClick={click} />);
		const button = screen.getByRole('button', { name: 'Zoom in' });
		fireEvent.click(button);
		expect(click).toHaveBeenCalledOnce();
	});

	it('takes one of the package’s own drawings as its icon', () => {
		const click = vi.fn();
		render(<Button icon={{ own: 'close' }} aria-label="Close" onClick={click} />);
		const button = screen.getByRole('button', { name: 'Close' });
		expect(button.querySelector('svg')).not.toBeNull();
		fireEvent.click(button);
		expect(click).toHaveBeenCalledOnce();
	});

	it('takes no filled look for a floating icon, which sits on the raised ground', () => {
		const refused = () => [
			// @ts-expect-error the ink of a filled button is unreadable on the raised ground
			<Button key="filled" float look="filled" icon="add" aria-label="Add" />,
			// @ts-expect-error the same for danger-filled
			<Button key="danger" float look="danger-filled" icon="add" aria-label="Add" />,
		];
		const taken = (float: boolean) => [
			<Button key="boolean" float={float} icon="add" aria-label="Add" />,
			<Button key="words" float look="filled">Add</Button>,
			<Button key="flat" look="filled" icon="add" aria-label="Add" />,
		];
		expect([refused().length, taken(true).length]).toEqual([2, 3]);
	});

	it('a provider without navigate is a type error', () => {
		// @ts-expect-error every in-app link would reload the page
		const refused = <SharedProvider explain={explain} words={WORDS} home={HOME}><span /></SharedProvider>;
		expect(refused).toBeTruthy();
	});

	it('a disabled button does not call onClick', () => {
		const click = vi.fn();
		render(<Button disabled onClick={click}>Save</Button>);
		const button = screen.getByRole('button', { name: 'Save' });
		expect(button).toHaveProperty('disabled', true);
		fireEvent.click(button);
		expect(click).not.toHaveBeenCalled();
	});
});
