/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { renderWith, WORDS } from '../test/provider.tsx';
import { current, dismiss, snack } from './snacks.ts';
import { Snacks } from './Snacks.tsx';

declare module '../icon/index.ts' { interface AppIcons { check: true } }
registerIcons({ check: '<svg width="48" height="48" viewBox="0 0 48 48"></svg>' });

function renderSnacks() {
	return renderWith(<Snacks />);
}

afterEach(() => {
	cleanup();
	current().forEach((s) => dismiss(s.id));
});

describe('Snacks', () => {
	it('shows a message with its app icon', () => {
		renderSnacks();
		act(() => { snack({ text: 'Saved', icon: 'check' }); });
		expect(screen.getByText('Saved')).toBeTruthy();
	});

	it('draws one of the package’s own icons in a message', () => {
		renderSnacks();
		act(() => { snack({ text: 'Could not save', icon: { own: 'warning' } }); });
		const snackEl = screen.getByText('Could not save').parentElement!;
		expect(snackEl.querySelector('svg')).not.toBeNull();
	});

	it('runs an action and dismisses its message', () => {
		const run = vi.fn();
		renderSnacks();
		act(() => { snack({ text: 'Message', action: { label: 'Undo', run } }); });
		fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
		expect(run).toHaveBeenCalledOnce();
		expect(current()).toHaveLength(0);
	});

	it('names the close button from the provider and dismisses', () => {
		renderSnacks();
		act(() => { snack({ text: 'Message' }); });
		fireEvent.click(screen.getByRole('button', { name: WORDS.close }));
		expect(current()).toHaveLength(0);
	});

	it('closes by itself after its time', () => {
		vi.useFakeTimers();
		try {
			renderSnacks();
			act(() => { snack({ text: 'Message' }); });
			expect(screen.getByText('Message')).toBeTruthy();
			act(() => { vi.advanceTimersByTime(8000); });
			expect(current()).toHaveLength(0);
			expect(screen.queryByText('Message')).toBeNull();
		} finally {
			vi.useRealTimers();
		}
	});
});
