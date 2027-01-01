/** @vitest-environment jsdom */
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerIcons } from '../icon/registry.ts';
import { renderWith, WORDS } from '../test/provider.tsx';
import { Callout, Details, LoadError, Problem } from './Callout.tsx';

declare module '../icon/index.ts' { interface AppIcons { mark: true } }
registerIcons({ mark: '<svg width="48" height="48" viewBox="0 0 48 48"><path id="app-mark" /></svg>' });

afterEach(cleanup);

describe('Details', () => {
	it('opens on its summary and takes its own word for it', () => {
		const { container } = renderWith(<Details summary="Show the raw message">server said no</Details>);
		const details = container.querySelector('details');
		expect(details?.open).toBe(false);
		fireEvent.click(container.querySelector('summary') as HTMLElement);
		expect(details?.open).toBe(true);
		expect(screen.getByText('Show the raw message')).toBeTruthy();
	});

	it('takes a node for its summary', () => {
		const { container } = renderWith(<Details summary={<b>Raw message</b>}>server said no</Details>);
		expect(container.querySelector('summary b')?.textContent).toBe('Raw message');
	});
});

describe('Problem', () => {
	it('shows nothing without a failure', () => {
		const { container } = renderWith(<Problem f={null} />);
		expect(container.textContent).toBe('');
	});

	it('shows the failure as an alert, and its detail behind Details, which opens', () => {
		const { container } = renderWith(<Problem f={{ text: 'Could not save.', detail: 'server: 500' }} />);
		expect(screen.getByRole('alert').textContent).toContain('Could not save.');
		const details = container.querySelector('details');
		expect(details?.open).toBe(false);
		fireEvent.click(container.querySelector('summary') as HTMLElement);
		expect(details?.open).toBe(true);
		expect(screen.getByText('server: 500')).toBeTruthy();
	});
});

describe('Callout', () => {
	it('draws its own icon by default and the app’s icon when given', () => {
		const { container } = renderWith(<Callout>Note</Callout>);
		expect(container.querySelector('#app-mark')).toBeNull();
		expect(container.querySelector('svg')).not.toBeNull();
		const app = renderWith(<Callout icon="mark">Note</Callout>);
		expect(app.container.querySelector('#app-mark')).not.toBeNull();
	});

	it('offers Retry on an error when it can ask again, with the provider’s word', () => {
		const retry = vi.fn();
		renderWith(<Callout tone="error" onRetry={retry}>That failed.</Callout>);
		expect(screen.getByRole('alert').textContent).toContain('That failed.');
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(retry).toHaveBeenCalledOnce();
	});

	it('a Retry with retrying says Trying…, sends nothing when pressed, and keeps the focus', () => {
		const retry = vi.fn();
		renderWith(<Callout tone="error" onRetry={retry} retrying>That failed.</Callout>);
		const button = screen.getByRole('button', { name: WORDS.retrying });
		expect(button.getAttribute('aria-disabled')).toBe('true');
		button.focus();
		expect(document.activeElement).toBe(button);
		fireEvent.click(button);
		expect(retry).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(button);
	});

	it('puts a caller’s action in the retry button’s place', () => {
		renderWith(<Callout tone="error" action={<button type="button">Open</button>}>That failed.</Callout>);
		expect(screen.getByRole('button', { name: 'Open' })).toBeTruthy();
		expect(screen.queryByRole('button', { name: WORDS.retry })).toBeNull();
	});

	it('a note is a status; an info callout is not announced', () => {
		renderWith(<Callout>Note</Callout>);
		expect(screen.getByRole('status').textContent).toContain('Note');
		cleanup();
		renderWith(<Callout tone="info">Heads up</Callout>);
		expect(screen.queryByRole('status')).toBeNull();
		expect(screen.queryByRole('alert')).toBeNull();
		expect(screen.getByText('Heads up')).toBeTruthy();
	});
});

describe('LoadError', () => {
	it('shows nothing when the read worked', () => {
		const { container } = renderWith(<LoadError q={{ isError: false, refetch: () => undefined }} what="Your year" />);
		expect(container.textContent).toBe('');
	});

	it('shows the sentence with Retry when the read failed, and asks again on press', () => {
		const refetch = vi.fn();
		renderWith(<LoadError q={{ isError: true, refetch }} what="Your year" />);
		expect(screen.getByRole('alert').textContent).toContain(WORDS.couldNotLoad('Your year'));
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledOnce();
	});
});
