import type { ReactNode } from 'react';
import { Button } from 'northernlights-ui/button';
import { ListRow } from 'northernlights-ui/list-row';
import { Tag } from 'northernlights-ui/tag';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const PROGRESS = { value: 6, max: 10 };

export function Rows() {
	const open = () => undefined;
	const rowList = (children: ReactNode) => <ul className="gallery-rows listrows">{children}</ul>;
	return (
		<Section title={words.sections.rows}>
			<div className="gallery-row gallery-fill">
				<Cell name={words.rows.openTagAction}>
					<div className="gallery-wide">
						{rowList(<ListRow name={words.rows.rowName} caption={words.rows.rowCaption} tag={words.rows.rowTag}
							action={{ label: words.rows.get, run: open }} onOpen={open} />)}
					</div>
				</Cell>
				<Cell name={words.rows.progress}>
					<div className="gallery-wide">
						{rowList(<ListRow name={words.rows.rowName} caption={words.rows.rowCaption} progress={PROGRESS} onOpen={open} />)}
					</div>
				</Cell>
				<Cell name={words.rows.sub}>
					<div className="gallery-wide">
						{rowList(<>
							<ListRow name={words.rows.subParent} caption={words.rows.subParentCaption} onOpen={open} />
							<ListRow sub name={words.rows.subChild} caption={words.rows.subChildCaption} onOpen={open} />
						</>)}
					</div>
				</Cell>
				<Cell name={words.rows.chosen}>
					<div className="gallery-wide">
						{rowList(<ListRow chosen name={words.rows.chosenName} caption={words.rows.chosenCaption} onOpen={open} />)}
					</div>
				</Cell>
				<Cell name={words.rows.quiet}>
					<div className="gallery-wide">
						{rowList(<ListRow quiet name={words.rows.quietName} caption={words.rows.quietCaption} note={words.rows.quietNote}
							tag={words.rows.rowTag} action={{ label: words.rows.get, run: open }} onOpen={open} />)}
					</div>
				</Cell>
				<Cell name={words.rows.undone}>
					<div className="gallery-wide">
						{rowList(<ListRow undone name={words.rows.undoneName} caption={words.rows.undoneCaption} onOpen={open} />)}
					</div>
				</Cell>
				<Cell name={words.rows.flat}>
					<div className="gallery-wide">
						{rowList(<ListRow flat="stacked" name={words.rows.flatName} caption={words.rows.flatCaption}
							action={{ label: words.rows.signOut, run: open }} />)}
					</div>
				</Cell>
				<Cell name={words.rows.endBelow}>
					<div className="gallery-wide">
						{rowList(<ListRow name={words.rows.endName} caption={words.rows.endCaption}
							end={<Button size="s">{words.rows.manage}</Button>}
							below={<p className="t-caption">{words.rows.belowBody}</p>} />)}
					</div>
				</Cell>
			</div>
			<div className="gallery-row gallery-fill">
				<Cell name={words.rows.linkLarge}>
					<div className="gallery-link-row">
						{rowList(<ListRow to="/activity/7" look="large" name={words.rows.rowName} caption={words.rows.rowCaption}
							lead={<span>{words.rows.lead}</span>} tag={words.rows.rowTag} />)}
					</div>
				</Cell>
				<Cell name={words.rows.linkCompact}>
					<div className="gallery-link-row">
						{rowList(<ListRow to="/activity/5" look="compact" name={words.rows.compactName} caption={words.rows.compactCaption}
							lead={<span>{words.rows.lead}</span>} end={<span>{words.rows.distance}</span>} />)}
					</div>
				</Cell>
			</div>
			<div className="gallery-row gallery-fill">
				<Cell name={words.rows.tags}>
					<div className="gallery-wide">
						<div className="gallery-row">
							<Tag>{words.rows.tagPlain}</Tag>
							<Tag tone="warning">{words.rows.tagWarning}</Tag>
						</div>
					</div>
				</Cell>
			</div>
		</Section>
	);
}
