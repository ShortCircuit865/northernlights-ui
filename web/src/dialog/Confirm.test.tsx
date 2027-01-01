/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FAILED_KEY } from '../provider/SharedProvider.tsx';
import type { Failure, Say } from '../provider/context.ts';
import { current, dismiss } from '../snacks/snacks.ts';
import { fakeDialog } from '../test/browser.ts';
import { withProvider, WORDS } from '../test/provider.tsx';
import { Confirm } from './Confirm.tsx';

const FALLBACK_TEXT = 'That did not work';
const explain = vi.fn((error: unknown, say: Say): Failure => ({
	text: say.failed === FAILED_KEY ? FALLBACK_TEXT : say.failed,
	detail: error instanceof Error ? error.message : String(error),
}));

beforeAll(fakeDialog);
afterEach(() => {
	cleanup();
	current().forEach((s) => dismiss(s.id));
});

const ACTION = 'Delete everything';
const FAIL: Failure = { text: 'That did not work', detail: 'server said no' };
const confirm = vi.fn(() => Promise.resolve(null));
const close = vi.fn();

function wrap(ui: ReactNode) {
	return withProvider(ui, { explain });
}

function box(props: { open: boolean; onConfirm?: () => Promise<Failure | null> }) {
	return (
		<Confirm open={props.open} danger typed title="Empty the trash?" action={ACTION} onConfirm={props.onConfirm ?? confirm} onClose={close}>
			<p>It cannot be undone.</p>
		</Confirm>
	);
}
const redButton = () => screen.getByRole('button', { name: ACTION }) as HTMLButtonElement;
const field = () => screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
const type = (value: string) => fireEvent.change(field(), { target: { value } });

function deferred() {
	let resolve: (v: Failure | null) => void = () => {};
	const promise = new Promise<Failure | null>((r) => { resolve = r; });
	return { promise, resolve };
}

function plain(open: boolean, onConfirm: () => Promise<Failure | null>) {
	return <Confirm open={open} title="Remove it?" action={ACTION} onConfirm={onConfirm} onClose={close}><p>Body</p></Confirm>;
}
const openDialog = () => document.querySelector('dialog') as HTMLDialogElement;

beforeEach(() => {
	confirm.mockClear();
	close.mockClear();
	explain.mockClear();
});

describe('Confirm', () => {
	it('enables the red button only when exactly DELETE is typed, and a press before then does nothing', async () => {
		render(wrap(box({ open: true })));
		expect(screen.getByText(WORDS.typeToConfirm('DELETE'))).toBeTruthy();
		for (const word of ['', 'delete', 'DELET', 'DELETE!', ' DELETE']) {
			type(word);
			expect(redButton().disabled).toBe(true);
			fireEvent.click(redButton());
		}
		expect(confirm).not.toHaveBeenCalled();
		type('DELETE');
		expect(redButton().disabled).toBe(false);
		fireEvent.click(redButton());
		expect(confirm).toHaveBeenCalledOnce();
		await act(async () => undefined);
	});

	it('clears the word when it closes, so a second opening starts empty and disabled', () => {
		const view = render(wrap(box({ open: true })));
		type('DELETE');
		expect(redButton().disabled).toBe(false);
		view.rerender(wrap(box({ open: false })));
		expect(field().value).toBe('');
		view.rerender(wrap(box({ open: true })));
		expect(field().value).toBe('');
		expect(redButton().disabled).toBe(true);
	});

	it('a refused send stays open with the reason once, keeps the word and turns the button on again', async () => {
		const send = vi.fn(() => Promise.resolve(FAIL));
		render(wrap(<Confirm open danger typed title="Empty the trash?" action={ACTION} onConfirm={send} onClose={close}><p>It cannot be undone.</p></Confirm>));
		type('DELETE');
		fireEvent.click(redButton());
		expect(await screen.findByText(FAIL.text)).toBeTruthy();
		expect(screen.getAllByRole('alert')).toHaveLength(1);
		expect(openDialog().open).toBe(true);
		expect(field().value).toBe('DELETE');
		expect(redButton().disabled).toBe(false);
		expect(close).not.toHaveBeenCalled();
	});

	it('the next press clears the old reason', async () => {
		const first = deferred();
		const second = deferred();
		const send = vi.fn().mockImplementationOnce(() => first.promise).mockImplementationOnce(() => second.promise);
		render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		await act(async () => first.resolve(FAIL));
		expect(await screen.findByText(FAIL.text)).toBeTruthy();
		fireEvent.click(redButton());
		expect(screen.queryByText(FAIL.text)).toBeNull();
		await act(async () => second.resolve(null));
	});

	it('a send that worked closes the dialog', async () => {
		const send = vi.fn(() => Promise.resolve(null));
		render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		await waitFor(() => expect(close).toHaveBeenCalledOnce());
	});

	it('a fast double press in one tick sends once and turns the button off meanwhile', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		render(wrap(plain(true, send)));
		const button = redButton();
		act(() => {
			fireEvent.click(button);
			fireEvent.click(button);
		});
		expect(send).toHaveBeenCalledOnce();
		expect(button.disabled).toBe(true);
		await act(async () => d.resolve(null));
	});

	it('closed while it runs, a refusal goes to a snack and nothing shows when opened again', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		const view = render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		view.rerender(wrap(plain(false, send)));
		expect(openDialog().open).toBe(false);
		await act(async () => d.resolve(FAIL));
		expect(current().at(-1)?.text).toBe(FAIL.text);
		expect(current().at(-1)?.icon).toEqual({ own: 'warning' });
		close.mockClear();
		view.rerender(wrap(plain(true, send)));
		expect(openDialog().open).toBe(true);
		expect(screen.queryByText(FAIL.text)).toBeNull();
		expect(close).not.toHaveBeenCalled();
	});

	it('opened again while it runs, the button stays off and the first success closes nothing', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		const view = render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		view.rerender(wrap(plain(false, send)));
		view.rerender(wrap(plain(true, send)));
		const button = redButton();
		expect(button.disabled).toBe(true);
		close.mockClear();
		await act(async () => d.resolve(null));
		await waitFor(() => expect(button.disabled).toBe(false));
		expect(close).not.toHaveBeenCalled();
		expect(openDialog().open).toBe(true);
	});

	it('opened again while it runs, its failure goes to a snack and not into the new dialog', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		const view = render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		view.rerender(wrap(plain(false, send)));
		view.rerender(wrap(plain(true, send)));
		await act(async () => d.resolve(FAIL));
		expect(current().at(-1)?.text).toBe(FAIL.text);
		expect(screen.queryByText(FAIL.text)).toBeNull();
	});

	it('unmounted while it runs, a refusal goes to a snack', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		const view = render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		view.unmount();
		await act(async () => d.resolve(FAIL));
		expect(current().at(-1)?.text).toBe(FAIL.text);
		expect(current().at(-1)?.icon).toEqual({ own: 'warning' });
	});

	it('stays open on a refusal with the reason just above the buttons', async () => {
		const send = vi.fn(() => Promise.resolve(FAIL));
		render(wrap(<Confirm open danger typed title="Empty the trash?" action={ACTION} onConfirm={send} onClose={close}><p>It cannot be undone.</p></Confirm>));
		type('DELETE');
		fireEvent.click(redButton());
		const reason = await screen.findByText(FAIL.text);
		const actions = redButton().parentElement!;
		expect(reason.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it('the action button is off while disabled', () => {
		const view = render(wrap(<Confirm open title="Rename?" action={ACTION} disabled onConfirm={confirm} onClose={close}>Body</Confirm>));
		expect(redButton().disabled).toBe(true);
		fireEvent.click(redButton());
		expect(confirm).not.toHaveBeenCalled();
		view.rerender(wrap(<Confirm open title="Rename?" action={ACTION} onConfirm={confirm} onClose={close}>Body</Confirm>));
		expect(redButton().disabled).toBe(false);
	});

	it('a send that throws goes through explain and shows its reason in the question', async () => {
		const thrown = new Error('network down');
		const send = vi.fn(() => Promise.reject(thrown));
		render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		expect(await screen.findByText(FALLBACK_TEXT)).toBeTruthy();
		expect(explain).toHaveBeenCalledWith(thrown, { failed: FAILED_KEY });
		expect(openDialog().open).toBe(true);
		expect(redButton().disabled).toBe(false);
	});

	it('closed while a send throws, the explained refusal goes to a snack', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<Failure | null>((_, rej) => { reject = rej; });
		const send = vi.fn(() => pending);
		const view = render(wrap(plain(true, send)));
		fireEvent.click(redButton());
		view.rerender(wrap(plain(false, send)));
		await act(async () => reject(new Error('network down')));
		expect(current().at(-1)?.text).toBe(FALLBACK_TEXT);
		expect(current().at(-1)?.icon).toEqual({ own: 'warning' });
	});

	it('a new provider explain while a press runs changes neither its resend nor its reason', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<Failure | null>((_, rej) => { reject = rej; });
		const send = vi.fn(() => pending);
		const first = () => ({ text: 'first words' });
		const second = () => ({ text: 'second words' });
		const view = render(
			withProvider(plain(true, send), { explain: first }),
		);
		fireEvent.click(redButton());
		view.rerender(
			withProvider(plain(true, send), { explain: second }),
		);
		await act(async () => reject(new Error('network down')));
		expect(send).toHaveBeenCalledOnce();
		expect(screen.getByText('first words')).toBeTruthy();
	});

	function Host({ send }: { send: () => Promise<Failure | null> }) {
		const [open, setOpen] = useState(true);
		return <Confirm open={open} title="Remove it?" action={ACTION} onConfirm={send} onClose={() => setOpen(false)}><p>Body</p></Confirm>;
	}

	it('Escape while sending closes the question, and a refusal after it goes to a snack', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		render(wrap(<Host send={send} />));
		fireEvent.click(redButton());
		act(() => { openDialog().close(); }); // the browser's close on Escape
		expect(openDialog().open).toBe(false);
		await act(async () => d.resolve(FAIL));
		expect(current().at(-1)?.text).toBe(FAIL.text);
		expect(screen.queryByText(FAIL.text)).toBeNull();
	});

	it('Escape while sending leaves the question closed after a send that worked', async () => {
		const d = deferred();
		const send = vi.fn(() => d.promise);
		render(wrap(<Host send={send} />));
		fireEvent.click(redButton());
		act(() => { openDialog().close(); }); // the browser's close on Escape
		await act(async () => d.resolve(null));
		expect(openDialog().open).toBe(false);
		expect(current()).toHaveLength(0);
	});

	it('returns focus to the button that opened it when it closes', () => {
		function Opener() {
			const [open, setOpen] = useState(false);
			return (
				<>
					<button type="button" onClick={() => setOpen(true)}>Open question</button>
					<Confirm open={open} title="Remove it?" action={ACTION} onConfirm={() => Promise.resolve(null)} onClose={() => setOpen(false)}><p>Body</p></Confirm>
				</>
			);
		}
		render(wrap(<Opener />));
		const opener = screen.getByRole('button', { name: 'Open question' });
		opener.focus();
		fireEvent.click(opener);
		expect(openDialog().open).toBe(true);
		const cancelButton = screen.getByRole('button', { name: WORDS.cancel });
		cancelButton.focus();
		fireEvent.click(cancelButton);
		expect(openDialog().open).toBe(false);
		expect(document.activeElement).toBe(opener);
	});

	it('does not type a Promise<void> as an answer', () => {
		// @ts-expect-error a Promise<void> is not an answer: a caller gives back a Failure or null
		const wrong = (async () => {}) satisfies Parameters<typeof Confirm>[0]['onConfirm'];
		expect(typeof wrong).toBe('function');
	});
});
