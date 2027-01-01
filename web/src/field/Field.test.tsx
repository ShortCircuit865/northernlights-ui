/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { Field } from './Field.tsx';

afterEach(cleanup);

const ERROR = 'Wrong password';

function PasswordField({ error }: { error?: string }) {
	return (
		<Field label="Password" error={error}>
			{(control) => <input {...control} />}
		</Field>
	);
}

describe('Field announces a repeated error', () => {
	it('empties the live element as soon as the error clears, keeps the old text silent until the line shuts, and reads the same error again', () => {
		const { container, rerender } = renderWith(<PasswordField error={ERROR} />);
		const live = () => container.querySelector<HTMLElement>('[aria-live="polite"]')!;
		const silent = () => container.querySelector<HTMLElement>('.field-error[aria-hidden="true"]');
		expect(live().textContent).toBe(ERROR);
		expect(silent()).toBeNull();
		const line = container.querySelector<HTMLElement>('.field-line')!;
		// jsdom runs no CSS transitions; stand in for the pending shut transition that keeps the faded copy.
		Object.defineProperty(line, 'getAnimations', { configurable: true, value: () => [{}] });

		rerender(withProvider(<PasswordField />));
		expect(live().textContent).toBe('');
		expect(silent()?.textContent).toBe(ERROR);

		rerender(withProvider(<PasswordField error={ERROR} />));
		expect(live().textContent).toBe(ERROR);
		expect(silent()).toBeNull();

		rerender(withProvider(<PasswordField />));
		expect(silent()?.textContent).toBe(ERROR);
		fireEvent.transitionEnd(line);
		expect(silent()).toBeNull();
	});
});

describe('Field label and icon', () => {
	it('hands the label id to its child and draws the icon small before its words', () => {
		function FromField() {
			return (
				<Field label="From" icon={{ own: 'info' }}>
					{(control, labelId) => <input {...control} aria-describedby={labelId} />}
				</Field>
			);
		}
		renderWith(<FromField />);
		const input = screen.getByLabelText('From') as HTMLInputElement;
		const label = document.querySelector<HTMLLabelElement>('label')!;
		expect(label.id).toBe(`${label.htmlFor}-label`);
		expect(label.htmlFor).toBe(input.id);
		expect(input.getAttribute('aria-describedby')).toBe(label.id);
		expect(label.querySelector('svg')).toBeTruthy();
	});
});
