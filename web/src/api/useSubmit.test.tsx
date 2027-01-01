/** @vitest-environment jsdom */
import { StrictMode, useState, type ReactNode } from 'react';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Problem } from '../callout/Callout.tsx';
import { FieldGroup } from '../field/Field.tsx';
import { TextField } from '../field/TextField.tsx';
import type { Failure, Say } from '../provider/context.ts';
import type { WordKey } from '../provider/SharedProvider.tsx';
import { current, dismiss } from '../snacks/snacks.ts';
import { renderWith, WORDS, type Explain } from '../test/provider.tsx';
import { missing, useSubmit, type Fault } from './useSubmit.ts';

type Values = { name: string; password: string };

const SENTENCES: Record<string, string> = {
	'auth.somethingWentWrong': 'Something went wrong.',
	'settings.people.couldNotChange': 'Could not change {name}.',
	'errors.user_exists': 'That name is already taken.',
	'errors.password_weak': 'That password is too weak.',
	'errors.nick_taken': 'That nickname is taken.',
	'errors.when_taken': 'That time is taken.',
};

function fill(template: string, values?: Record<string, string>): string {
	return template.replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? '');
}

const t = (key: string, values?: Record<string, string>): string => fill(SENTENCES[key] ?? key, values);

type CodedError = Error & { code: string };
const coded = (code: string, message: string): CodedError => Object.assign(new Error(message), { code });

/** The app's explain in miniature: errors.<code> when it has a sentence, else the fallback filled from values. */
const explain: Explain = (error, say: Say): Failure => {
	const e = error as Partial<CodedError>;
	const code = typeof e.code === 'string' ? e.code : undefined;
	const key = code !== undefined && `errors.${code}` in SENTENCES ? `errors.${code}` : say.failed;
	return {
		text: t(key, say.values),
		detail: error instanceof Error ? error.message : String(error),
		...(code === undefined ? {} : { code }),
	};
};

const renderForm = (ui: ReactNode) => renderWith(ui, { explain });

interface FormProps {
	send: () => Promise<void>;
	fallback: WordKey;
	blame?: Partial<Record<string, { field: keyof Values }>>;
	words?: Partial<Record<string, string | ((sent: Values) => string)>>;
	vars?: (sent: Values) => Record<string, string>;
}

function Form({ send, fallback, blame, words, vars }: FormProps) {
	const [name, setName] = useState('');
	const [password, setPassword] = useState('');
	const form = useSubmit({ name, password }, { send, fallback, blame, words, vars });
	return (
		<form onSubmit={form.submit} noValidate>
			<TextField label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} error={form.error('name')} />
			<TextField label="Password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={form.error('password')} />
			<button type="submit">Send</button>
			<Problem f={form.failed} />
		</form>
	);
}

function QuestionForm({ send }: { send: () => Promise<void> }) {
	const [ask, setAsk] = useState(false);
	const [name, setName] = useState('robin');
	const form = useSubmit({ name }, {
		send: async () => {
			await send();
			setAsk(true);
		},
		fallback: 'auth.somethingWentWrong',
	});
	return (
		<form onSubmit={form.submit} noValidate>
			{ask && <p>Which one?</p>}
			<TextField label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} error={form.error('name')} />
			<button type="submit">Send</button>
			<Problem f={form.failed} />
		</form>
	);
}

function TimeForm({ send }: { send: () => Promise<void> }) {
	const [when, setWhen] = useState('');
	const [name, setName] = useState('');
	const form = useSubmit({ when, name }, {
		send,
		check: () => (name ? [] : [{ field: 'name' as const, text: 'Name needed' }]),
		fallback: 'auth.somethingWentWrong',
	});
	return (
		<form onSubmit={form.submit} noValidate>
			<TextField label="Time" name="when" type="time" value={when} onChange={(e) => setWhen(e.target.value)} error={form.error('when')} />
			<TextField label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} error={form.error('name')} />
			<button type="submit">Send</button>
			<Problem f={form.failed} />
		</form>
	);
}

function FoldForm({ send }: { send: () => Promise<void> }) {
	const [nick, setNick] = useState('');
	const form = useSubmit({ nick }, {
		send,
		blame: { nick_taken: { field: 'nick' } },
		fallback: 'auth.somethingWentWrong',
	});
	return (
		<form onSubmit={form.submit} noValidate>
			<details>
				<summary>More</summary>
				<TextField label="Nickname" name="nick" value={nick} onChange={(e) => setNick(e.target.value)} error={form.error('nick')} />
			</details>
			<button type="submit">Send</button>
			<Problem f={form.failed} />
		</form>
	);
}

function RadioForm({ send, check }: { send: () => Promise<void>; check?: () => Fault<'when'>[] }) {
	const [when, setWhen] = useState('');
	const form = useSubmit({ when }, {
		send,
		check,
		blame: { when_taken: { field: 'when' } },
		fallback: 'auth.somethingWentWrong',
	});
	return (
		<form onSubmit={form.submit} noValidate>
			<FieldGroup label="When" error={form.error('when')}>
				{(ids) => (
					<div role="radiogroup" aria-labelledby={ids.labelledBy} aria-describedby={ids.describedBy}>
						<input type="radio" name="when" value="morning" checked={when === 'morning'} onChange={() => setWhen('morning')} />
						<input type="radio" name="when" value="evening" checked={when === 'evening'} onChange={() => setWhen('evening')} />
					</div>
				)}
			</FieldGroup>
			<button type="submit">Send</button>
		</form>
	);
}

const box = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(box(label), { target: { value } });
const press = () => fireEvent.click(screen.getByRole('button', { name: 'Send' }));
const said = (input: HTMLInputElement) => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent ?? '';

function held() {
	let resolve!: () => void;
	let refuse!: (e: unknown) => void;
	const promise = new Promise<void>((res, rej) => { resolve = res; refuse = rej; });
	return {
		promise,
		refuse: (e: unknown) => act(async () => refuse(e)),
		resolve: () => act(async () => resolve()),
	};
}

afterEach(() => {
	cleanup();
	current().forEach((s) => dismiss(s.id));
});

describe('the form’s own words for a server code', () => {
	const code = 'user_exists';
	const sentName = 'robin';
	const sentPassword = 'maple-river-42';
	it.each([
		{ name: 'as text at a blamed field', blamed: true, word: 'That name is taken.' },
		{ name: 'as a function of what was sent at a blamed field', blamed: true, word: (sent: Values) => `That name is taken: ${sent.name} / ${sent.password}.` },
		{ name: 'as text for the form', blamed: false, word: 'That name is taken.' },
		{ name: 'as a function of what was sent for the form', blamed: false, word: (sent: Values) => `That name is taken: ${sent.name} / ${sent.password}.` },
	])('$name, winning over errors.user_exists', async ({ blamed, word }) => {
		const d = held();
		const expected = typeof word === 'function' ? word({ name: sentName, password: sentPassword }) : word;
		renderForm(
			<Form
				fallback="auth.somethingWentWrong"
				send={() => d.promise}
				blame={blamed ? { [code]: { field: 'name' } } : undefined}
				words={{ [code]: word }}
			/>,
		);
		type('Name', sentName);
		type('Password', sentPassword);
		press();
		if (blamed) type('Password', 'another-one'); // what was sent still names the field's error
		else type('Name', 'sam');
		await d.refuse(coded(code, 'raw server text'));
		expect(screen.queryByText(t('errors.user_exists'))).toBeNull();
		if (blamed) {
			expect(said(box('Name'))).toBe(expected);
			expect(screen.queryByRole('alert')).toBeNull();
		} else {
			expect(screen.getByRole('alert').textContent).toContain(expected);
			expect(box('Name').getAttribute('aria-invalid')).toBeNull();
			expect(box('Password').getAttribute('aria-invalid')).toBeNull();
		}
	});

	it('keeps the detail when the form’s own words replace explain’s sentence', async () => {
		const d = held();
		renderForm(<Form fallback="auth.somethingWentWrong" send={() => d.promise} words={{ [code]: 'That name is taken.' }} />);
		type('Name', sentName);
		press();
		await d.refuse(coded(code, 'raw server text'));
		expect(screen.getByRole('alert').textContent).toContain('That name is taken.');
		expect(screen.getByText('raw server text')).toBeTruthy();
	});

	it('an error without a code is the form’s, even with blame and own words for other codes', async () => {
		const d = held();
		renderForm(
			<Form fallback="auth.somethingWentWrong" send={() => d.promise} blame={{ [code]: { field: 'name' } }} words={{ [code]: 'That name is taken.' }} />,
		);
		type('Name', sentName);
		press();
		await d.refuse(new Error('network down'));
		expect(screen.getByRole('alert').textContent).toContain(t('auth.somethingWentWrong'));
		expect(box('Name').getAttribute('aria-invalid')).toBeNull();
		expect(said(box('Name'))).toBe('');
	});
});

describe('vars', () => {
	it('fills the fallback sentence from what was sent although the box changed since', async () => {
		const d = held();
		renderForm(
			<Form
				fallback="settings.people.couldNotChange"
				send={() => d.promise}
				vars={(sent) => ({ name: sent.name })}
			/>,
		);
		type('Name', 'robin');
		type('Password', 'maple-river-42');
		press();
		type('Name', 'sam');
		await d.refuse(coded('some_new_code', 'raw server text'));
		expect(screen.getByText(t('settings.people.couldNotChange', { name: 'robin' }))).toBeTruthy();
		expect(screen.getByText('raw server text')).toBeTruthy();
	});
});

describe('when the form is gone', () => {
	it('says a refusal in a snack, not on the unmounted form', async () => {
		const d = held();
		const view = renderForm(<Form fallback="auth.somethingWentWrong" send={() => d.promise} />);
		type('Name', 'robin');
		type('Password', 'maple-river-42');
		press();
		view.unmount();
		await d.refuse(coded('password_weak', 'weak'));
		expect(current()).toHaveLength(1);
		expect(current()[0]!.text).toBe(t('errors.password_weak'));
		expect(current()[0]!.icon).toEqual({ own: 'warning' });
	});

	it('says one snack under StrictMode', async () => {
		const d = held();
		const view = renderForm(<StrictMode><Form fallback="auth.somethingWentWrong" send={() => d.promise} /></StrictMode>);
		type('Name', 'robin');
		type('Password', 'maple-river-42');
		press();
		view.unmount();
		await d.refuse(coded('password_weak', 'weak'));
		expect(current()).toHaveLength(1);
		expect(current()[0]!.text).toBe(t('errors.password_weak'));
		expect(current()[0]!.icon).toEqual({ own: 'warning' });
	});

	it('puts no snack up while mounted', async () => {
		const d = held();
		renderForm(<Form fallback="auth.somethingWentWrong" send={() => d.promise} />);
		type('Name', 'robin');
		type('Password', 'maple-river-42');
		press();
		await d.refuse(coded('password_weak', 'weak'));
		expect(current()).toHaveLength(0);
		expect(screen.getByText(t('errors.password_weak'))).toBeTruthy();
	});
});

describe('a send that opens a question', () => {
	it('resolves as neither success nor failure, and the form can send again', async () => {
		const send = vi.fn(async () => undefined);
		renderForm(<QuestionForm send={send} />);
		await act(async () => press());
		expect(send).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Which one?')).toBeTruthy();
		expect(screen.queryByRole('alert')).toBeNull();
		expect(box('Name').getAttribute('aria-invalid')).toBeNull();
		expect((screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(false);
		await act(async () => press());
		expect(send).toHaveBeenCalledTimes(2);
	});
});

describe('an unfinished box (badInput)', () => {
	it('is refused before the form’s own check, focuses it, and the error leaves when the box is cleared', async () => {
		const send = vi.fn(async () => undefined);
		renderForm(<TimeForm send={send} />);
		const time = box('Time');
		Object.defineProperty(time, 'validity', { configurable: true, value: { badInput: true } });
		press();
		expect(send).not.toHaveBeenCalled();
		expect(said(time)).toBe(WORDS.unfinished);
		expect(time.getAttribute('aria-invalid')).toBe('true');
		expect(said(box('Name'))).toBe('Name needed');
		expect(document.activeElement).toBe(time);
		Object.defineProperty(time, 'validity', { configurable: true, value: { badInput: false } });
		fireEvent.input(time, { target: { value: '' } });
		await waitFor(() => expect(said(time)).toBe(''));
		expect(time.getAttribute('aria-invalid')).toBeNull();
	});
});

describe('a box at fault inside a closed fold-out', () => {
	it('opens the fold-out and focuses the box', async () => {
		const d = held();
		const { container } = renderForm(<FoldForm send={() => d.promise} />);
		const fold = container.querySelector('details')!;
		expect(fold.open).toBe(false);
		press();
		await d.refuse(coded('nick_taken', 'taken'));
		expect(fold.open).toBe(true);
		const nick = box('Nickname');
		await waitFor(() => expect(document.activeElement).toBe(nick));
		expect(said(nick)).toBe(t('errors.nick_taken'));
	});
});

describe('a fault on a group of radios (same name)', () => {
	it('a server code blamed on the group focuses its checked radio and keeps the form', async () => {
		const d = held();
		renderForm(<RadioForm send={() => d.promise} />);
		const radios = screen.getAllByRole<HTMLInputElement>('radio');
		fireEvent.click(radios[1]!);
		expect(radios[1]!.checked).toBe(true);
		press();
		await d.refuse(coded('when_taken', 'taken'));
		expect(screen.getByText(t('errors.when_taken'))).toBeTruthy();
		await waitFor(() => expect(document.activeElement).toBe(radios[1]));
		expect(radios[1]!.checked).toBe(true);
		expect(screen.getByRole('button', { name: 'Send' })).toBeTruthy();
	});

	it('a check fault on the group focuses the first radio', () => {
		const send = vi.fn(async () => undefined);
		renderForm(<RadioForm send={send} check={() => missing('when', '', 'Pick a time')} />);
		press();
		expect(send).not.toHaveBeenCalled();
		expect(screen.getByText('Pick a time')).toBeTruthy();
		expect(document.activeElement).toBe(screen.getAllByRole('radio')[0]);
	});
});

describe('a send that throws at once', () => {
	it('is the form’s failure and the next press sends', async () => {
		const second = vi.fn(async () => undefined);
		let calls = 0;
		const send = (): Promise<void> => {
			calls += 1;
			if (calls === 1) throw new Error('sync');
			return second();
		};
		renderForm(<Form fallback="auth.somethingWentWrong" send={send} />);
		press();
		expect((await screen.findByRole('alert')).textContent).toContain(t('auth.somethingWentWrong'));
		expect(screen.getByText('sync')).toBeTruthy();
		press();
		await waitFor(() => expect(second).toHaveBeenCalledOnce());
		expect(screen.queryByRole('alert')).toBeNull();
	});
});

describe('a server code that is an Object name', () => {
	it('blames nothing with the default blame and says the failure as the form’s', async () => {
		const d = held();
		renderForm(<Form fallback="auth.somethingWentWrong" send={() => d.promise} />);
		press();
		await d.refuse(coded('constructor', 'raw server text'));
		expect(screen.getByRole('alert').textContent).toContain(t('auth.somethingWentWrong'));
	});

	it('keeps explain’s sentence when the form’s words have no own entry for it', async () => {
		const d = held();
		renderForm(<Form fallback="auth.somethingWentWrong" send={() => d.promise} words={{ user_exists: 'That name is taken.' }} />);
		press();
		await d.refuse(coded('constructor', 'raw server text'));
		expect(screen.getByRole('alert').textContent).toContain(t('auth.somethingWentWrong'));
	});
});
