/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { Setting } from '../setting/Setting.tsx';
import { Switch } from './Switch.tsx';

afterEach(cleanup);

describe('Switch', () => {
	it('exposes switch role, aria-checked, hint description and provider On/Off words', () => {
		const onChange = vi.fn();
		const { rerender } = renderWith(<Switch label="Metric units" hint="Kilometers and meters." checked={false} onChange={onChange} />);
		const toggle = screen.getByRole('switch', { name: 'Metric units', description: 'Kilometers and meters.' });
		expect(toggle.getAttribute('aria-checked')).toBe('false');
		expect(toggle.textContent).toContain('Off');

		rerender(withProvider(<Switch label="Metric units" checked onChange={onChange} />));
		expect(screen.getByRole('switch', { name: 'Metric units' }).getAttribute('aria-checked')).toBe('true');
		expect(screen.getByRole('switch', { name: 'Metric units' }).textContent).toContain('On');
	});

	it('reports the wished state without changing its own checked prop', () => {
		const onChange = vi.fn();
		renderWith(<Switch label="Auto sync" checked={false} onChange={onChange} />);
		const toggle = screen.getByRole('switch', { name: 'Auto sync' });
		fireEvent.click(toggle);
		expect(onChange).toHaveBeenCalledWith(true);
		expect(toggle.getAttribute('aria-checked')).toBe('false');
	});

	it('reports nothing when disabled', () => {
		const onChange = vi.fn();
		renderWith(<Switch label="Locked" checked={false} disabled onChange={onChange} />);
		fireEvent.click(screen.getByRole('switch', { name: 'Locked' }));
		expect(onChange).not.toHaveBeenCalled();
	});

	it('omits On/Off words when bare', () => {
		renderWith(<Switch label="Show labels" checked bare onChange={() => undefined} />);
		expect(screen.getByRole('switch', { name: 'Show labels' }).textContent).toBe('Show labels');
	});
});

describe('Setting', () => {
	it('renders its label, control and hint', () => {
		renderWith(<Setting label="Units" hint="Applies everywhere."><Switch label="Metric" checked onChange={() => undefined} /></Setting>);
		expect(screen.getByText('Units')).toBeTruthy();
		expect(screen.getByText('Applies everywhere.')).toBeTruthy();
		expect(screen.getByRole('switch', { name: 'Metric' })).toBeTruthy();
	});
});
