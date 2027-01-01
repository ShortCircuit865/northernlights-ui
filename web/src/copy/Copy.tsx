// Copy: a text with a button that copies it. Over plain http the browser may have no clipboard: then the
// text is selected, and the line under it says so.
import { useRef } from 'react';
import { Button } from '../button/Button.tsx';
import { useShared } from '../provider/context.ts';
import { copySaid, useCopy } from './useCopy.ts';
import './Copy.css';

export function Copy({ text, name }: { text: string; name: string }) {
	const shown = useRef<HTMLElement>(null);
	const { copy, did } = useCopy();
	const { words } = useShared();
	return (
		<div className="copy">
			<code className="copy-text" ref={shown}>{text}</code>
			<Button look="tonal" size="s" aria-label={words.copyName(name)} icon={{ own: 'copy' }} onClick={() => void copy(text, shown.current)}>
				{words.copy}
			</Button>
			<span className="copy-said t-caption" role="status">{copySaid(did, words)}</span>
		</div>
	);
}
