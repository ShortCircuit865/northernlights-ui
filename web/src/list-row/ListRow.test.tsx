/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWith } from '../test/provider.tsx';
import { ListRow } from './ListRow.tsx';

beforeEach(() => history.replaceState(null, '', '/'));
afterEach(cleanup);

describe('ListRow', () => {
	it('a static row puts the caption under the name, with end and below, and never opens', () => {
		const { container } = renderWith(
			<ul className="plain listrows">
				<ListRow name="Ann" caption="Admin · You" end={<button type="button">Manage</button>} below={<p>Form</p>} />
			</ul>,
		);
		const li = container.querySelector('li')!;
		expect(li.classList.contains('is-flat')).toBe(false);
		expect(li.querySelector('.listrow-open')?.classList.contains('is-static')).toBe(true);
		expect(li.querySelector('span.t-label')?.textContent).toBe('Ann');
		expect(li.querySelector('span.t-detail')?.textContent).toBe('Admin · You');
		expect(li.querySelector('.listrow-open')?.tagName).toBe('DIV');
		expect(li.querySelectorAll('button')).toHaveLength(1); // only the caller's own control
		expect(li.querySelector('.listrow-below')?.textContent).toBe('Form');
		expect(screen.getByRole('button', { name: 'Manage' })).toBeTruthy();
	});

	it('an undone row is struck through', () => {
		const { container } = renderWith(<ul className="plain listrows"><ListRow name="Trimmed the start" caption="May 1" undone /></ul>);
		expect(container.querySelector('li')?.classList.contains('is-undone')).toBe(true);
	});

	it('a flat stacked row names the row in body type and its action is a Button', () => {
		const run = vi.fn();
		renderWith(<ListRow flat="stacked" name="Chrome on Linux" caption="This device" action={{ label: 'Sign out', run }} />);
		const li = screen.getByRole('listitem');
		expect(li.classList.contains('is-stacked')).toBe(true);
		expect(li.querySelector('.t-body')?.textContent).toBe('Chrome on Linux');
		const button = screen.getByRole('button', { name: 'Sign out' }) as HTMLButtonElement;
		expect(button.type).toBe('button');
		expect(button.classList.contains('btn')).toBe(true);
		expect(button.classList.contains('btn-sm')).toBe(true);
		expect(button.classList.contains('btn-tonal')).toBe(false);
		fireEvent.click(button);
		expect(run).toHaveBeenCalledOnce();
	});

	it('an open row still opens and its action is tonal, as before', () => {
		const open = vi.fn();
		const run = vi.fn();
		renderWith(<ListRow name="Utah" caption="Every path" onOpen={open} action={{ label: 'Get', run }} />);
		expect(screen.getByRole('button', { name: /Utah/ })).toBeTruthy();
		const button = screen.getByRole('button', { name: 'Get' });
		expect(button.classList.contains('btn-tonal')).toBe(true);
		fireEvent.click(button);
		expect(run).toHaveBeenCalledOnce();
		expect(open).not.toHaveBeenCalled();
	});

	it('a large link row is one link holding its lead, words, plain tag, end and chevron', () => {
		renderWith(
			<ul className="year-best">
				<ListRow to="/activity/7" look="large" name="Longest hike" caption="May 1 · Springfield, IL"
					lead={<span data-testid="lead">1 h</span>} tag="Longest hike ever" end={<span data-testid="end">icon</span>} />
			</ul>,
		);
		const li = screen.getByRole('listitem');
		expect(li.classList.contains('is-link')).toBe(true);
		expect(li.classList.contains('is-large')).toBe(true);
		const links = screen.getAllByRole('link');
		expect(links).toHaveLength(1);
		const link = links[0]!;
		expect(link.getAttribute('href')).toBe('/activity/7');
		expect(within(link).getByTestId('lead').textContent).toBe('1 h');
		expect(within(link).getByText('Longest hike')).toBeTruthy();
		expect(within(link).getByText('May 1 · Springfield, IL')).toBeTruthy();
		expect(within(link).getByText('Longest hike ever').classList.contains('tag')).toBe(true);
		expect(within(link).getByText('Longest hike ever').classList.contains('is-warning')).toBe(false);
		expect(within(link).getByTestId('end').textContent).toBe('icon');
		expect(link.querySelector('.listrow-arrow')).toBeTruthy();
		expect(li.querySelectorAll('button')).toHaveLength(0);
		expect(link.textContent).toContain('1 h');
		expect(link.textContent).toContain('Longest hike');
		expect(link.textContent).toContain('May 1 · Springfield, IL');
		expect(link.textContent).toContain('Longest hike ever');
	});

	it('a compact link row holds the lead, name, caption and end as one link with no chevron', () => {
		renderWith(
			<ul className="trip-acts">
				<ListRow to="/activity/5" look="compact" name="Morning hike" caption="May 1 · 9:00 AM"
					lead={<span data-testid="lead">icon</span>} end={<span>3.1 mi</span>} />
			</ul>,
		);
		const li = screen.getByRole('listitem');
		expect(li.classList.contains('is-compact')).toBe(true);
		const links = screen.getAllByRole('link');
		expect(links).toHaveLength(1);
		const link = links[0]!;
		expect(link.getAttribute('href')).toBe('/activity/5');
		expect(within(link).getByTestId('lead')).toBeTruthy();
		expect(within(link).getByText('Morning hike')).toBeTruthy();
		expect(within(link).getByText('May 1 · 9:00 AM')).toBeTruthy();
		expect(within(link).getByText('3.1 mi')).toBeTruthy();
		expect(link.querySelector('.listrow-arrow')).toBeNull();
		expect(li.querySelectorAll('button')).toHaveLength(0);
	});

	it('a plain click on a link row navigates in the app', () => {
		const navigate = vi.fn();
		renderWith(<ListRow to="/activity/7" look="compact" name="Morning hike" caption="May 1" />, { navigate });
		fireEvent.click(screen.getByRole('link'));
		expect(navigate).toHaveBeenCalledWith('/activity/7');
	});
});
