// Segment: a few exclusive choices in one box. A real radio group: one tab stop, the arrows move
// and choose. A choice is a word, or an icon whose label is its name (read aloud and shown on hover).
import { useEffect, useId, useRef } from 'react';
import type { GroupName } from '../choice/Choice.tsx';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import './Segment.css';

export interface SegmentOption<T> {
	value: T;
	label: string;
	icon?: PartIcon; // drawn in place of the label
}

type Props<T> = GroupName & {
	describedBy?: string;
	options: readonly SegmentOption<T>[];
	value: T | undefined; // undefined: none is chosen yet
	onChange: (v: T) => void;
	size?: 's';
	block?: boolean; // as wide as its place, the choices sharing it
	scroll?: boolean; // may outgrow its place: scrolls sideways in its own frame, the chosen one kept in sight
	unmarked?: boolean; // no check on the chosen word, so nothing moves sideways when the choice does
	disabled?: boolean;
	className?: string; // where it sits
};

export function Segment<T extends string | number>({ label, labelledBy, describedBy, options, value, onChange, size, block, scroll, unmarked, disabled, className }: Props<T>) {
	const name = useId();
	const frame = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (scroll) frame.current?.querySelector(':checked')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}, [scroll, value, options.length]);
	const classes = ['seg', size && 'seg-sm', block && 'seg-block', options.every((o) => o.icon) && 'is-icons', unmarked && 'is-unmarked', !scroll && className];
	const group = (
		<div className={classes.filter(Boolean).join(' ')} role="radiogroup" aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}>
			{options.map((o) => (
				<label key={o.value} title={o.icon ? o.label : undefined}>
					<input type="radio" name={name} checked={value === o.value} disabled={disabled} aria-label={o.icon ? o.label : undefined} onChange={() => onChange(o.value)} />
					{o.icon ? <Mark icon={o.icon} size="s" /> : o.label}
				</label>
			))}
		</div>
	);
	return scroll ? <div ref={frame} className={['seg-scroll', className].filter(Boolean).join(' ')}>{group}</div> : group;
}
