// What the shared parts ask of the app around them. Only what a part uses is here.
import { createContext, use, useRef, type RefObject } from 'react';
import type { WordKey } from './SharedProvider.tsx';

/** Words: the few texts the parts say themselves, in the app's language. */
export interface Words {
	close: string;
	cancel: string;
	retry: string;
	copy: string;
	/** copyName: the copy button's name for the thing it copies ("Copy device key"). */
	copyName: (name: string) => string;
	copied: string;
	/** selected: what Copy says when the clipboard refused and it selected the text instead. */
	selected: string;
	details: string;
	loading: string;
	/** retrying: Callout's Retry while a retry is on its way. */
	retrying: string;
	/** refused: FailurePanel's body when the server refused the read. */
	refused: string;
	/** unreachable: FailurePanel's body when the server cannot be reached. */
	unreachable: string;
	/** serverError: FailurePanel's body when the server answered with an error. */
	serverError: string;
	tryAgain: string;
	/** couldNotLoad: Callout's sentence for a failed read. */
	couldNotLoad: (what: string) => string;
	/** readRefused: Answer's line when the server refused the read. */
	readRefused: (what: string) => string;
	/** readUnreachable: Answer's line when the server cannot be reached. */
	readUnreachable: (what: string) => string;
	/** readStale: Stale's line over an answer whose refresh failed. */
	readStale: (what: string) => string;
	/** couldNotLoadTitle: StatePanel's heading for a failed read. */
	couldNotLoadTitle: (what: string) => string;
	/** typeToConfirm: Confirm's label above the box that asks for a word. */
	typeToConfirm: (word: string) => string;
	/** optional: Field's word after a label that may be left empty. */
	optional: string;
	/** unfinished: useSubmit's error for a box the browser holds half-typed (a date or time). */
	unfinished: string;
	/** show, hide: SecretField's button that shows the value for a moment. */
	show: string;
	hide: string;
	/** saved: NumberField's word beside its check once the value is saved. */
	saved: string;
	/** oneLess, oneMore: NumberField's minus and plus buttons. */
	oneLess: string;
	oneMore: string;
	/** all: Filter's default chip that clears the filter. */
	all: string;
	/** on, off: Switch's state words. */
	on: string;
	off: string;
}

/** FAILED_KEY: the one word key the package itself hands explain, for a failure no screen has a sentence of its own. */
export const FAILED_KEY = 'northernlights-ui.failed';

/** Failure is an error as a screen keeps it: the sentence, and the raw message for a Details disclosure. */
export interface Failure {
	text: string;
	detail?: string;
	/** code: the server's name for the error, when it has one. */
	code?: string;
}

/** Say: the words a part hands explain for one failure; values fill the sentence's placeholders. */
export interface Say {
	failed: WordKey;
	unreachable?: WordKey;
	values?: Record<string, string>;
}

export interface Shared {
	/** navigate takes the app to an in-app address without a reload. */
	navigate: (to: string) => void;
	/** explain turns an error into words; only the app knows its status codes and error kinds. */
	explain: (error: unknown, say: Say) => Failure;
	/** words are the texts the parts say themselves. */
	words: Words;
	/** home is where Missing's button leads and what it says ("Back to Activities", "/activities"). */
	home: { label: string; to: string };
}

// Empty without a provider; with one, nothing is missing. Link reads it without requiring a provider.
export const SharedContext = createContext<Partial<Shared>>({});

/** useShared gives a part the provider's values; without a provider it stops in words. */
export function useShared(): Shared {
	const shared = use(SharedContext);
	if (shared.navigate === undefined || shared.explain === undefined || shared.words === undefined || shared.home === undefined) {
		throw new Error('northernlights-ui: wrap the app in <SharedProvider> with navigate, explain, words and home');
	}
	return { navigate: shared.navigate, explain: shared.explain, words: shared.words, home: shared.home };
}

/** useExplain keeps the provider's explain in a ref: a new provider value re-renders the part but
 *  never changes a send already running. */
export function useExplain(): RefObject<Shared['explain']> {
	const { explain } = useShared();
	const ref = useRef(explain);
	ref.current = explain;
	return ref;
}
