// Loader: the Material circular indicator, for a short wait.
// Loading is the box a read waits in: it is there at once and named for a screen
// reader, while the circle comes after a moment so a quick answer does not blink.
import { useEffect, useState } from 'react';
import { useShared } from '../provider/context.ts';
import type { Size } from '../size.ts';
import './Loader.css';

const LOADER_DELAY_MS = 400; // long enough to skip a quick answer, short enough to feel like a wait

export function Loader({ size = 'm' }: { size?: Size }) {
	return <span className={size === 's' ? 'loader loader-sm' : 'loader'}><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" /></svg></span>;
}

export function Loading() {
	const { words } = useShared();
	const [shown, setShown] = useState(false);
	useEffect(() => {
		const id = window.setTimeout(() => setShown(true), LOADER_DELAY_MS);
		return () => window.clearTimeout(id);
	}, []);
	return (
		<div className="loader-box" role="status" aria-label={words.loading}>
			{shown && <Loader />}
		</div>
	);
}
