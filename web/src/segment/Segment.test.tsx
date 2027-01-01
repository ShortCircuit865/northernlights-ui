/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Segment } from './Segment.tsx';

afterEach(cleanup);

const OPTIONS = [
	{ value: 'a', label: 'First' },
	{ value: 'b', label: 'Second' },
	{ value: 'c', label: 'Third' },
];
const radios = () => screen.getAllByRole<HTMLInputElement>('radio');

describe('Segment', () => {
	it('is a named radio group sharing one radio name', () => {
		render(<Segment label="Pick" options={OPTIONS} value="b" onChange={() => undefined} />);
		expect(screen.getByRole('radiogroup', { name: 'Pick' })).toBeTruthy();
		expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Second' }).checked).toBe(true);
		expect(new Set(radios().map((r) => r.name)).size).toBe(1);
	});

	it('gives two groups distinct radio names', () => {
		render(
			<>
				<Segment label="One" options={OPTIONS} value="a" onChange={() => undefined} />
				<Segment label="Two" options={OPTIONS} value="a" onChange={() => undefined} />
			</>,
		);
		expect(new Set(radios().map((r) => r.name)).size).toBe(2);
		expect(radios().filter((r) => r.checked)).toHaveLength(2);
	});

	it('chooses the clicked option and reports its value', () => {
		const onChange = vi.fn();
		render(<Segment label="Pick" options={OPTIONS} value="a" onChange={onChange} />);
		fireEvent.click(screen.getByRole('radio', { name: 'Second' }));
		expect(onChange).toHaveBeenCalledWith('b');
	});

	it('names an icon choice by its label', () => {
		render(<Segment label="View" options={[{ value: 'l', label: 'List', icon: { own: 'menu' } }]} value="l" onChange={() => undefined} />);
		expect(screen.getByRole('radio', { name: 'List' })).toBeTruthy();
	});

	it('leaves all unchecked without a value and disables every radio when disabled', () => {
		render(<Segment label="Pick" options={OPTIONS} value={undefined} onChange={() => undefined} disabled />);
		expect(radios().some((r) => r.checked)).toBe(false);
		expect(radios().every((r) => r.disabled)).toBe(true);
	});
});
