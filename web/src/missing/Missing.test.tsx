/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith } from '../test/provider.tsx';
import { Missing } from './Missing.tsx';

afterEach(cleanup);

describe('Missing', () => {
	it('shows the title and children, with a button that leads to the provider’s home', () => {
		const navigate = vi.fn();
		const home = { label: 'Back to trips', to: '/trips' };
		renderWith(<Missing title="This activity is gone">It may have been removed.</Missing>, { home, navigate });
		expect(screen.getByRole('heading', { name: 'This activity is gone' })).toBeTruthy();
		expect(screen.getByText('It may have been removed.')).toBeTruthy();
		const link = screen.getByRole('link', { name: 'Back to trips' });
		expect(link).toHaveProperty('href', `${location.origin}/trips`);
		expect(link.querySelector('svg')).not.toBeNull();
		fireEvent.click(link);
		expect(navigate).toHaveBeenCalledWith('/trips');
	});
});
