/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, WORDS } from '../test/provider.tsx';
import { SecretField } from './SecretField.tsx';

afterEach(cleanup);

function Form({ submit }: { submit: () => void }) {
	const [value, setValue] = useState('maple-river-42');
	return (
		<form onSubmit={(e) => { e.preventDefault(); submit(); }}>
			<SecretField label="Password" name="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} />
			<button type="submit">Sign in</button>
		</form>
	);
}

describe('SecretField', () => {
	it('Show turns the type, keeps the text, name and autoComplete, and Hide turns it back', () => {
		const { container } = renderWith(<Form submit={() => undefined} />);
		const box = screen.getByLabelText('Password') as HTMLInputElement;
		expect([box.type, box.value, box.name, box.getAttribute('autocomplete')]).toEqual(['password', 'maple-river-42', 'password', 'current-password']);
		expect([box.getAttribute('spellcheck'), box.getAttribute('autocapitalize')]).toEqual(['false', 'none']);
		expect(screen.getAllByLabelText('Password')).toHaveLength(1);
		const show = screen.getByRole('button', { name: WORDS.show });
		expect(show.getAttribute('type')).toBe('button');
		expect(show.getAttribute('aria-describedby')).toBe(container.querySelector('label')!.id);
		fireEvent.click(show);
		expect([box.type, box.value, box.name, box.getAttribute('autocomplete')]).toEqual(['text', 'maple-river-42', 'password', 'current-password']);
		fireEvent.click(screen.getByRole('button', { name: WORDS.hide }));
		expect([box.type, box.value]).toEqual(['password', 'maple-river-42']);
	});

	it('starts hidden again each time the box mounts', () => {
		const first = renderWith(<Form submit={() => undefined} />);
		fireEvent.click(screen.getByRole('button', { name: WORDS.show }));
		expect((screen.getByLabelText('Password') as HTMLInputElement).type).toBe('text');
		first.unmount();
		renderWith(<Form submit={() => undefined} />);
		expect((screen.getByLabelText('Password') as HTMLInputElement).type).toBe('password');
	});

	it('Enter in the box submits the form and Show does not', () => {
		const submit = vi.fn();
		renderWith(<Form submit={submit} />);
		const box = screen.getByLabelText('Password') as HTMLInputElement;
		// The box leaves Enter to the form, so the browser submits it.
		expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(true);
		fireEvent.click(screen.getByRole('button', { name: WORDS.show }));
		fireEvent.click(screen.getByRole('button', { name: WORDS.hide }));
		expect(submit).not.toHaveBeenCalled();
		fireEvent.submit(box.form!);
		expect(submit).toHaveBeenCalledTimes(1);
	});
});
