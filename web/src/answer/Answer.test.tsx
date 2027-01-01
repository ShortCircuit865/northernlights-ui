/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWith, withProvider, WORDS } from '../test/provider.tsx';
import { Answer, ReadFailed, isGone, Stale, type Read } from './index.ts';

const WHAT = 'The list of people';
const RETRY_MS = 5000;

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	Object.defineProperty(document, 'hidden', { configurable: true, value: false });
	vi.unstubAllGlobals();
});

function read<T>(over: Partial<Read<T>> = {}) {
	const refetch = vi.fn();
	return { q: { data: undefined, error: null, fetchStatus: 'idle' as const, refetch, ...over } as Read<T>, refetch };
}

describe('Answer', () => {
	it('shows the loading box while there is no data and no failure', () => {
		const { q } = read<string>();
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('status', { name: WORDS.loading })).toBeTruthy();
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('says the server refused it on 403, with no Retry', () => {
		const { q } = read<string>({ error: { status: 403 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('alert').textContent).toBe(WORDS.readRefused(WHAT));
		expect(screen.queryByRole('button', { name: WORDS.retry })).toBeNull();
	});

	it('says it cannot be reached when the error has no status, with Retry', () => {
		const { q, refetch } = read<string>({ error: new TypeError('failed to fetch') });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(within(screen.getByRole('alert')).getByText(WORDS.readUnreachable(WHAT))).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('counts paused without data as unreachable', () => {
		const { q, refetch } = read<string>({ fetchStatus: 'paused' });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(within(screen.getByRole('alert')).getByText(WORDS.readUnreachable(WHAT))).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('says it could not load any other error, with Retry', () => {
		const { q, refetch } = read<string>({ error: { status: 500 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(within(screen.getByRole('alert')).getByText(WORDS.couldNotLoad(WHAT))).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('shows data whatever a later read says', () => {
		const { q } = read<string>({ data: 'Springfield', error: { status: 500 } });
		const { rerender } = renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByText('Springfield')).toBeTruthy();
		expect(screen.queryByRole('alert')).toBeNull();
		rerender(withProvider(<Answer q={{ ...q, data: 'Decatur' }} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByText('Decatur')).toBeTruthy();
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('holds the failure during a new try, so the line stays the same element', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: undefined, error: null, fetchStatus: 'fetching', refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		const first = screen.getByRole('alert');
		expect(within(first).getByText(WORDS.couldNotLoad(WHAT))).toBeTruthy();
		rerender(withProvider(<Answer q={trying} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
		expect(within(screen.getByRole('alert')).getByText(WORDS.couldNotLoad(WHAT))).toBeTruthy();
		rerender(withProvider(<Answer q={failed} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
	});

	it('drops a held failure when what is asked for changes', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: undefined, error: null, fetchStatus: 'fetching', refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT} of="2026-03-05">{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('alert')).toBeTruthy();
		rerender(withProvider(<Answer q={trying} what={WHAT} of="2026-03-05">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBeTruthy();
		rerender(withProvider(<Answer q={trying} what={WHAT} of="2026-03-06">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.queryByRole('alert')).toBeNull();
		expect(screen.getByRole('status', { name: WORDS.loading })).toBeTruthy();
	});

	it('shows the page panel for look="page", with its own loader', () => {
		const { q, refetch } = read<string>({ error: { status: 500 } });
		const { rerender } = renderWith(<Answer q={q} what={WHAT} look="page" loader={<p>one tile</p>}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByText(WORDS.couldNotLoadTitle(WHAT))).toBeTruthy();
		expect(screen.getByText(WORDS.serverError)).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.tryAgain }));
		expect(refetch).toHaveBeenCalledOnce();
		rerender(withProvider(<Answer q={read<string>({ fetchStatus: 'fetching' }).q} what={WHAT} look="page" loader={<p>one tile</p>} of="2026-03-06">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByText('one tile')).toBeTruthy();
	});

	it('a page panel stays the same element during a retry', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: new TypeError('failed to fetch'), fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: undefined, error: null, fetchStatus: 'fetching', refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT} look="page">{(data) => <p>{data}</p>}</Answer>);
		const first = screen.getByRole('alert');
		expect(within(first).getByText(WORDS.unreachable)).toBeTruthy();
		rerender(withProvider(<Answer q={trying} what={WHAT} look="page">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
	});

	it('says the server refused a page read on 403, with its 403 and no Try again', () => {
		const { q } = read<string>({ error: { status: 403 } });
		renderWith(<Answer q={q} what={WHAT} look="page">{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByText(WORDS.couldNotLoadTitle(WHAT))).toBeTruthy();
		expect(screen.getByText(WORDS.refused)).toBeTruthy();
		expect(screen.getByText('403')).toBeTruthy();
		expect(screen.queryByRole('button', { name: WORDS.tryAgain })).toBeNull();
	});

	it('lets data that arrives clear the held failure', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const ready: Read<string> = { data: 'Springfield', error: null, fetchStatus: 'idle', refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('alert')).toBeTruthy();
		rerender(withProvider(<Answer q={ready} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByText('Springfield')).toBeTruthy();
		expect(screen.queryByRole('alert')).toBeNull();
		rerender(withProvider(<Answer q={{ ...ready, data: undefined, error: { status: 500 } }} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBeTruthy();
	});

	it('asks again every 5 s while the line shows', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 500 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		act(() => void vi.advanceTimersByTime(RETRY_MS - 1));
		expect(refetch).not.toHaveBeenCalled();
		act(() => void vi.advanceTimersByTime(1));
		expect(refetch).toHaveBeenCalledWith({ cancelRefetch: false });
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch.mock.calls).toEqual([[{ cancelRefetch: false }], [{ cancelRefetch: false }]]);
	});

	it('never asks again after a 403', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 403 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		act(() => void vi.advanceTimersByTime(RETRY_MS * 3));
		expect(refetch).not.toHaveBeenCalled();
	});

	it('never asks again after another 4xx', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 404 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('button', { name: WORDS.retry })).toBeTruthy();
		act(() => void vi.advanceTimersByTime(RETRY_MS * 3));
		expect(refetch).not.toHaveBeenCalled();
	});

	it('does not ask while the tab is hidden, and asks again when it is shown', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 500 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		Object.defineProperty(document, 'hidden', { configurable: true, value: true });
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).not.toHaveBeenCalled();
		Object.defineProperty(document, 'hidden', { configurable: true, value: false });
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('stops asking when the card is gone', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 500 } });
		const { unmount } = renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).toHaveBeenCalledOnce();
		unmount();
		act(() => void vi.advanceTimersByTime(RETRY_MS * 3));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('holds the failure over a pending read that hands back the page before, hiding that page', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: 'Springfield', error: null, fetchStatus: 'fetching', isPlaceholderData: true, refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		const first = screen.getByRole('alert');
		rerender(withProvider(<Answer q={trying} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
		expect(screen.queryByText('Springfield')).toBeNull();
		rerender(withProvider(<Answer q={failed} what={WHAT}>{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
		expect(screen.queryByText('Springfield')).toBeNull();
	});

	it('a new of with a placeholder shows the page before', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: 'Springfield', error: null, fetchStatus: 'fetching', isPlaceholderData: true, refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT} of="5">{(data) => <p>{data}</p>}</Answer>);
		expect(screen.getByRole('alert')).toBeTruthy();
		rerender(withProvider(<Answer q={trying} what={WHAT} of="6">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.queryByRole('alert')).toBeNull();
		expect(screen.getByText('Springfield')).toBeTruthy();
	});

	it('a page panel stays over a placeholder handed back during a retry', () => {
		const refetch = vi.fn();
		const failed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch };
		const trying: Read<string> = { data: 'Springfield', error: null, fetchStatus: 'fetching', isPlaceholderData: true, refetch };
		const { rerender } = renderWith(<Answer q={failed} what={WHAT} look="page">{(data) => <p>{data}</p>}</Answer>);
		const first = screen.getByRole('alert');
		rerender(withProvider(<Answer q={trying} what={WHAT} look="page">{(data) => <p>{data}</p>}</Answer>));
		expect(screen.getByRole('alert')).toBe(first);
		expect(screen.queryByText('Springfield')).toBeNull();
	});

	it('status 0 is unreachable and is asked again', () => {
		vi.useFakeTimers();
		const { q, refetch } = read<string>({ error: { status: 0 } });
		renderWith(<Answer q={q} what={WHAT}>{(data) => <p>{data}</p>}</Answer>);
		expect(within(screen.getByRole('alert')).getByText(WORDS.readUnreachable(WHAT))).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledWith();
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).toHaveBeenCalledWith({ cancelRefetch: false });
	});
});

describe('Stale', () => {
	it('says an answer could not be refreshed, keeps asking after 5 s, and goes on success', () => {
		vi.useFakeTimers();
		const refetch = vi.fn();
		const stale: Read<string> = { data: 'Springfield', error: { status: 500 }, fetchStatus: 'idle', refetch };
		const { rerender } = renderWith(<Stale q={stale} what={WHAT} />);
		expect(within(screen.getByRole('alert')).getByText(WORDS.readStale(WHAT))).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenNthCalledWith(1, { cancelRefetch: false });
		act(() => void vi.advanceTimersByTime(RETRY_MS - 1));
		expect(refetch).toHaveBeenCalledOnce();
		act(() => void vi.advanceTimersByTime(1));
		expect(refetch).toHaveBeenNthCalledWith(2, { cancelRefetch: false });
		rerender(withProvider(<Stale q={{ ...stale, error: null }} what={WHAT} />));
		expect(screen.queryByRole('alert')).toBeNull();
		act(() => void vi.advanceTimersByTime(RETRY_MS * 3));
		expect(refetch).toHaveBeenCalledTimes(2);
	});

	it('never asks again after a 4xx, but keeps its Retry', () => {
		vi.useFakeTimers();
		const refetch = vi.fn();
		const stale: Read<string> = { data: 'Springfield', error: { status: 404 }, fetchStatus: 'idle', refetch };
		renderWith(<Stale q={stale} what={WHAT} />);
		expect(screen.getByRole('alert')).toBeTruthy();
		act(() => void vi.advanceTimersByTime(RETRY_MS * 3));
		expect(refetch).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole('button', { name: WORDS.retry }));
		expect(refetch).toHaveBeenCalledOnce();
	});

	it('does not ask while the tab is hidden, and stays silent for a placeholder or no answer', () => {
		vi.useFakeTimers();
		const refetch = vi.fn();
		const stale: Read<string> = { data: 'Springfield', error: { status: 500 }, fetchStatus: 'idle', refetch };
		const { rerender } = renderWith(<Stale q={stale} what={WHAT} />);
		Object.defineProperty(document, 'hidden', { configurable: true, value: true });
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).not.toHaveBeenCalled();
		Object.defineProperty(document, 'hidden', { configurable: true, value: false });
		act(() => void vi.advanceTimersByTime(RETRY_MS));
		expect(refetch).toHaveBeenCalledOnce();
		rerender(withProvider(<Stale q={{ ...stale, isPlaceholderData: true }} what={WHAT} />));
		expect(screen.queryByRole('alert')).toBeNull();
		rerender(withProvider(<Stale q={{ ...stale, data: undefined }} what={WHAT} />));
		expect(screen.queryByRole('alert')).toBeNull();
	});
});

describe('ReadFailed', () => {
	it('is the line alone when there is no data and a failure, and nothing otherwise', () => {
		const { q } = read<string>({ error: { status: 500 } });
		const { rerender } = renderWith(<ReadFailed q={q} what={WHAT} />);
		expect(within(screen.getByRole('alert')).getByText(WORDS.couldNotLoad(WHAT))).toBeTruthy();
		expect(screen.queryByRole('status')).toBeNull();
		rerender(withProvider(<ReadFailed q={{ ...q, data: 'Springfield' }} what={WHAT} />));
		expect(screen.queryByRole('alert')).toBeNull();
		rerender(withProvider(<ReadFailed q={{ ...q, data: undefined, error: null, fetchStatus: 'fetching' }} what={WHAT} />));
		expect(screen.queryByRole('alert')).toBeNull();
		expect(screen.queryByRole('status')).toBeNull();
	});
});

describe('a new refetch on every render', () => {
	const VIEWS = [
		['Answer', (refetch: Read<string>['refetch']) => (
			<Answer q={{ data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch }} what={WHAT}>{(data) => <p>{data}</p>}</Answer>
		)],
		['Stale', (refetch: Read<string>['refetch']) => (
			<Stale q={{ data: 'Springfield', error: { status: 500 }, fetchStatus: 'idle', refetch }} what={WHAT} />
		)],
	] as const;

	it.each(VIEWS)('%s keeps asking every 5 s and calls the newest refetch', (_, view) => {
		vi.useFakeTimers();
		const refetches = Array.from({ length: 61 }, () => vi.fn());
		const { rerender } = renderWith(view(refetches[0]!));
		for (let second = 1; second <= 60; second++) {
			rerender(withProvider(view(refetches[second]!)));
			act(() => void vi.advanceTimersByTime(1000));
		}
		expect(refetches.flatMap((fn) => fn.mock.calls)).toEqual(Array.from({ length: 12 }, () => [{ cancelRefetch: false }]));
		for (let ask = 1; ask <= 12; ask++) expect(refetches[ask * 5]).toHaveBeenCalledWith({ cancelRefetch: false });
		expect(refetches[0]).not.toHaveBeenCalled();
	});
});

describe('isGone', () => {
	it('is true on a 404 now and on a 404 over an old answer, and false otherwise', () => {
		const { q } = read<string>({ error: { status: 404 } });
		expect(isGone(q, { kind: 'failed', status: 404 })).toBe(true);
		expect(isGone(q, { kind: 'refused', status: 403 })).toBe(false);
		expect(isGone(q, null)).toBe(false);
		const old = read<string>({ data: 'Springfield', error: { status: 404 } });
		expect(isGone(old.q, null)).toBe(true);
		expect(isGone(read<string>({ data: 'Springfield', error: { status: 500 } }).q, null)).toBe(false);
	});
});
