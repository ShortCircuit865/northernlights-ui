/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { fakeDialog } from '../test/browser.ts';
import { renderWith, withProvider, WORDS } from '../test/provider.tsx';
import { Sheet } from './Sheet.tsx';

declare module '../icon/index.ts' { interface AppIcons { mark: true } }
registerIcons({ mark: '<svg width="48" height="48" viewBox="0 0 48 48"></svg>' });

beforeAll(fakeDialog);
afterEach(cleanup);

const sheet = () => document.querySelector('dialog') as HTMLDialogElement;

function view(props: Partial<Parameters<typeof Sheet>[0]> = {}) {
	return (
		<Sheet open title="Files" onClose={() => undefined} {...props}>
			<p>Content</p>
		</Sheet>
	);
}

describe('Sheet', () => {
	it('is a side sheet by default with its title, icon, content and close button', () => {
		const onClose = vi.fn();
		renderWith(view({ onClose, icon: 'mark' }));
		expect(sheet().open).toBe(true);
		expect(sheet().className).toBe('dialog sheet is-side');
		expect(screen.getByRole('heading', { name: 'Files' })).toBeTruthy();
		expect(screen.getByText('Content')).toBeTruthy();
		expect(sheet().querySelectorAll('svg')).toHaveLength(2);
		fireEvent.click(screen.getByRole('button', { name: WORDS.close }));
		expect(onClose).toHaveBeenCalledOnce();
	});

	it.each([
		[{ place: 'center' }, 'is-center'],
		[{ place: 'corner', fit: true }, 'is-corner'],
		[{ place: 'center', fit: true }, 'is-fit'],
		[{ place: 'center', roomy: true, className: 'extra' }, 'is-roomy'],
	] as const)('adds the placement and size classes %o', (props, expected) => {
		renderWith(view(props));
		expect(sheet().className).toContain(expected);
	});

	it('keeps its content hidden while closed and opens by showModal', () => {
		const closed = renderWith(
			<Sheet open={false} title="Files" onClose={() => undefined}><p>Content</p></Sheet>,
		);
		expect(sheet().open).toBe(false);
		expect(screen.queryByText('Content')).toBeNull();
		closed.rerender(withProvider(<Sheet open title="Files" onClose={() => undefined}><p>Content</p></Sheet>));
		expect(sheet().open).toBe(true);
		expect(screen.getByText('Content')).toBeTruthy();
	});

	it('reports a browser close (Escape) through onClose', () => {
		const onClose = vi.fn();
		renderWith(view({ onClose }));
		sheet().close();
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('closes on a backdrop press', () => {
		const onClose = vi.fn();
		renderWith(view({ onClose }));
		fireEvent.pointerDown(sheet());
		fireEvent.click(sheet());
		expect(onClose).toHaveBeenCalledTimes(1);
	});
});
