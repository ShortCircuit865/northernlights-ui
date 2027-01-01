// ListRow: one row of a list that opens something: a name and a caption, then an optional
// tag, an optional action button and a chevron. The whole row is the one target that opens
// `onOpen`; the tag and button sit above it. A quiet row has a text button, no chevron, and
// shows its `note` (not the tag) on phones. A `progress` bar replaces nothing: it sits under the caption.
// Without `onOpen` the row only informs (a status list, a list of settings): no button, no chevron.
// `details` is text kept behind a Details disclosure (a raw error), never in the caption. A `sub` row is
// indented under the row before it (a child row under the one above it). A `chosen` row is marked as the
// one picked last time and says so in its caption. `end` is a caller's control
// after the name (a Menu, a Button); `below` is anything that takes the full width under the row (a
// form, a Details). An `undone` row is struck through at the undone strength (a change taken back). A
// `flat` row is stacked and never opened (no tag, progress or quiet look). A link row is one whole link
// (a list of best things, or a compact list of things), large or compact, and nothing in it can be pressed.
import type { ReactNode } from 'react';
import { Button } from '../button/Button.tsx';
import { Details } from '../callout/Callout.tsx';
import { Mark } from '../icon/Mark.tsx';
import { Link } from '../link/Link.tsx';
import { Tag } from '../tag/Tag.tsx';
import './ListRow.css';

export interface RowAction {
	label: string;
	run: () => void;
	busy?: boolean;
}

interface RowCommon {
	name: string;
	caption: ReactNode;
	note?: string;
	action?: RowAction;
	sub?: boolean;
	chosen?: boolean;
	details?: { label: string; text: string };
	end?: ReactNode;
	below?: ReactNode;
	undone?: boolean;
}

interface OpenRow extends RowCommon {
	flat?: undefined;
	onOpen?: () => void;
	tag?: string;
	progress?: { value: number; max: number };
	quiet?: boolean;
}

interface FlatRow extends RowCommon {
	flat: 'stacked';
	onOpen?: never;
	tag?: never;
	progress?: never;
	quiet?: never;
}

interface LinkRow {
	to: string;
	look: 'large' | 'compact';
	name: string;
	caption: ReactNode;
	lead?: ReactNode;
	tag?: string;
	end?: ReactNode;
	onOpen?: never;
	action?: never;
	below?: never;
	details?: never;
	progress?: never;
	quiet?: never;
	flat?: never;
	note?: never;
	sub?: never;
	chosen?: never;
}

export function ListRow(props: OpenRow | FlatRow | LinkRow) {
	if ('to' in props) return <LinkRowView {...props} />;
	const { name, caption, note, tag, action, progress, quiet, sub, chosen, details, onOpen, end, below, undone, flat } = props;
	const body = (
		<>
			<span className={flat === 'stacked' ? 't-body' : 't-label'}>{name}</span>
			<span className={flat ? 't-caption' : 't-detail'}>{caption}</span>
			{note && <span className="t-caption listrow-note">{note}</span>}
			{progress && <progress max={progress.max || 1} value={progress.value} aria-label={name} />}
			{details && <Details summary={details.label}>{details.text}</Details>}
		</>
	);
	return (
		<li className={`listrow${flat ? ` is-flat is-${flat}` : ''}${quiet ? ' is-quiet' : ''}${sub ? ' is-sub' : ''}${chosen ? ' is-chosen' : ''}${undone ? ' is-undone' : ''}`}>
			{onOpen ? <button type="button" className="listrow-open" onClick={onOpen}>{body}</button> : <div className="listrow-open is-static">{body}</div>}
			{tag && <Tag tone="warning">{tag}</Tag>}
			{end}
			{action && <Button size="s" look={quiet || !onOpen ? 'gray' : 'tonal'} disabled={action.busy} onClick={action.run}>{action.label}</Button>}
			{!quiet && onOpen && <Mark icon={{ own: 'next' }} size="s" className="listrow-arrow" />}
			{below && <div className="listrow-below">{below}</div>}
		</li>
	);
}

/** LinkRowView: one whole link inside the list item, laid out large (a list of best things) or compact (a short list of things). */
function LinkRowView({ to, look, name, caption, lead, tag, end }: LinkRow) {
	return (
		<li className={`listrow is-link is-${look}`}>
			<Link to={to} className="listrow-link">
				{lead && <span className="listrow-lead">{lead}</span>}
				<span className="listrow-what">
					<span className="listrow-name">{name}</span>
					<span className="t-caption listrow-caption">{caption}</span>
				</span>
				{tag && <Tag className="listrow-tag">{tag}</Tag>}
				{end && <span className="listrow-end">{end}</span>}
				{look === 'large' && <Mark icon={{ own: 'next' }} size="s" className="listrow-arrow" />}
			</Link>
		</li>
	);
}
