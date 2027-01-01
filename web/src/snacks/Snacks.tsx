// Snacks: a short message at the bottom with at most one action and a close button. Reversible actions act at once
// and offer Undo here; nothing uses the browser's confirm().
import { useSyncExternalStore } from 'react';
import { Button } from '../button/Button.tsx';
import { Mark } from '../icon/Mark.tsx';
import { useShared } from '../provider/context.ts';
import { current, dismiss, subscribe } from './snacks.ts';
import '../motion/motion.css';
import './Snacks.css';

export function Snacks() {
	const { words } = useShared();
	const items = useSyncExternalStore(subscribe, current);
	if (items.length === 0) return null;
	return (
		<div className="snacks" role="status" aria-live="polite" data-layer>
			{items.map((s) => (
				<div key={s.id} className={s.destructive ? 'snack is-destructive fade-up' : 'snack fade-up'}>
					{s.icon && <Mark icon={s.icon} size="s" />}
					<span className="grow">{s.text}</span>
					{s.action && <Button onClick={() => { dismiss(s.id); s.action?.run(); }}>{s.action.label}</Button>}
					<Button size="s" look="quiet" icon={{ own: 'close' }} aria-label={words.close} onClick={() => dismiss(s.id)} />
				</div>
			))}
		</div>
	);
}
