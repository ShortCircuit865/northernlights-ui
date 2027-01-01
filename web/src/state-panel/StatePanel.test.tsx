/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { renderWith, WORDS } from '../test/provider.tsx';
import { FailurePanel, Ring, SkeletonRows, SkeletonTiles, StatePanel } from './StatePanel.tsx';

declare module '../icon/index.ts' { interface AppIcons { mark: true } }
registerIcons({ mark: '<svg width="48" height="48" viewBox="0 0 48 48"><path id="app-mark" /></svg>' });

afterEach(cleanup);

describe('StatePanel', () => {
	it('shows a title, reason, meta and a primary and secondary action', () => {
		const primary = vi.fn();
		renderWith(
			<StatePanel
				tone="error"
				icon="mark"
				title="Could not load"
				meta="just now"
				primary={{ label: 'Try again', onClick: primary }}
				secondary={{ label: 'Back', to: '/activities' }}
			>
				Why it failed.
			</StatePanel>,
		);
		expect(screen.getByRole('alert').textContent).toContain('Could not load');
		expect(screen.getByRole('heading', { name: 'Could not load' })).toBeTruthy();
		expect(screen.getByText('Why it failed.')).toBeTruthy();
		expect(screen.getByText('just now')).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
		expect(primary).toHaveBeenCalledOnce();
		const link = screen.getByRole('link', { name: 'Back' });
		expect(link).toHaveProperty('href', `${location.origin}/activities`);
	});

	it('without actions draws none', () => {
		const { container } = renderWith(<StatePanel title="Nothing here yet">Start with an import.</StatePanel>);
		expect(screen.getByRole('heading', { name: 'Nothing here yet' })).toBeTruthy();
		expect(screen.queryByRole('button')).toBeNull();
		expect(screen.queryByRole('link')).toBeNull();
		expect(container.querySelector('#app-mark')).toBeNull();
		expect(container.querySelector('svg')).not.toBeNull();
	});

	it('an app icon wins over the part’s own', () => {
		const { container } = renderWith(<StatePanel icon="mark" title="Empty" />);
		expect(container.querySelector('#app-mark')).not.toBeNull();
	});

	it('an action with the part’s own icon draws it beside the label', () => {
		renderWith(<StatePanel title="Empty" primary={{ label: 'Try again', icon: { own: 'retry' }, onClick: () => undefined }} />);
		const button = screen.getByRole('button', { name: 'Try again' });
		expect(button.querySelector('svg')).not.toBeNull();
	});

	it('progress draws the Ring', () => {
		const { container } = renderWith(<StatePanel tone="progress" title="Reading your files" />);
		expect(container.querySelector('[data-live]')).not.toBeNull();
		expect(container.querySelector('svg')).toBeNull();
	});

	it('exports the Ring as its own component', () => {
		const { container } = renderWith(<Ring />);
		expect(container.querySelector('.ring.is-wait')).not.toBeNull();
		expect(container.querySelectorAll('.tk')).toHaveLength(48);
	});

	it('Ring around is the small ring without the busy class', () => {
		const { container } = renderWith(<Ring around />);
		expect(container.querySelector('.ring')).not.toBeNull();
		expect(container.querySelector('.is-wait')).toBeNull();
		expect(container.querySelectorAll('.tk')).toHaveLength(12);
	});
});

describe('FailurePanel', () => {
	const WHAT = 'Your imports';

	it('says the server refused it on 403, with its 403 and no Try again', () => {
		const refetch = vi.fn();
		renderWith(<FailurePanel failure={{ kind: 'refused', status: 403 }} what={WHAT} onRetry={refetch} />);
		expect(screen.getByText(WORDS.couldNotLoadTitle(WHAT))).toBeTruthy();
		expect(screen.getByText(WORDS.refused)).toBeTruthy();
		expect(screen.getByText('403')).toBeTruthy();
		expect(screen.queryByRole('button', { name: WORDS.tryAgain })).toBeNull();
		expect(refetch).not.toHaveBeenCalled();
	});

	it('says We keep trying when unreachable, and Try again asks again', () => {
		const refetch = vi.fn();
		renderWith(<FailurePanel failure={{ kind: 'unreachable', status: undefined }} what={WHAT} onRetry={refetch} />);
		expect(screen.getByText(WORDS.unreachable)).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.tryAgain }));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('says the server answered with an error for anything else', () => {
		renderWith(<FailurePanel failure={{ kind: 'failed', status: 500 }} what={WHAT} />);
		expect(screen.getByText(WORDS.serverError)).toBeTruthy();
		expect(screen.queryByRole('button', { name: WORDS.tryAgain })).toBeNull();
	});
});

describe('skeletons', () => {
	it('are busy and named from the provider', () => {
		renderWith(<><SkeletonRows rows={2} /><SkeletonTiles n={3} /></>);
		expect(screen.getAllByLabelText(WORDS.loading)).toHaveLength(2);
	});
});
