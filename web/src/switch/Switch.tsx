// Switch: an on/off setting that takes effect at once. Label on the left, the state in words and a track on the right.
// The owner of the state decides: a press only reports the wish. `bare` leaves out the On/Off words when the label says it.
import { useId } from 'react';
import { useShared } from '../provider/context.ts';
import './Switch.css';

export function Switch({ label, hint, checked, disabled = false, bare = false, onChange }: {
	label: string;
	hint?: string;
	checked: boolean;
	disabled?: boolean;
	bare?: boolean;
	onChange: (checked: boolean) => void;
}) {
	const { words } = useShared();
	const hintId = useId();
	return (
		<button type="button" className="sw" role="switch" aria-label={label} aria-checked={checked} aria-describedby={hint ? hintId : undefined} disabled={disabled} onClick={() => onChange(!checked)}>
			<span className="sw-text">
				<span className="t-label">{label}</span>
				{hint && <span id={hintId} className="t-caption">{hint}</span>}
			</span>
			<span className="sw-state">
				{!bare && <span>{checked ? words.on : words.off}</span>}
				<span className="sw-track" aria-hidden="true"><span className="sw-thumb" /></span>
			</span>
		</button>
	);
}
