/** @vitest-environment jsdom */
import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, WORDS } from '../test/provider.tsx';
import { Loading } from './Loader.tsx';

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe('Loading', () => {
	it('is a named box at once and the circle comes after 400 ms', () => {
		vi.useFakeTimers();
		renderWith(<Loading />);
		const status = screen.getByRole('status', { name: WORDS.loading });
		expect(status.classList.contains('loader-box')).toBe(true);
		expect(status.querySelector('.loader')).toBeNull();
		act(() => void vi.advanceTimersByTime(399));
		expect(status.querySelector('.loader')).toBeNull();
		act(() => void vi.advanceTimersByTime(1));
		expect(status.querySelector('.loader')).toBeTruthy();
	});
});
