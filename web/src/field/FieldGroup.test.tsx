/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { FieldGroup } from './Field.tsx';
import { FieldRow } from './FieldRow.tsx';
import { Fieldset } from './Fieldset.tsx';

afterEach(cleanup);

const ERROR = 'Pick someone';

function WhoGroup({ hint, error }: { hint?: string; error?: string }) {
	return (
		<FieldGroup label="Who it shows" hint={hint} error={error}>
			{(ids) => <div role="group" aria-labelledby={ids.labelledBy} aria-describedby={ids.describedBy}><span>ann</span></div>}
		</FieldGroup>
	);
}

describe('FieldGroup', () => {
	it('names the group once and ties its hint or error to it, without marking a box bad', () => {
		const { container, rerender } = renderWith(<WhoGroup hint="Only these people" />);
		const group = screen.getByRole('group', { name: 'Who it shows' });
		expect(screen.getAllByRole('group')).toHaveLength(1);
		expect(group.getAttribute('aria-invalid')).toBeNull();
		expect(group.getAttribute('aria-describedby')).toBe(container.querySelector('.field-hint')!.id);
		expect(screen.getByText('Only these people')).toBeTruthy();

		rerender(withProvider(<WhoGroup hint="Only these people" error={ERROR} />));
		const errorId = group.getAttribute('aria-describedby')!;
		expect(errorId).toBe(container.querySelector('.field-error')!.id);
		expect(document.getElementById(errorId)?.textContent).toBe(ERROR);
	});

	it('the error leaves as in Field: the live line empties, a silent copy waits for the line to shut', () => {
		const { container, rerender } = renderWith(<WhoGroup error={ERROR} />);
		const live = () => container.querySelector<HTMLElement>('[aria-live="polite"]')!;
		const silent = () => container.querySelector<HTMLElement>('.field-error[aria-hidden="true"]');
		expect(live().textContent).toBe(ERROR);
		expect(silent()).toBeNull();
		const line = container.querySelector<HTMLElement>('.field-line')!;
		Object.defineProperty(line, 'getAnimations', { configurable: true, value: () => [{}] });

		rerender(withProvider(<WhoGroup />));
		expect(live().textContent).toBe('');
		expect(silent()?.textContent).toBe(ERROR);

		rerender(withProvider(<WhoGroup error={ERROR} />));
		expect(live().textContent).toBe(ERROR);
		expect(silent()).toBeNull();
		fireEvent.transitionEnd(line);
		expect(silent()).toBeNull();
	});
});

describe('FieldRow and Fieldset', () => {
	it('FieldRow holds its fields together', () => {
		renderWith(<FieldRow><p>first</p><p>second</p></FieldRow>);
		expect(screen.getByText('first').parentElement).toBe(screen.getByText('second').parentElement);
	});

	it('Fieldset names its set with its legend', () => {
		renderWith(<Fieldset legend="Stops"><p>one</p></Fieldset>);
		const set = screen.getByRole('group', { name: 'Stops' });
		expect(set.tagName).toBe('FIELDSET');
		expect(set.textContent).toContain('one');
	});
});
