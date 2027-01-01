// Menu: a list of actions on a Popover. Arrow keys, Home and End move between the items (they are out of
// the Tab order, as in the ARIA menu pattern), the first one has the focus on open, and Tab closes the menu.
// An item either runs something or is a link (`to`); any click closes the menu.
import type { KeyboardEvent, ReactNode } from 'react';
import { Button } from '../button/Button.tsx';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { Link } from '../link/Link.tsx';
import { Popover, type Place, type TriggerProps } from '../popover/Popover.tsx';
import './Menu.css';

export type MenuItem = { key: string; icon: PartIcon; label: string; caption?: string; danger?: boolean } & (
	| { run: () => void; to?: never }
	| { to: string; run?: never }
);

/** MOVES: where a key takes the focus, from item i of n (the arrows wrap round). */
const MOVES: Record<string, (i: number, n: number) => number> = {
	ArrowDown: (i, n) => (i + 1) % n,
	ArrowUp: (i, n) => (i + n - 1) % n,
	Home: () => 0,
	End: (_i, n) => n - 1,
};

/** Menu: `iconOnly` shows just a button named by `label`, with `icon` or a ⋯ (a toolbar with little room). `disabled` stops it opening (a change is on its way). `name` is what a screen reader says for the button when several menus share one label ("Manage Robin"). `truncate` fits the button to its room with the label ending in an ellipsis. `trigger` draws another button around the popover's trigger props; `place` is where the list opens. */
export function Menu({ label, name, icon, items, iconOnly, disabled, truncate, trigger, place }: {
	label: string; name?: string; icon?: PartIcon; items: MenuItem[]; iconOnly?: true; disabled?: boolean; truncate?: boolean;
	trigger?: (p: TriggerProps) => ReactNode; place?: Place;
}) {
	const entries = (box: HTMLElement | null) => [...(box?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
	const onToggle = (opened: boolean, box: HTMLDivElement | null) => {
		if (opened) entries(box)[0]?.focus();
	};
	const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
		// Tab leaves the menu: it closes, and the focus carries on to the next control.
		if (e.key === 'Tab') return e.currentTarget.hidePopover();
		const move = MOVES[e.key];
		if (!move) return;
		e.preventDefault();
		const all = entries(e.currentTarget);
		all[move(Math.max(0, all.indexOf(document.activeElement as HTMLElement)), all.length)]?.focus();
	};
	const renderItem = (it: MenuItem, close: () => void) => {
		const body = (
			<>
				<Mark icon={it.icon} size="s" />
				<span className="menu-item-text">{it.label}{it.caption && <span className="t-caption">{it.caption}</span>}</span>
			</>
		);
		const className = `menu-item${it.danger ? ' is-danger' : ''}`;
		if (it.to !== undefined) {
			return <Link key={it.key} to={it.to} role="menuitem" tabIndex={-1} className={className} onClick={close}>{body}</Link>;
		}
		return (
			<button key={it.key} type="button" role="menuitem" tabIndex={-1} className={className} onClick={() => { close(); it.run(); }}>
				{body}
			</button>
		);
	};
	const defaultTrigger = (p: TriggerProps) => iconOnly ? (
		<Button look="quiet" icon={icon ?? { own: 'menu' }} {...p} aria-label={label} disabled={disabled} />
	) : (
		<Button look="tonal" icon={icon} className={truncate ? 'is-truncate' : undefined} {...p} aria-label={name} disabled={disabled}>
			<span className="menu-label">{label}</span>
			<Mark icon={{ own: 'expand' }} size="s" />
		</Button>
	);
	return (
		<Popover role="menu" label={label} place={place} trigger={trigger ?? defaultTrigger} onToggle={onToggle} onKeyDown={onKey}>
			{(close) => items.map((it) => renderItem(it, close))}
		</Popover>
	);
}
