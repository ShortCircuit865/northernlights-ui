// snacks.ts: the store behind the messages at the bottom; Snacks.tsx draws them.
import type { PartIcon } from '../icon/Mark.tsx';

export interface Snack {
	id: number;
	text: string;
	icon?: PartIcon;
	action?: { label: string; run: () => void };
	destructive?: boolean; // it says something was deleted: it wears the alert family
}

const SHOW_MS = 8000; // long enough to read and reach Undo
let list: Snack[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** snack shows a message; it closes by itself after a while, or with its close button or action. It returns
 *  what dismiss takes, for a message whose action stops applying. */
export function snack(s: Omit<Snack, 'id'>): number {
	const id = ++seq;
	list = [...list, { ...s, id }];
	emit();
	setTimeout(() => dismiss(id), SHOW_MS);
	return id;
}

export function dismiss(id: number): void {
	list = list.filter((s) => s.id !== id);
	emit();
}

export const current = (): Snack[] => list;

/** subscribe tells a listener when the list changes; it returns the way to stop. */
export function subscribe(f: () => void): () => void {
	subs.add(f);
	return () => void subs.delete(f);
}
