/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, WORDS } from '../test/provider.tsx';
import { Copy } from './Copy.tsx';
import { useCopy } from './useCopy.ts';

const TEXT = 'nls_example-key';
const NAME = 'device key';

function stubClipboard(writeText: (text: string) => Promise<void>) {
	Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
}

function renderCopy() {
	return renderWith(<Copy text={TEXT} name={NAME} />);
}

afterEach(() => {
	cleanup();
	Reflect.deleteProperty(navigator, 'clipboard');
	window.getSelection()?.removeAllRanges();
});

describe('Copy', () => {
	it('copies the text and says it was copied', async () => {
		const writeText = vi.fn(async () => undefined);
		stubClipboard(writeText);
		renderCopy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.copyName(NAME) }));
		expect(writeText).toHaveBeenCalledExactlyOnceWith(TEXT);
		await waitFor(() => expect(screen.getByRole('status').textContent).toBe(WORDS.copied));
	});

	it('when the clipboard refuses, selects the text and says how to copy it', async () => {
		stubClipboard(() => Promise.reject(new Error('no clipboard')));
		renderCopy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.copyName(NAME) }));
		await waitFor(() => expect(screen.getByRole('status').textContent).toBe(WORDS.selected));
		expect(window.getSelection()?.toString()).toContain(TEXT);
	});

	it('answers failed when there is no element to select', async () => {
		stubClipboard(() => Promise.reject(new Error('no clipboard')));
		const { result } = renderHook(() => useCopy());
		let got = 'copied';
		await act(async () => { got = await result.current.copy(TEXT); });
		expect(got).toBe('failed');
		expect(result.current.did).toBe('failed');
	});
});
