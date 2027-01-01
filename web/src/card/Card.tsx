// Card: one card shell for every page. Sizes: s (rows, list items), m (sets of cards, tiles), l (sections, default).
// A card with `to` or `onOpen` shows an arrow and is one target; with `target="title"` only the title is the link,
// and a click elsewhere on the card that is not on a control passes to it. A card with `onSelect` is one of a
// selectable set: a pressed button with a circle; `selected` without `onSelect` only draws the ring.
// A `float` card sits over a map, lifted by a shadow.
// Its ::before (edges) and ::after (selectable circle) belong to Card.css: a page never draws on them.
import { use, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { Link } from '../link/Link.tsx';
import { SharedContext } from '../provider/context.ts';
import './Card.css';

export type CardSize = 's' | 'm' | 'l';

export function Card({ id, focusable, title, icon, sub, action, label, className = '', children, size = 'l', tone, media, stripe, float, to, onOpen, target = 'card', selected, onSelect }: {
	id?: string; // where a link on the page jumps to
	focusable?: boolean; // a jump may put focus on it (a card that is itself a button can already)
	title?: ReactNode;
	icon?: PartIcon; // a small icon before the title
	sub?: ReactNode; // a quiet note after the title
	action?: ReactNode; // a link or button at the end of the title row
	label?: string;
	className?: string;
	children?: ReactNode;
	size?: CardSize;
	tone?: string; // a CSS colour: the dot before the title, the hover and selected rings
	media?: boolean; // no padding, clipped (maps, previews)
	stripe?: boolean; // a band in the tone along the top
	float?: boolean; // over a map: a shadow lifts it
	to?: string;
	onOpen?: () => void;
	target?: 'card' | 'title'; // what is the link: the whole card, or only its title
	selected?: boolean;
	onSelect?: () => void; // one card of a selectable set
}) {
	const { navigate } = use(SharedContext);
	const opens = Boolean(to || onOpen || onSelect);
	const cls = ['card', size !== 'l' && `card-${size}`, media && 'is-media', stripe && 'has-stripe', float && 'is-float', opens && 'is-opens', onSelect && 'is-selectable', selected && 'is-selected', className]
		.filter(Boolean).join(' ');
	const style = tone ? ({ '--tone': tone } as CSSProperties) : undefined;
	const byTitle = target === 'title' && !onSelect;
	const name = byTitle ? <TitleLink title={title} to={to} onOpen={onOpen} /> : <span>{title}</span>;
	const head = title !== undefined && (
		<span className="card-head">
			{icon && <Mark icon={icon} size="s" />}
			{tone && <span className="card-dot" />}
			{name}
			{sub && <span className="card-sub">{sub}</span>}
			{action && <span className="card-action">{action}</span>}
			{(to || onOpen) && <Mark icon={{ own: 'next' }} size="s" className="card-arrow" />}
		</span>
	);
	if (onSelect) return <button type="button" id={id} className={cls} style={style} aria-pressed={Boolean(selected)} aria-label={label} onClick={onSelect}>{head}{children}</button>;
	if (!byTitle && to) return <Link to={to} id={id} className={cls} style={style} aria-label={label}>{head}{children}</Link>;
	if (!byTitle && onOpen) return <button type="button" id={id} className={cls} style={style} aria-label={label} onClick={onOpen}>{head}{children}</button>;
	// A click on the card but not on one of its controls (the title, dots, arrows) opens it.
	const openCard = (e: MouseEvent) => {
		if ((e.target as Element).closest('a, button, input, select, textarea, label, summary, [role="button"], [role="switch"], [role="radio"], [role="checkbox"], [role="link"]') || getSelection()?.isCollapsed === false) return;
		if (to) navigate?.(to);
		else onOpen?.();
	};
	return (
		<section id={id} tabIndex={focusable ? -1 : undefined} className={cls} style={style} aria-label={label ?? (typeof title === 'string' ? title : undefined)} onClick={opens ? openCard : undefined}>
			{head}{children}
		</section>
	);
}

/** TitleLink: the title of a title-target card, its one link or button. */
function TitleLink({ title, to, onOpen }: { title: ReactNode; to?: string; onOpen?: () => void }) {
	if (to) return <Link to={to} className="card-open">{title}</Link>;
	if (onOpen) return <button type="button" className="card-open" onClick={onOpen}>{title}</button>;
	return <span>{title}</span>;
}
