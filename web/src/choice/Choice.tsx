// Chips for picking (aria-pressed with a check).
//   Choice:  pick one of them.
//   Filter:  "All" first (from the provider unless overridden), then the options; a second tap on the chosen one goes back to All.
// An option marked divided starts a set of its own, after a thin line.
//   Choices: pick any number; none means everything.
// An option with a tone wears that colour; an inner one is a kind inside the group, one step quieter.
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { useShared } from '../provider/context.ts';
import './Choice.css';

/** ChipTone: the colour of a chip's icon, edge and check, and the pastel behind it once it is chosen (CSS colours). */
export interface ChipTone { ink: string; soft: string }

export interface Option<T> {
	value: T;
	label: ReactNode;
	icon?: PartIcon;
	lead?: ReactNode; // drawn in the icon's place
	count?: number; // shown small after the label
	hint?: string; // the tooltip
	divided?: boolean; // a thin line before it: it starts a set of its own
	tone?: ChipTone;
	inner?: boolean; // one of the choices inside a toned chip that is on
}

function Chip({ option, on, pick }: { option: Omit<Option<unknown>, 'value'>; on: boolean; pick: () => void }) {
	const { tone, inner } = option;
	const style = tone ? ({ '--tone': tone.ink, '--tone-soft': tone.soft } as CSSProperties) : undefined;
	return (
		<button type="button" className={['chip', tone && 'is-toned', inner && 'is-inner'].filter(Boolean).join(' ')} style={style} aria-pressed={on} title={option.hint} onClick={pick}>
			{option.lead ?? (option.icon && <Mark icon={option.icon} size="s" />)}
			{option.label}
			{option.count !== undefined && <span className="count">{option.count}</span>}
		</button>
	);
}

/** GroupName: the group is named by its own words, or points at a visible label instead (one source for the words). */
export type GroupName = { label: string; labelledBy?: never } | { labelledBy: string; label?: never };

function Row({ label, labelledBy, describedBy, className = '', children }: { label?: string; labelledBy?: string; describedBy?: string; className?: string; children: ReactNode }) {
	return <div className={className ? `chips ${className}` : 'chips'} role="group" aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}>{children}</div>;
}

/** chipsOf: the options as chips, a thin line before one marked divided. */
function chipsOf<T>(options: readonly Option<T>[], isOn: (v: T) => boolean, pick: (v: T) => void) {
	return options.map((o) => (
		<Fragment key={String(o.value)}>
			{o.divided && <span className="chips-divider" role="separator" aria-orientation="vertical" />}
			<Chip option={o} on={isOn(o.value)} pick={() => pick(o.value)} />
		</Fragment>
	));
}

export function Choice<T extends string | number>({ label, labelledBy, describedBy, options, value, onChange }: {
	options: readonly Option<T>[];
	value: T | undefined;
	onChange: (v: T) => void;
	describedBy?: string;
} & GroupName) {
	return <Row label={label} labelledBy={labelledBy} describedBy={describedBy}>{chipsOf(options, (v) => v === value, onChange)}</Row>;
}

/** Filter: value null means All is chosen; undefined means nothing is (a narrower filter is on elsewhere). */
export function Filter<T extends string | number>({ label, options, value, onChange, all, className }: {
	label: string;
	options: readonly Option<T>[];
	value: T | null | undefined;
	onChange: (v: T | null) => void;
	all?: ReactNode;
	className?: string; // a shared modifier: is-float over a map
}) {
	const { words } = useShared();
	return (
		<Row label={label} className={className}>
			<Chip option={{ label: all ?? words.all }} on={value === null} pick={() => onChange(null)} />
			{chipsOf(options, (v) => v === value, (v) => onChange(v === value ? null : v))}
		</Row>
	);
}

/** Choices: pick any number; none means everything. Named by `label` or `labelledBy`. */
export function Choices<T extends string | number>({ label, labelledBy, describedBy, options, values, onChange, className }: {
	options: readonly Option<T>[];
	values: readonly T[];
	onChange: (v: T[]) => void;
	className?: string; // a shared modifier: is-float over a map, is-scroll sideways on a phone
	describedBy?: string;
} & GroupName) {
	const flip = (v: T) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
	return <Row label={label} labelledBy={labelledBy} describedBy={describedBy} className={className}>{chipsOf(options, (v) => values.includes(v), flip)}</Row>;
}
