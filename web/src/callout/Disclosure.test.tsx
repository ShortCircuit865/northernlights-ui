/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Disclosure } from './Disclosure.tsx';

afterEach(cleanup);

function Parent() {
	const [n, setN] = useState(0);
	return (
		<>
			<button type="button" onClick={() => setN(n + 1)}>Render again</button>
			<Disclosure summary="More" open>Body</Disclosure>
		</>
	);
}

describe('Disclosure', () => {
	it('puts the lead before the name, keeps the end beside the arrow when open, and stays a native details', () => {
		render(<Disclosure summary="Summary" lead={<span data-testid="lead">Lead</span>} end={<span data-testid="end">End</span>} open>Body</Disclosure>);
		const details = document.querySelector('details') as HTMLDetailsElement;
		expect(details.open).toBe(true);
		const summary = details.querySelector('summary')!;
		expect(summary.firstElementChild?.getAttribute('data-testid')).toBe('lead');
		expect(screen.getByTestId('lead').nextElementSibling?.textContent).toBe('Summary');
		expect(screen.getByTestId('end')).toBeTruthy();
		expect(screen.getByText('Body')).toBeTruthy();
	});

	it('can be closed by the person even when open is given, and a parent render does not open it again', () => {
		render(<Parent />);
		const details = document.querySelector('details') as HTMLDetailsElement;
		expect(details.open).toBe(true);
		fireEvent.click(screen.getByText('More'));
		expect(details.open).toBe(false);
		fireEvent.click(screen.getByRole('button', { name: 'Render again' }));
		expect(details.open).toBe(false);
	});
});
