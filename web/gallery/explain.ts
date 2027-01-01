// The gallery's app side: turns a failure into the gallery's words. It has no server, so an app's
// status-code rules (such as a 502 meaning unreachable) live in each app, not here.
import type { Failure, Say } from 'northernlights-ui/provider';
import words from './en.json';
import { fill } from './template.ts';

const MESSAGES: Record<string, string> = words.provider.messages;

/** codeOf: the server's name for an error, when the error carries one (as an app's API error does). */
function codeOf(error: unknown): string | undefined {
	if (typeof error !== 'object' || error === null || !('code' in error) || typeof error.code !== 'string') return undefined;
	return error.code;
}

export function explain(error: unknown, say: Say): Failure {
	const code = codeOf(error);
	return {
		text: fill(MESSAGES[say.failed] ?? say.failed, say.values),
		detail: error instanceof Error ? error.message : String(error),
		...(code === undefined ? {} : { code }),
	};
}
