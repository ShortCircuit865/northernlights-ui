// SharedProvider: wraps an app once, at its root, and hands the shared parts what only the app knows.
import { useMemo, type ReactNode } from 'react';
import { FAILED_KEY, SharedContext, type Shared } from './context.ts';

/** AppKeys: an app adds its word names here by module augmentation, the module it imports as northernlights-ui/provider. */
export interface AppKeys {
	/** No key yet: it keeps AppKeys a type of its own, not "anything", before an app has added its names. */
	'': never;
}

/** WordKey is the app's word names; string until an app narrows AppKeys. The package's own FAILED_KEY is always one. */
export type WordKey = Exclude<keyof AppKeys, ''> extends never ? string : Exclude<keyof AppKeys, ''> | typeof FAILED_KEY;

export function SharedProvider({ navigate, explain, words, home, children }: Shared & { children: ReactNode }) {
	const shared = useMemo(() => ({ navigate, explain, words, home }), [navigate, explain, words, home]);
	return <SharedContext value={shared}>{children}</SharedContext>;
}

export { FAILED_KEY, type Failure, type Say, type Shared, type Words } from './context.ts';
