/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider } from '../test/provider.tsx';
import { Card } from './Card.tsx';

afterEach(cleanup);

describe('Card', () => {
	it('opens a link card through the provider navigate', () => {
		const navigate = vi.fn();
		renderWith(<Card title="Trip" to="/trips/1">Body</Card>, { navigate });
		const link = screen.getByRole('link', { name: /Trip/ });
		expect(link.getAttribute('href')).toBe('/trips/1');
		fireEvent.click(link);
		expect(navigate).toHaveBeenCalledWith('/trips/1');
	});

	it('leaves a modifier click on a link card to the browser', () => {
		const navigate = vi.fn();
		renderWith(<Card title="Trip" to="/trips/1">Body</Card>, { navigate });
		fireEvent.click(screen.getByRole('link', { name: /Trip/ }), { ctrlKey: true });
		expect(navigate).not.toHaveBeenCalled();
	});

	it('opens an onOpen card as a button', () => {
		const onOpen = vi.fn();
		renderWith(<Card title="Summary" onOpen={onOpen}>Body</Card>);
		fireEvent.click(screen.getByRole('button', { name: /Summary/ }));
		expect(onOpen).toHaveBeenCalledTimes(1);
	});

	it('with target="title", only the title is the link and clicking empty card space opens it', () => {
		const navigate = vi.fn();
		renderWith(
			<Card title="Hike" to="/activity/2" target="title" action={<button type="button">More</button>}>
				<p>Inside</p>
			</Card>,
			{ navigate },
		);
		const region = screen.getByRole('region', { name: 'Hike' });
		expect(screen.getByRole('link', { name: 'Hike' }).getAttribute('href')).toBe('/activity/2');
		fireEvent.click(screen.getByRole('button', { name: 'More' }));
		expect(navigate).not.toHaveBeenCalled();
		fireEvent.click(screen.getByText('Inside'));
		expect(navigate).toHaveBeenCalledWith('/activity/2');
		fireEvent.click(region);
		expect(navigate).toHaveBeenCalledTimes(2);
	});

	it('with target="title" and onOpen, calls onOpen for card body clicks', () => {
		const onOpen = vi.fn();
		renderWith(<Card title="Notes" onOpen={onOpen} target="title"><p>Text</p></Card>);
		fireEvent.click(screen.getByText('Text'));
		expect(onOpen).toHaveBeenCalledTimes(1);
	});

	it('with onSelect, renders a pressed button and reports selection', () => {
		const onSelect = vi.fn();
		const { rerender } = renderWith(<Card title="Option A" selected={false} onSelect={onSelect} />);
		const button = screen.getByRole('button', { name: /Option A/ });
		expect(button.getAttribute('aria-pressed')).toBe('false');
		fireEvent.click(button);
		expect(onSelect).toHaveBeenCalledTimes(1);
		rerender(withProvider(<Card title="Option A" selected onSelect={onSelect} />));
		expect(screen.getByRole('button', { name: /Option A/ }).getAttribute('aria-pressed')).toBe('true');
	});

	it('ignores clicks on nested interactive controls and roles in a title-target card', () => {
		const navigate = vi.fn();
		renderWith(
			<Card title="Hike" to="/activity/3" target="title">
				<select aria-label="Unit"><option>mi</option></select>
				<textarea aria-label="Note" />
				<label><span>Label text</span></label>
				<details><summary>More info</summary></details>
				<div role="switch" aria-checked="false">Toggle</div>
				<div role="radio" aria-checked="false">Option</div>
				<div role="checkbox" aria-checked="false">Check</div>
				<div role="link">Sub link</div>
			</Card>,
			{ navigate },
		);
		for (const el of [
			screen.getByLabelText('Unit'),
			screen.getByLabelText('Note'),
			screen.getByText('Label text'),
			screen.getByText('More info'),
			screen.getByRole('switch', { name: 'Toggle' }),
			screen.getByRole('radio', { name: 'Option' }),
			screen.getByRole('checkbox', { name: 'Check' }),
			screen.getByRole('link', { name: 'Sub link' }),
		]) {
			fireEvent.click(el);
		}
		expect(navigate).not.toHaveBeenCalled();
	});
});
