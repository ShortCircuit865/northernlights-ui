// The provider wrapper, words and explain the part tests share.
import { render } from '@testing-library/react';
import { createElement, type ReactElement, type ReactNode } from 'react';
import { SharedProvider } from '../provider/SharedProvider.tsx';
import type { Failure, Say, Words } from '../provider/context.ts';

export type Explain = (error: unknown, say: Say) => Failure;

export const WORDS: Words = {
	close: 'Close', cancel: 'Cancel', retry: 'Retry', copy: 'Copy', copyName: (name) => `Copy ${name}`, copied: 'Copied',
	selected: 'Selected', details: 'Details', loading: 'Loading', retrying: 'Trying…',
	refused: 'The server refused this. Reload the page.',
	unreachable: 'The server can’t be reached. We keep trying.',
	serverError: 'The server answered with an error. Trying again often helps.',
	tryAgain: 'Try again',
	couldNotLoad: (what) => `${what} could not be loaded.`,
	readRefused: (what) => `${what} could not be loaded: the server refused it. Reload the page.`,
	readUnreachable: (what) => `${what} could not be loaded because the server can’t be reached. We keep trying.`,
	readStale: (what) => `${what} could not be refreshed. You see what was there before.`,
	couldNotLoadTitle: (what) => `${what} could not be loaded`,
	typeToConfirm: (word) => `Type ${word} to confirm`,
	optional: 'Optional', unfinished: 'Finish this or clear it.', show: 'Show', hide: 'Hide', saved: 'Saved',
	oneLess: 'One less', oneMore: 'One more',
	all: 'All', on: 'On', off: 'Off',
};

export const HOME = { label: 'Back to Activities', to: '/activities' };

export const explain: Explain = (_error, say) => ({ text: say.failed });

export interface ProviderOptions {
	explain?: Explain;
	navigate?: (to: string) => void;
	home?: { label: string; to: string };
}

export function withProvider(ui: ReactNode, options: ProviderOptions = {}): ReactElement {
	return createElement(SharedProvider, {
		navigate: options.navigate ?? (() => undefined),
		explain: options.explain ?? explain,
		words: WORDS,
		home: options.home ?? HOME,
		children: ui,
	});
}

export function renderWith(ui: ReactNode, options: ProviderOptions = {}) {
	return render(withProvider(ui, options));
}
