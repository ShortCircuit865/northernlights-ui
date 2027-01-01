import { Button } from 'northernlights-ui/button';
import { Menu, type MenuItem } from 'northernlights-ui/menu';
import { Popover } from 'northernlights-ui/popover';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const PLACES = ['below', 'under', 'above', 'beside'] as const;

export function Menus() {
	const items: MenuItem[] = [
		{ key: 'edit', icon: 'place', label: words.menus.edit, caption: words.menus.editCaption, run: () => undefined },
		{ key: 'share', icon: 'person', label: words.menus.share, run: () => undefined },
		{ key: 'remove', icon: 'warning', label: words.menus.remove, danger: true, run: () => undefined },
	];
	return (
		<Section title={words.sections.menus}>
			<div className="gallery-row">
				<Cell name={words.menus.list}>
					<Menu label={words.menus.actions} name={words.menus.manage} items={items} />
				</Cell>
				<Cell name={words.menus.iconOnly}>
					<Menu label={words.menus.more} iconOnly items={items} />
				</Cell>
				<Cell name={words.menus.truncated}>
					<div className="gallery-narrow">
						<Menu label={words.menus.longLabel} truncate items={items} />
					</div>
				</Cell>
				<Cell name={words.menus.off}>
					<Menu label={words.menus.actions} disabled items={items} />
				</Cell>
				{PLACES.map((place) => (
					<Cell key={place} name={words.menus[place]}>
						<Menu label={words.menus[place]} place={place} items={items} />
					</Cell>
				))}
				<Cell name={words.menus.dialog}>
					<Popover
						role="dialog"
						label={words.menus.dialogLabel}
						className="is-flush"
						trigger={(p) => <Button {...p}>{words.menus.openDialog}</Button>}
					>
						<div className="gallery-menu-body">
							<p className="t-body">{words.menus.dialogBody}</p>
						</div>
					</Popover>
				</Cell>
			</div>
		</Section>
	);
}
