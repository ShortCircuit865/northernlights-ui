/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeDialog } from '../test/browser.ts';
import { useDialog } from './useDialog.ts';

beforeEach(fakeDialog);
afterEach(cleanup);

function Probe({ open, onClose, backdrop }: { open: boolean; onClose: () => void; backdrop: boolean }) {
	const dialog = useDialog(open, onClose, { backdrop });
	return (
		<dialog {...dialog} aria-label="Probe">
			<button type="button">Inside</button>
		</dialog>
	);
}

const probe = () => document.querySelector('dialog') as HTMLDialogElement;
const inside = () => probe().querySelector('button')!;
const pressOnBackdrop = () => {
	fireEvent.pointerDown(probe());
	fireEvent.click(probe());
};

describe('useDialog', () => {
	it('opens with showModal and closes when open becomes false', () => {
		const view = render(<Probe open={false} onClose={() => undefined} backdrop />);
		expect(probe().open).toBe(false);
		view.rerender(<Probe open onClose={() => undefined} backdrop />);
		expect(probe().open).toBe(true);
		view.rerender(<Probe open={false} onClose={() => undefined} backdrop />);
		expect(probe().open).toBe(false);
	});

	it('reports a close the browser makes (Escape) through onClose', () => {
		const onClose = vi.fn();
		render(<Probe open onClose={onClose} backdrop />);
		probe().close();
		expect(onClose).toHaveBeenCalledOnce();
	});

	it('closes on a press that begins and ends on the backdrop', () => {
		const onClose = vi.fn();
		render(<Probe open onClose={onClose} backdrop />);
		pressOnBackdrop();
		expect(onClose).toHaveBeenCalledOnce();
	});

	it('stays open when a press begins inside and ends on the backdrop', () => {
		const onClose = vi.fn();
		render(<Probe open onClose={onClose} backdrop />);
		fireEvent.pointerDown(inside());
		fireEvent.click(probe());
		expect(onClose).not.toHaveBeenCalled();
	});

	it('ignores presses on the backdrop when backdrop is off', () => {
		const onClose = vi.fn();
		render(<Probe open onClose={onClose} backdrop={false} />);
		pressOnBackdrop();
		fireEvent.pointerDown(inside());
		fireEvent.click(probe());
		expect(onClose).not.toHaveBeenCalled();
	});

	it('returns focus to the element focused before it opened when it closes', () => {
		function Opener() {
			const [open, setOpen] = useState(false);
			return (
				<>
					<button type="button" onClick={() => setOpen(true)}>Open</button>
					<Probe open={open} onClose={() => setOpen(false)} backdrop />
				</>
			);
		}
		render(<Opener />);
		const opener = screen.getByRole('button', { name: 'Open' });
		opener.focus();
		fireEvent.click(opener);
		expect(probe().open).toBe(true);
		inside().focus();
		fireEvent.click(screen.getByRole('button', { name: 'Inside' }));
		probe().close();
		expect(probe().open).toBe(false);
		expect(document.activeElement).toBe(opener);
	});
});
