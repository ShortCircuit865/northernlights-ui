// Callout: a short message inside a page or card. An error carries a Retry
// when the read can be asked again; stale data stays on screen above it, and
// the raw message waits behind Details.
import type { ReactNode } from 'react';
import { Button } from '../button/Button.tsx';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import type { IconName } from '../icon/index.ts';
import { useShared, type Failure } from '../provider/context.ts';
import type { Size } from '../size.ts';
import { Disclosure } from './Disclosure.tsx';
import './Callout.css';

type Tone = 'note' | 'info' | 'error'; // info: something to know before going on, in blue; it is part of the page, so it is not announced
const ROLES = { note: 'status', info: undefined, error: 'alert' } as const;
const LOOKS: Record<Tone, string> = { note: 'callout', info: 'callout callout-info', error: 'callout callout-alert' };

/** The part's own drawing is the default; an icon from the app wins. */
function CalloutMark({ tone, onRetry, icon }: { tone: Tone; onRetry?: () => void; icon?: IconName }) {
	const mark: PartIcon = icon ?? (tone !== 'error' ? { own: 'info' } : { own: onRetry ? 'retry' : 'error' });
	return <Mark icon={mark} size="s" />;
}

/** Details keeps raw or technical text (a server's message, a command) behind a disclosure. */
export function Details({ summary, children }: { summary?: ReactNode; children: ReactNode }) {
	const { words } = useShared();
	return <Disclosure summary={summary ?? words.details} className="details"><span className="details-body">{children}</span></Disclosure>;
}

export function Callout({ tone = 'note', onRetry, retrying, action, detail, icon, size = 'm', role, id, title, children }: {
	tone?: Tone;
	onRetry?: () => void;
	retrying?: boolean; // a retry is on its way: the Retry says Trying…, stays focused and cannot be pressed again
	action?: ReactNode; // a caller's control in the retry button's place
	detail?: string;
	icon?: IconName; // overrides the tone's icon
	title?: string; // a line of its own above the text
	size?: Size; // s: a note without a box: icon and caption text in one line
	role?: 'status' | 'alert' | null; // null turns the live role off (inside a live wrapper)
	id?: string;
	children: ReactNode;
}) {
	const { words } = useShared();
	const live = role === undefined ? ROLES[tone] : role;
	const cls = size === 's' ? `${LOOKS[tone]} callout-s` : LOOKS[tone];
	return (
		<div id={id} className={cls} role={live ?? undefined}>
			<CalloutMark tone={tone} onRetry={onRetry} icon={icon} />
			<span className="grow">
				{title && <b className="callout-title">{title}</b>}
				{children}
				{detail && <Details>{detail}</Details>}
			</span>
			{action}
			{onRetry && <Button size="s" onClick={retrying ? undefined : onRetry} aria-disabled={retrying || undefined}>{retrying ? words.retrying : words.retry}</Button>}
		</div>
	);
}

/** Problem shows a Failure (error text plus Details) as an error callout, or nothing. */
export function Problem({ f }: { f: Failure | null }) {
	return f ? <Callout tone="error" detail={f.detail}>{f.text}</Callout> : null;
}

/** LoadError shows the callout for a failed read, or nothing. */
export function LoadError({ q, what }: { q: { isError: boolean; refetch: () => unknown }; what: string }) {
	const { words } = useShared();
	return q.isError ? <Callout tone="error" onRetry={() => void q.refetch()}>{words.couldNotLoad(what)}</Callout> : null;
}
