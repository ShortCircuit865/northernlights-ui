/** @vitest-environment jsdom */
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Actions } from './Actions.tsx';

afterEach(cleanup);

describe('Actions', () => {
	it('aligns end by default and centres on request', () => {
		const { container, rerender } = render(<Actions><span /></Actions>);
		expect(container.firstElementChild?.className).toBe('actions');
		rerender(<Actions align="center"><span /></Actions>);
		expect(container.firstElementChild?.className).toBe('actions is-center');
	});

	it.each([
		['stacked', 'actions is-stacked'],
		['halves', 'actions is-halves'],
	] as const)('has the %s phone shape', (phone, expected) => {
		const { container } = render(<Actions phone={phone}><span /></Actions>);
		expect(container.firstElementChild?.className).toBe(expected);
	});
});
