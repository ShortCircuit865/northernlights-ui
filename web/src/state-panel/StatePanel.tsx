// StatePanel: what a page or card shows instead of content. Its colour
// says what kind of moment it is: neutral (empty, not found, no access), the
// accent (in progress, a thinking ring), green (done), the alert colour (can't
// reach, or an error). Skeletons are content-shaped.
import type { ReactNode } from 'react';
import { Actions } from '../actions/Actions.tsx';
import { Button, type ButtonLook } from '../button/Button.tsx';
import { Details } from '../callout/Callout.tsx';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { useShared } from '../provider/context.ts';
import { Ring } from './Ring.tsx';
import './StatePanel.css';

export { Ring };

export type Tone = 'neutral' | 'progress' | 'success' | 'warning' | 'error';

export interface StateAction {
	label: string;
	to?: string;
	onClick?: () => void;
	icon?: PartIcon;
}

const PRIMARY_LOOK: ButtonLook = 'filled';
const SECONDARY_LOOK: ButtonLook = 'gray';
const SKELETON_ROWS = 4;
const SKELETON_TILES = 4;

function ActionButton({ action, look }: { action: StateAction; look: ButtonLook }) {
	return action.to
		? <Button look={look} icon={action.icon} to={action.to}>{action.label}</Button>
		: <Button look={look} icon={action.icon} onClick={action.onClick}>{action.label}</Button>;
}

export function StatePanel({ tone = 'neutral', icon, title, children, detail, primary, secondary, meta, compact, full }: {
	tone?: Tone;
	icon?: PartIcon; // the part's own info drawing is the default; an app icon wins
	title: string;
	children?: ReactNode;
	detail?: string; // raw text behind a Details disclosure
	primary?: StateAction;
	secondary?: StateAction;
	meta?: ReactNode;
	compact?: boolean; // inside a card or over a map
	full?: boolean; // the whole content of a page
}) {
	const cls = `state${compact ? ' is-compact' : ''}${full ? ' is-full' : ''}`;
	const mark = tone === 'progress' ? <Ring seed={title} /> : <Mark icon={icon ?? { own: 'info' }} />;
	return (
		<section className={cls} aria-label={title} role={tone === 'error' ? 'alert' : undefined} data-live>
			<div className={`state-tile${tone === 'neutral' ? '' : ` is-${tone}`}`} aria-hidden="true">{mark}</div>
			<h2 className="state-title">{title}</h2>
			{children && <p className="state-reason">{children}</p>}
			{detail && <Details>{detail}</Details>}
			{(primary || secondary) && (
				<Actions align="center">
					{primary && <ActionButton action={primary} look={PRIMARY_LOOK} />}
					{secondary && <ActionButton action={secondary} look={SECONDARY_LOOK} />}
				</Actions>
			)}
			{meta && <span className="state-meta">{meta}</span>}
		</section>
	);
}

/** FailureInfo: what a failed read came down to, decided by the app; the part only prints it. */
export interface FailureInfo {
	kind: 'refused' | 'unreachable' | 'failed';
	status: number | undefined;
}

/** FailurePanel shows what a read that could not answer looks like at page size: refused, unreachable
 *  (its caller asks again by itself) or could-not-load. A refusal says so, with no Retry. */
export function FailurePanel({ failure, what, onRetry, secondary, compact }: {
	failure: FailureInfo;
	what: string;
	onRetry?: () => void;
	secondary?: StateAction;
	compact?: boolean;
}) {
	const { words } = useShared();
	if (failure.kind === 'refused') {
		return <StatePanel icon={{ own: 'lock' }} title={words.couldNotLoadTitle(what)} compact={compact} secondary={secondary} meta={failure.status}>{words.refused}</StatePanel>;
	}
	return (
		<StatePanel
			tone="error"
			icon={{ own: 'error' }}
			title={words.couldNotLoadTitle(what)}
			compact={compact}
			primary={onRetry ? { label: words.tryAgain, icon: { own: 'retry' }, onClick: onRetry } : undefined}
			secondary={secondary}
		>
			{failure.kind === 'unreachable' ? words.unreachable : words.serverError}
		</StatePanel>
	);
}

/** SkeletonRows: a day heading and a few activity rows, while a list loads. */
export function SkeletonRows({ rows = SKELETON_ROWS }: { rows?: number }) {
	const { words } = useShared();
	return (
		<div aria-busy="true" aria-label={words.loading}>
			<span className="skel skel-head" />
			{Array.from({ length: rows }, (_, i) => (
				<div className="skel-row" key={i}><span className="skel skel-thumb" /><span className="skel-lines"><span className="skel" /><span className="skel" /></span></div>
			))}
		</div>
	);
}

/** SkeletonTiles: the number tiles' outline, while numbers load. */
export function SkeletonTiles({ n = SKELETON_TILES }: { n?: number }) {
	const { words } = useShared();
	return <div className="skel-tiles" aria-busy="true" aria-label={words.loading}>{Array.from({ length: n }, (_, i) => <span className="skel skel-tile" key={i} />)}</div>;
}
