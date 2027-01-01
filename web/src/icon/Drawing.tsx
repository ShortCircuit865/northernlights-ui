// Drawing: one SVG as an icon. Icon hands it a drawing from the app's set; a part hands it one of its own (own.ts),
// which an app can neither miss nor replace.
import type { Size } from '../size.ts';
import './Icon.css';

const SIZE_CLASS: Record<Size, string> = { s: 'icon-sm', m: 'icon-md' };

// Width and height are stripped so CSS sizes the drawing, fill follows the text colour.
const sized = new Map<string, string>();
function svg(source: string): string {
	let s = sized.get(source);
	if (!s) {
		s = source.replace(/ width="\d+" height="\d+"/, '').replace('<svg ', '<svg fill="currentColor" aria-hidden="true" focusable="false" ');
		sized.set(source, s);
	}
	return s;
}

export interface DrawingProps {
	size?: Size;
	className?: string;
}

export function Drawing({ source, size = 'm', className = '' }: DrawingProps & { source: string }) {
	return <span className={`icon ${SIZE_CLASS[size]} ${className}`} dangerouslySetInnerHTML={{ __html: svg(source) }} />;
}
