// attempt: one request a question sends, answered as the Failure it met or null when it worked.
import { useMemo } from 'react';
import { useExplain, type Failure, type Say } from '../provider/context.ts';
import type { Act } from './useAct.ts';

export interface Attempt {
	/** attempt sends one request and answers its Failure, without a snack. */
	attempt: (send: () => Promise<unknown>, say: Say) => Promise<Failure | null>;
	/** attemptOn runs attempt inside act.run for a question's key: the key is busy and locked while it
	 *  runs, and act says nothing itself because attempt never throws. The answer goes to the question. */
	attemptOn: (act: Pick<Act, 'run'>, key: string, send: () => Promise<unknown>, say: Say) => Promise<Failure | null>;
}

export function useAttempt(): Attempt {
	const explainRef = useExplain();
	return useMemo(() => {
		const attempt = async (send: () => Promise<unknown>, say: Say): Promise<Failure | null> => {
			const explainNow = explainRef.current;
			try {
				await send();
				return null;
			} catch (e) {
				return explainNow(e, say);
			}
		};
		const attemptOn = async (act: Pick<Act, 'run'>, key: string, send: () => Promise<unknown>, say: Say): Promise<Failure | null> => {
			const explainNow = explainRef.current;
			let ran = false;
			let answer: Promise<Failure | null> = Promise.resolve(null);
			await act.run(key, () => {
				ran = true;
				answer = attempt(send, say);
				return answer;
			});
			if (!ran) return explainNow(new Error('already running'), say);
			return answer;
		};
		return { attempt, attemptOn };
	}, []);
}
