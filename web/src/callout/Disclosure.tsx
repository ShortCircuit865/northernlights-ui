// Disclosure: a native <details> with one arrow; closed, `says` tells what it holds, `lead` draws before
// the name, `end` stays beside the arrow when open, and `open` is what the caller sets (a fold holding a
// fault is opened by useSubmit).
import type { ReactNode } from 'react';
import { Drawing } from '../icon/Drawing.tsx';
import { own } from '../icon/own.ts';
import '../motion/motion.css';
import './Disclosure.css';

export function Disclosure({ summary, says, lead, end, open, className, onToggle, children }: {
	summary: ReactNode; says?: string; lead?: ReactNode; end?: ReactNode; open?: boolean; className?: string; onToggle?: (open: boolean) => void; children: ReactNode;
}) {
	return (
		<details className={className ? `disclosure ${className}` : 'disclosure'} open={open} onToggle={onToggle && ((e) => onToggle(e.currentTarget.open))}>
			<summary>
				{lead}
				<span className="disclosure-name">{summary}</span>
				{says && <span className="disclosure-says">{says}</span>}
				{end}
				<Drawing source={own.expand} size="s" className="disclosure-arrow" />
			</summary>
			{children}
		</details>
	);
}
