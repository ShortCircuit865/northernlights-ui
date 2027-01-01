// The gallery's provider words: plain texts straight from en.json, and its functions for the sentences with a name.
import type { Words } from 'northernlights-ui/provider';
import words from './en.json';
import { fill } from './template.ts';

const raw = words.provider.words;

export const providerWords: Words = {
	close: raw.close,
	cancel: raw.cancel,
	retry: raw.retry,
	copy: raw.copy,
	copyName: (name) => fill(raw.copyName, { name }),
	copied: raw.copied,
	selected: raw.selected,
	details: raw.details,
	loading: raw.loading,
	retrying: raw.retrying,
	refused: raw.refused,
	unreachable: raw.unreachable,
	serverError: raw.serverError,
	tryAgain: raw.tryAgain,
	couldNotLoad: (what) => fill(raw.couldNotLoad, { what }),
	readRefused: (what) => fill(raw.readRefused, { what }),
	readUnreachable: (what) => fill(raw.readUnreachable, { what }),
	readStale: (what) => fill(raw.readStale, { what }),
	couldNotLoadTitle: (what) => fill(raw.couldNotLoadTitle, { what }),
	typeToConfirm: (word) => fill(raw.typeToConfirm, { word }),
	optional: raw.optional,
	unfinished: raw.unfinished,
	show: raw.show,
	hide: raw.hide,
	saved: raw.saved,
	oneLess: raw.oneLess,
	oneMore: raw.oneMore,
	all: raw.all,
	on: raw.on,
	off: raw.off,
};

export const providerHome = { label: words.provider.home.label, to: words.provider.home.to };
