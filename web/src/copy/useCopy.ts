// useCopy: copies text where the browser allows it; over plain http the clipboard is missing or
// refuses, so the text of the shown element is selected instead, to copy by hand.
import { useState } from 'react';
import type { Words } from '../provider/context.ts';

export type CopyResult = 'copied' | 'selected' | 'failed';

/** copySaid: the line under a copy button after a try; empty before one and when nothing was selected. */
export function copySaid(did: CopyResult | undefined, words: Pick<Words, 'copied' | 'selected'>): string {
	if (did === 'copied') return words.copied;
	if (did === 'selected') return words.selected;
	return '';
}

export function useCopy() {
	const [did, setDid] = useState<CopyResult>();
	const copy = async (text: string, shown?: HTMLElement | null): Promise<CopyResult> => {
		try {
			await navigator.clipboard.writeText(text);
			setDid('copied');
			return 'copied';
		} catch {
			if (shown) {
				getSelection()?.selectAllChildren(shown);
				setDid('selected');
				return 'selected';
			}
			setDid('failed');
			return 'failed';
		}
	};
	return { copy, did };
}
