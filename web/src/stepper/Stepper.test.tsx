/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Stepper, type Way } from './Stepper.tsx';

afterEach(cleanup);

const renderStepper = (back: Way, next: Way) => render(<Stepper back={back} next={next}><span>between</span></Stepper>);

describe('Stepper', () => {
	it('puts an arrow, the children and an arrow in order', () => {
		renderStepper({ label: 'Earlier', go: () => undefined }, { label: 'Later', go: () => undefined });
		expect(screen.getByRole('button', { name: 'Earlier' }).nextElementSibling?.textContent).toBe('between');
		expect(screen.getByText('between').nextElementSibling).toBe(screen.getByRole('button', { name: 'Later' }));
	});

	it('an arrow with nowhere to go looks off, keeps the focus, and a press does nothing', () => {
		const go = vi.fn();
		renderStepper({ label: 'Earlier', go }, { label: 'Later', go: null });
		const later = screen.getByRole<HTMLButtonElement>('button', { name: 'Later' });
		later.focus();
		expect(later.classList.contains('is-off')).toBe(true);
		expect(later.getAttribute('aria-disabled')).toBe('true');
		expect(later.disabled).toBe(false); // a disabled button would drop the focus
		fireEvent.click(later);
		expect(document.activeElement).toBe(later);
		expect(go).not.toHaveBeenCalled();
	});

	it('a held arrow looks as before, keeps the focus, and a press does nothing', () => {
		const go = vi.fn();
		renderStepper({ label: 'Earlier', go }, { label: 'Later', go, held: true });
		const later = screen.getByRole<HTMLButtonElement>('button', { name: 'Later' });
		later.focus();
		expect(later.classList.contains('is-off')).toBe(false);
		expect(later.getAttribute('aria-disabled')).toBe('true');
		expect(later.disabled).toBe(false);
		fireEvent.click(later);
		expect(document.activeElement).toBe(later);
		expect(go).not.toHaveBeenCalled();
	});

	it('a working arrow presses its way and carries no aria-disabled', () => {
		const go = vi.fn();
		renderStepper({ label: 'Earlier', go: null }, { label: 'Later', go });
		const later = screen.getByRole('button', { name: 'Later' });
		expect(later.getAttribute('aria-disabled')).toBeNull();
		expect(later.classList.contains('is-off')).toBe(false);
		fireEvent.click(later);
		expect(go).toHaveBeenCalledOnce();
	});

	it('signs puts a minus and a plus in place of the chevrons, in the same order', () => {
		const earlier = vi.fn();
		const later = vi.fn();
		const { container: chevrons } = render(<Stepper back={{ label: 'Earlier', go: earlier }} next={{ label: 'Later', go: later }}><span>between</span></Stepper>);
		const chevronIcons = [...chevrons.querySelectorAll('.step .icon')].map((e) => e.innerHTML);
		cleanup();
		const { container: signs } = render(<Stepper signs back={{ label: 'Earlier', go: earlier }} next={{ label: 'Later', go: later }}><span>between</span></Stepper>);
		const signIcons = [...signs.querySelectorAll('.step .icon')].map((e) => e.innerHTML);
		expect(signIcons).toHaveLength(2);
		expect(signIcons).not.toEqual(chevronIcons);
		expect(screen.getByRole('button', { name: 'Earlier' }).nextElementSibling?.textContent).toBe('between');
		fireEvent.click(screen.getByRole('button', { name: 'Later' }));
		expect(later).toHaveBeenCalledOnce();
	});
});
