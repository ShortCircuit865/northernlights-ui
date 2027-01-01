// Field: the one owner of a box's label, "optional", hint and error, and of what ties them to it for a
// screen reader. A line with a hint or an error opens under the box; with neither it takes no room. An error
// takes the hint's place, and a silent copy stays while the line shuts so the height glides back (motion.css .field-line).
// FieldGroup is the same frame around what is no single input (a list, a group of buttons): its label is a plain
// span and the child, a group, takes the ids, so the name is read once and the frame has no role.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { useShared } from '../provider/context.ts';
import './Field.css';

/** What the box inside a Field must be given. */
export interface ControlProps {
	id: string;
	'aria-invalid'?: true;
	'aria-describedby'?: string;
}

export interface FieldProps {
	label: string;
	hint?: ReactNode;
	error?: string;
	optional?: boolean;
	icon?: PartIcon;
}

/** What a FieldGroup has: the same label, hint, error, "optional" and icon, with no box of its own. */
export type GroupProps = FieldProps;

/** What the group inside a FieldGroup takes to be named and described once. */
export interface GroupIds {
	labelledBy: string;
	describedBy?: string;
}

interface FrameProps extends FieldProps {
	labelAs: 'label' | 'span';
	children: (id: string, labelId: string, describedBy: string | undefined) => ReactNode;
}

/** FieldFrame: the one frame (label words, children, hint and error line) that Field and FieldGroup share. */
function FieldFrame({ label, hint, error, optional, icon, labelAs, children }: FrameProps) {
	const { words } = useShared();
	const id = useId();
	const labelId = `${id}-label`;
	const hintId = `${id}-hint`, errorId = `${id}-error`;
	const describedBy = error ? errorId : hint ? hintId : undefined;
	const open = Boolean(hint || error);
	const [shownError, setShownError] = useState(error);
	if (error && error !== shownError) setShownError(error);
	const line = useRef<HTMLDivElement>(null);
	const moving = () => (line.current?.getAnimations?.().length ?? 0) > 0;
	useEffect(() => {
		// Shut at once when no transition runs (reduced motion, or a hint keeps the line open), so the old error leaves.
		if (!error && shownError !== undefined && !moving()) setShownError(undefined);
	}, [error, shownError]);
	const shown = error ?? (open ? undefined : shownError);
	const shut = () => {
		if (!error) setShownError(undefined);
	};
	const labelContent = (
		<>
			{icon && <Mark icon={icon} size="s" className="icon-inline" />}
			{icon && ' '}
			{label}
			{optional && <span className="field-opt"> {words.optional}</span>}
		</>
	);
	return (
		<div className={`field${error ? ' is-bad' : ''}`}>
			{labelAs === 'label'
				? <label className="t-label" htmlFor={id} id={labelId}>{labelContent}</label>
				: <span className="t-label" id={labelId}>{labelContent}</span>}
			{children(id, labelId, describedBy)}
			<div ref={line} className="field-line" data-open={open} onTransitionEnd={(e) => e.target === e.currentTarget && shut()}>
				<div className="field-line-body">
					{hint && <span className="field-hint" id={hintId}>{hint}</span>}
					<span aria-live="polite">{error && <span className="field-error" id={errorId}><Mark icon={{ own: 'error' }} size="s" />{error}</span>}</span>
					{!error && shown && <span className="field-error" aria-hidden="true"><Mark icon={{ own: 'error' }} size="s" />{shown}</span>}
				</div>
			</div>
		</div>
	);
}

export function Field({ label, hint, error, optional, icon, children }: FieldProps & { children: (control: ControlProps, labelId: string) => ReactNode }) {
	return (
		<FieldFrame label={label} hint={hint} error={error} optional={optional} icon={icon} labelAs="label">
			{(id, labelId, describedBy) => children({
				id,
				...(error && { 'aria-invalid': true as const }),
				...(describedBy && { 'aria-describedby': describedBy }),
			}, labelId)}
		</FieldFrame>
	);
}

export function FieldGroup({ label, hint, error, optional, icon, children }: GroupProps & { children: (ids: GroupIds) => ReactNode }) {
	return (
		<FieldFrame label={label} hint={hint} error={error} optional={optional} icon={icon} labelAs="span">
			{(_, labelId, describedBy) => children({ labelledBy: labelId, describedBy })}
		</FieldFrame>
	);
}
