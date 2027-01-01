/** @vitest-environment jsdom */
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MADE_UP_BOX, PlayingLines, RouteLines, madeUpLines } from './index.ts';

afterEach(cleanup);

const COLORS = ['var(--hue-green)', 'var(--hue-blue)', 'var(--hue-orange)'] as const;

describe('RouteLines and PlayingLines', () => {
	it('draws the given lines with the required viewBox hidden from screen readers', () => {
		const lines = madeUpLines(COLORS);
		const { container } = render(<RouteLines lines={lines} viewBox={MADE_UP_BOX} />);
		const svg = container.querySelector('svg');
		expect(svg?.getAttribute('viewBox')).toBe(MADE_UP_BOX);
		expect(svg?.getAttribute('aria-hidden')).toBe('true');
		const paths = container.querySelectorAll('path');
		expect(paths).toHaveLength(3);
		expect(paths[0]?.style.getPropertyValue('--k')).toBe(COLORS[0]);
	});

	it('draws three made-up playing lines tinted with the supplied colors', () => {
		const { container } = render(<PlayingLines colors={COLORS} bright />);
		const host = container.querySelector('.play-lines');
		expect(host?.getAttribute('aria-hidden')).toBe('true');
		const paths = container.querySelectorAll('path');
		expect(paths).toHaveLength(3);
		expect([...paths].map((p) => p.style.getPropertyValue('--k'))).toEqual([...COLORS]);
	});
});
