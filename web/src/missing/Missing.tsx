// Missing: the page for a thing that is not there (removed, gone or a bad address).
import type { ReactNode } from 'react';
import { useShared } from '../provider/context.ts';
import { StatePanel } from '../state-panel/StatePanel.tsx';

export function Missing({ title, children }: { title: string; children?: ReactNode }) {
	const { home } = useShared();
	return (
		<StatePanel full icon={{ own: 'missing' }} title={title} primary={{ label: home.label, to: home.to, icon: { own: 'backTo' } }}>
			{children}
		</StatePanel>
	);
}
