// Answer and ReadFailed: what a card or page shows while a read has no data, has failed, or has data.
// Answer asks a failure first, then data: a kept page from before never hides a failure. Stale is the
// one line over an answer whose refresh failed, asking again by itself like a failure. ReadFailed is
// the line alone, for a card that stays without its answer.
import type { ReactNode } from 'react';
import { Callout } from '../callout/Callout.tsx';
import { Loading } from '../loader/Loader.tsx';
import { useShared } from '../provider/context.ts';
import { FailurePanel, type FailureInfo } from '../state-panel/StatePanel.tsx';
import { asksAgain, useFailure, useRetryTimer, type Read } from './useFailure.ts';

/** FailureLine is the one error line: refused, unreachable or could-not-load, with Retry unless refused. */
function FailureLine({ failure, q, what }: { failure: FailureInfo; q: Read<unknown>; what: string }) {
	const { words } = useShared();
	if (failure.kind === 'refused') return <Callout tone="error">{words.readRefused(what)}</Callout>;
	const text = failure.kind === 'unreachable' ? words.readUnreachable(what) : words.couldNotLoad(what);
	return <Callout tone="error" onRetry={() => void q.refetch()}>{text}</Callout>;
}

export function ReadFailed({ q, what, of }: { q: Read<unknown>; what: string; of?: string }) {
	const failure = useFailure(q, of);
	return failure ? <FailureLine failure={failure} q={q} what={what} /> : null;
}

/** Stale: an answer already on screen whose refresh failed; it stays, under one line, and asks again. */
export function Stale({ q, what }: { q: Read<unknown>; what: string }) {
	const { words } = useShared();
	const stale = q.data !== undefined && !q.isPlaceholderData && q.error != null;
	useRetryTimer(stale && asksAgain(q.error), q.refetch);
	if (!stale) return null;
	return <Callout tone="error" onRetry={() => void q.refetch({ cancelRefetch: false })}>{words.readStale(what)}</Callout>;
}

export function Answer<T>({ q, what, look = 'line', loader, of, children }: {
	q: Read<T>; what: string; look?: 'line' | 'page'; loader?: ReactNode; of?: string; children: (data: T) => ReactNode;
}) {
	const failure = useFailure(q, of);
	if (failure) {
		return look === 'page'
			? <FailurePanel failure={failure} what={what} onRetry={() => void q.refetch()} />
			: <FailureLine failure={failure} q={q} what={what} />;
	}
	if (q.data !== undefined) return <>{children(q.data)}</>;
	return <>{loader ?? <Loading />}</>;
}
