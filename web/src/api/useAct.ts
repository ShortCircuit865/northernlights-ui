// useAct: run a request for one key (a row, a form) with its failure said out loud.
// While it runs the key is busy (disable the button) and for run a second press of the same
// key sends nothing. latest is for a control that shows a saved value: a press while one runs
// is remembered only as the newest and sent when the running one settles, whether it worked
// or failed; a failure is said only when no newer press waits, and a press waiting when a
// run ends takes over. latest also keeps the value pressed for a key shown by shown(…) until
// its last request and refresh settle; after a failure the saved value shows again. When a
// request throws, the app's explain turns it into words for a snack, or with inPlace for the
// card to show (a failure after the screen was unmounted goes to a snack). A dialog with
// inPlace calls show(key) on opening (forgets the old reason) and hide(key) on closing (a
// failure that comes later goes to a snack).
import { useEffect, useRef, useState } from 'react';
import { snack } from '../snacks/snacks.ts';
import { useExplain, type Failure, type Say } from '../provider/context.ts';
import type { WordKey } from '../provider/SharedProvider.tsx';

interface ActOptions {
	failed: WordKey;
	unreachable?: WordKey;
	inPlace?: boolean;
}

/** CallSay: words for one call, e.g. a person's name in the screen's sentence. */
type CallSay = Partial<Pick<Say, 'failed' | 'values'>>;

/** LatestSay: a call's words and the value its control shows while its request and refresh run. */
interface LatestSay extends CallSay {
	value?: unknown;
}

interface Press {
	fn: () => Promise<unknown>;
	resolve: (ok: boolean) => void;
	say?: CallSay;
}

function without(m: Readonly<Record<string, Failure>>, key: string): Readonly<Record<string, Failure>> {
	if (!(key in m)) return m;
	const next = { ...m };
	delete next[key];
	return next;
}

function withoutKey<T>(m: ReadonlyMap<string, T>, key: string): ReadonlyMap<string, T> {
	if (!m.has(key)) return m;
	const next = new Map(m);
	next.delete(key);
	return next;
}

export function useAct({ failed, unreachable, inPlace = false }: ActOptions) {
	const explainRef = useExplain();
	const [inflight, setInflight] = useState<ReadonlySet<string>>(new Set());
	const [failures, setFailures] = useState<Readonly<Record<string, Failure>>>({});
	const [pressed, setPressed] = useState<ReadonlyMap<string, unknown>>(() => new Map());
	// The guard is a ref: two presses in one frame come before the next render.
	const running = useRef<Set<string>>(new Set());
	// The newest press waiting behind the running one for a key.
	const waiting = useRef<Map<string, Press>>(new Map());
	// A key explicitly hidden is a closed dialog: a failure after closing goes to a snack.
	// A key never shown or hidden stays open, so a card with inPlace behaves as before.
	const hidden = useRef<Set<string>>(new Set());
	// A screen gone before its failure arrives cannot show it in place: it goes to a snack.
	const mounted = useRef(false);
	useEffect(() => {
		mounted.current = true;
		return () => { mounted.current = false; };
	}, []);
	/** show opens a dialog's key: its old reason is forgotten and failures stay in the dialog. */
	const show = (key: string) => {
		hidden.current.delete(key);
		setFailures((m) => without(m, key));
	};
	/** hide closes a dialog's key: a failure that comes later goes to a snack. */
	const hide = (key: string) => {
		hidden.current.add(key);
	};
	const acquire = (key: string) => {
		running.current.add(key);
		setInflight((s) => new Set([...s, key]));
	};
	const release = (key: string) => {
		running.current.delete(key);
		setInflight((s) => new Set([...s].filter((k) => k !== key)));
		setPressed((m) => withoutKey(m, key));
	};
	/** remember keeps the value pressed for a key shown until its last request and refresh settle. */
	const remember = (key: string, say?: LatestSay) => {
		if (say !== undefined && 'value' in say) setPressed((m) => new Map(m).set(key, say.value));
	};
	/** execute sends one request; a failure is said only when no newer press waits for the key. */
	const execute = async (key: string, fn: () => Promise<unknown>, say?: CallSay): Promise<boolean> => {
		const explainNow = explainRef.current;
		const words: Say = { failed: say?.failed ?? failed, unreachable, values: say?.values };
		if (inPlace) setFailures((m) => without(m, key));
		try {
			await fn();
			return true;
		} catch (e) {
			if (!waiting.current.has(key)) {
				const f = explainNow(e, words);
				if (inPlace && mounted.current && !hidden.current.has(key)) setFailures((m) => ({ ...m, [key]: f }));
				else snack({ text: f.text, icon: { own: 'warning' } });
			}
			return false;
		}
	};
	/** takeWaiting removes and returns the newest press waiting for a key. */
	const takeWaiting = (key: string): Press | undefined => {
		const press = waiting.current.get(key);
		if (press) waiting.current.delete(key);
		return press;
	};
	/** drain sends a press and then the newest waiting one until none waits. */
	const drain = async (key: string, first: Press): Promise<void> => {
		let press: Press | undefined = first;
		try {
			while (press) {
				const ok = await execute(key, press.fn, press.say);
				press.resolve(ok);
				press = takeWaiting(key);
			}
		} finally {
			release(key);
		}
	};
	/** handOver gives a waiting press the key when the request before it ended; true when it took over. */
	const handOver = (key: string): boolean => {
		const press = takeWaiting(key);
		if (!press) return false;
		void drain(key, press);
		return true;
	};
	/** run resolves to whether the request worked; a key already running sends nothing; say is this call's words. */
	const run = async (key: string, fn: () => Promise<unknown>, say?: CallSay): Promise<boolean> => {
		if (running.current.has(key)) return false;
		acquire(key);
		try {
			return await execute(key, fn, say);
		} finally {
			if (!handOver(key)) release(key);
		}
	};
	/** latest sends now when idle; otherwise it keeps only the newest press for when the request settles.
	 * say carries this call's words and the value its control shows until the key settles. */
	const latest = (key: string, fn: () => Promise<unknown>, say?: LatestSay): Promise<boolean> =>
		new Promise((resolve) => {
			remember(key, say);
			if (running.current.has(key)) {
				waiting.current.get(key)?.resolve(false);
				waiting.current.set(key, { fn, resolve, say });
				return;
			}
			acquire(key);
			void drain(key, { fn, resolve, say });
		});
	/** shown gives the value pressed for a key until its last request and refresh settle, else the saved one. */
	const shown = <T,>(key: string, saved: T): T => (pressed.has(key) ? (pressed.get(key) as T) : saved);
	return {
		run,
		latest,
		shown,
		show,
		hide,
		busy: (key: string) => inflight.has(key),
		failed: (key: string): Failure | null => failures[key] ?? null,
	};
}
export type Act = ReturnType<typeof useAct>;
