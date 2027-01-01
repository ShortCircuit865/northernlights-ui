/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { Choice, Choices, Filter } from './Choice.tsx';

afterEach(cleanup);

const OPTIONS = [
	{ value: 'hike', label: 'Hike' },
	{ value: 'run', label: 'Run', count: 3, divided: true },
];

describe('Choice', () => {
	it('marks the chosen chip pressed and reports a pick', () => {
		const onChange = vi.fn();
		renderWith(<Choice label="Kind" options={OPTIONS} value="hike" onChange={onChange} />);
		expect(screen.getByRole('group', { name: 'Kind' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Hike' }).getAttribute('aria-pressed')).toBe('true');
		expect(screen.getByRole('separator')).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: /Run/ }));
		expect(onChange).toHaveBeenCalledWith('run');
	});
});

describe('Filter', () => {
	it('uses the provider All word and goes back to null on a second tap', () => {
		const onChange = vi.fn();
		const { rerender } = renderWith(<Filter label="Type" options={OPTIONS} value={null} onChange={onChange} />);
		expect(screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('true');
		fireEvent.click(screen.getByRole('button', { name: 'Hike' }));
		expect(onChange).toHaveBeenCalledWith('hike');

		rerender(withProvider(<Filter label="Type" options={OPTIONS} value="hike" onChange={onChange} />));
		expect(screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed')).toBe('false');
		fireEvent.click(screen.getByRole('button', { name: 'Hike' }));
		expect(onChange).toHaveBeenLastCalledWith(null);
	});
});

describe('Choices', () => {
	it('adds and removes options when picked', () => {
		const onChange = vi.fn();
		const { rerender } = renderWith(<Choices label="Kinds" options={OPTIONS} values={['hike']} onChange={onChange} />);
		fireEvent.click(screen.getByRole('button', { name: /Run/ }));
		expect(onChange).toHaveBeenCalledWith(['hike', 'run']);

		rerender(withProvider(<Choices label="Kinds" options={OPTIONS} values={['hike', 'run']} onChange={onChange} />));
		fireEvent.click(screen.getByRole('button', { name: 'Hike' }));
		expect(onChange).toHaveBeenLastCalledWith(['run']);
	});
});
