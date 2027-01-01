// useSubmit: sending a form. One send at a time; what is wrong is said at the field it is about, and only
// while that field still holds what was sent; anything else (no connection, a server fault) is the form's.
// A box the browser holds unfinished (half a date or time: badInput) is refused before anything else, and that
// error leaves when the box is cleared, since its value stays empty. Focus goes to the first field at fault,
// and back where it was when the send took it away. A send that resolves is success as far as the form knows:
// a server that answers with a question (the page sets its state and returns) is neither success nor failure,
// and the form may send again at once. A form that is gone when the server refuses still speaks, through a snack.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useExplain, useShared, type Failure, type Shared } from '../provider/context.ts';
import type { WordKey } from '../provider/SharedProvider.tsx';
import { snack } from '../snacks/snacks.ts';

/** A field's error; `read` names the fields it was worked out from, when it is more than its own. */
export interface Fault<F extends string> {
	field: F;
	text: string;
	read?: F[];
}

/** A fault from the box itself (unfinished date or time), kept with the element so it can leave when cleared. */
interface BoxFault<F extends string> extends Fault<F> {
	box: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
}

type FaultAt<F extends string> = Fault<F> & { box?: BoxFault<F>['box'] };

/** A field's error when it holds nothing. */
export const missing = <F extends string>(field: F, value: string, text: string): Fault<F>[] => (value ? [] : [{ field, text }]);

/** The form's own words for a server code, as text or from what was sent. */
export type OwnWords<V> = Partial<Record<string, string | ((sent: V) => string)>>;

/** The names of the values' fields; each is also the `name` of its box. */
type Name<V> = keyof V & string;

interface Answer<V> {
	faults: FaultAt<Name<V>>[];
	failed: Failure | null;
	sent: V;
}

/** own looks a key up only when the record holds it itself, never an inherited Object name. */
function own<T>(record: Partial<Record<string, T>> | undefined, key: string): T | undefined {
	return record !== undefined && Object.hasOwn(record, key) ? record[key] : undefined;
}

/** boxOf: the element a field name names in the form; for a group of radios, its checked radio, else the first. */
function boxOf(form: HTMLFormElement, name: string): HTMLElement | null {
	const item = form.elements.namedItem(name);
	if (item === null) return null;
	if (item instanceof Element) return item as HTMLElement;
	for (const box of Array.from(item)) if (box.checked) return box;
	return item[0] ?? null;
}

/** Focus the first box at fault, after opening every fold-out with a fault in it: nothing wrong stays
 *  hidden, and a box in a closed <details> cannot take focus. */
function goToFaults(form: HTMLFormElement, faults: { field: string }[]): void {
	const boxes = faults.map((f) => boxOf(form, f.field));
	for (const box of boxes) {
		const fold = box?.closest('details');
		if (fold) fold.open = true;
	}
	boxes[0]?.focus();
}

/** Every named element of the form whose value the browser holds unfinished (a half-typed date or time). */
function unfinished<F extends string>(form: HTMLFormElement, text: string): BoxFault<F>[] {
	const out: BoxFault<F>[] = [];
	for (const el of Array.from(form.elements)) {
		if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) continue;
		if (!el.name || !el.validity.badInput) continue;
		out.push({ field: el.name as F, text, box: el });
	}
	return out;
}

export function useSubmit<V extends object>(values: V, { send, check, blame = {}, fallback, words, vars }: {
	send: () => Promise<void>;
	/** What can be told without the server; any fault stops the send. */
	check?: () => Fault<NoInfer<Name<V>>>[];
	/** Which field a server error code is about. */
	blame?: Partial<Record<string, { field: NoInfer<Name<V>>; read?: NoInfer<Name<V>>[] }>>;
	fallback: WordKey;
	/** The form's own words for a server code; they win over explain's sentence. */
	words?: OwnWords<V>;
	/** Values for the fallback sentence, from what was sent. */
	vars?: (sent: V) => Record<string, string>;
}) {
	const { words: sharedWords } = useShared();
	const explainRef = useExplain();
	const [answer, setAnswer] = useState<Answer<V> | null>(null);
	const [busy, setBusy] = useState(false);
	const sending = useRef(false);
	/** Where focus was when the send in flight began. */
	const from = useRef<{ form: HTMLFormElement; at: Element | null } | null>(null);
	/** A form gone before its refusal arrives says it in a snack instead. */
	const mounted = useRef(false);
	/** Listeners that drop an unfinished-box fault when its box changes. */
	const watches = useRef<(() => void)[]>([]);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			for (const off of watches.current) off();
			watches.current = [];
		};
	}, []);

	/** refuse words a failed send: explain's Failure, with the form's own words for its code when it
	 *  has one; the detail stays the raw message. */
	const refuse = (explainNow: Shared['explain'], x: unknown, sent: V): Failure => {
		const f = explainNow(x, { failed: fallback, values: vars?.(sent) });
		if (f.code === undefined) return f;
		const word = own(words, f.code);
		return word === undefined ? f : { ...f, text: typeof word === 'function' ? word(sent) : word };
	};

	const submit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (sending.current) return;
		const form = e.currentTarget;
		for (const off of watches.current) off();
		watches.current = [];
		const sent = { ...values };
		const faults: FaultAt<Name<V>>[] = [...unfinished<Name<V>>(form, sharedWords.unfinished), ...(check?.() ?? [])];
		for (const f of faults) {
			if (!f.box) continue;
			const el = f.box;
			const onInput = () => {
				if (el.validity.badInput) return;
				el.removeEventListener('input', onInput);
				setAnswer((a) => (a ? { ...a, faults: a.faults.filter((x) => x.box !== el) } : a));
			};
			el.addEventListener('input', onInput);
			watches.current.push(() => el.removeEventListener('input', onInput));
		}
		setAnswer({ faults, failed: null, sent });
		if (faults.length) return goToFaults(form, faults);
		from.current = { form, at: document.activeElement };
		sending.current = true;
		setBusy(true);
		const explainNow = explainRef.current;
		const run = async () => send();
		run().catch((x: unknown) => {
			const f = refuse(explainNow, x, sent);
			if (!mounted.current) {
				snack({ text: f.text, icon: { own: 'warning' } });
				return;
			}
			const at = f.code === undefined ? undefined : own(blame, f.code);
			setAnswer(at ? { faults: [{ ...at, text: f.text }], failed: null, sent } : { faults: [], failed: f, sent });
		}).finally(() => {
			sending.current = false;
			setBusy(false);
		});
	};

	const error = (field: Name<V>): string | undefined => {
		const fault = answer?.faults.find((f) => f.field === field);
		if (!fault) return undefined;
		if (fault.box) return fault.box.validity.badInput ? fault.text : undefined;
		return (fault.read ?? [field]).every((k) => values[k] === answer!.sent[k]) ? fault.text : undefined;
	};

	// After the answer: to the field at fault, unless the person has moved to another control.
	useEffect(() => {
		const was = from.current;
		if (busy || !was || !answer) return;
		from.current = null;
		const now = document.activeElement;
		if (now !== was.at && now !== document.body) return;
		const faults = answer.faults.filter((f) => error(f.field));
		if (faults.length) goToFaults(was.form, faults);
		else if (now === document.body) (was.at as HTMLElement | null)?.focus();
	}, [busy, answer]);

	return { submit, busy, error, failed: answer?.failed ?? null };
}
