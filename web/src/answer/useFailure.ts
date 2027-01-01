// useFailure: the one place a read's failure is held while the read asks again (it drops the error
// meanwhile), so a line or panel stays the same element and is read out once. Only an answer that is
// not a placeholder ends or hides a failure: a kept page from before must not flash over a retry.
// `of` names what is asked for: when it changes, a held failure from the last day or period is dropped.
// useFailure asks again by itself every 5 s while shown and the tab is visible, never after a 4xx.
import { useEffect, useRef, useState } from 'react';
import type { FailureInfo } from '../state-panel/StatePanel.tsx';
import { HTTP_BAD_REQUEST, HTTP_FORBIDDEN, HTTP_NOT_FOUND, HTTP_SERVER_ERROR } from './httpStatus.ts';

export interface Read<T> {
	data: T | undefined;
	error: unknown;
	fetchStatus: 'fetching' | 'paused' | 'idle';
	/** refetch asks again; with `cancelRefetch: false` a request on its way is joined, not started again (TanStack does this; your own read has to). */
	refetch: (o?: { cancelRefetch?: boolean }) => unknown;
	isPlaceholderData?: boolean;
}

const RETRY_MS = 5000;

/** statusOf reads the HTTP status the server answered with, or nothing for a network failure (0: never arrived). */
function statusOf(error: unknown): number | undefined {
	if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
	const status = (error as { status?: unknown }).status;
	return typeof status === 'number' && status !== 0 ? status : undefined;
}

/** rejected says the server answered with a 4xx: asking again cannot fix it. */
function rejected(status: number | undefined): boolean {
	return status !== undefined && status >= HTTP_BAD_REQUEST && status < HTTP_SERVER_ERROR;
}

/** asksAgain says asking again can mend this error: anything but a 4xx. */
export function asksAgain(error: unknown): boolean {
	return !rejected(statusOf(error));
}

/** failureOfError says what an error answer is: no status (or 0) is unreachable, 403 a refusal by the server. */
export function failureOfError(error: unknown): FailureInfo {
	const status = statusOf(error);
	if (status === undefined) return { kind: 'unreachable', status };
	return status === HTTP_FORBIDDEN ? { kind: 'refused', status } : { kind: 'failed', status };
}

/** failureOf says what one look at the read says, or nothing while it has not failed. */
function failureOf(q: Read<unknown>): FailureInfo | null {
	if (q.fetchStatus === 'paused') return { kind: 'unreachable', status: undefined };
	if (q.error == null) return null;
	return failureOfError(q.error);
}

/** solid says the read has an answer of its own, not the page before. */
function solid(q: Read<unknown>): boolean {
	return q.data !== undefined && !q.isPlaceholderData;
}

/** isGone says the thing asked for is not there: a 404 on this look, or on a refresh over an old answer. */
export function isGone(q: Read<unknown>, failure: FailureInfo | null): boolean {
	if (failure?.status === HTTP_NOT_FOUND) return true;
	return q.data !== undefined && statusOf(q.error) === HTTP_NOT_FOUND;
}

/** useHeldFailure holds a failure across a retry without asking again; one read has one asker (useFailure). */
export function useHeldFailure(q: Read<unknown>, of?: string): FailureInfo | null {
	const [held, setHeld] = useState<{ of: string | undefined; failure: FailureInfo } | null>(null);
	const answered = solid(q);
	const fresh = answered ? null : failureOf(q);
	const stale = held !== null && held.of !== of;
	const shown = answered ? null : (fresh ?? (stale ? null : held?.failure ?? null));
	useEffect(() => {
		if (answered || stale) {
			setHeld(null);
			return;
		}
		if (fresh) setHeld({ of, failure: fresh });
	}, [answered, fresh?.kind, fresh?.status, of, stale]);
	return shown;
}

/** useRetryTimer asks refetch every 5 s while active and the tab is visible; a new refetch each render does not restart the wait. */
export function useRetryTimer(active: boolean, refetch: (o?: { cancelRefetch?: boolean }) => unknown) {
	const latest = useRef(refetch);
	latest.current = refetch;
	useEffect(() => {
		if (!active) return;
		const id = window.setInterval(() => {
			if (!document.hidden) void latest.current({ cancelRefetch: false });
		}, RETRY_MS);
		return () => window.clearInterval(id);
	}, [active]);
}

/** useFailure holds the failure across a retry and asks again every 5 s while it shows. */
export function useFailure(q: Read<unknown>, of?: string): FailureInfo | null {
	const shown = useHeldFailure(q, of);
	useRetryTimer(shown !== null && !rejected(shown.status), q.refetch);
	return shown;
}
