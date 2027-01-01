/** @vitest-environment jsdom */
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { act, cleanup, render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Say } from '../provider/context.ts';
import { current, dismiss } from '../snacks/snacks.ts';
import { withProvider, type Explain } from '../test/provider.tsx';
import { useAct, type Act } from './useAct.ts';

const FAILED = 'homes.failed';
const UNREACHABLE = 'settings.maps.offline';
const PARTIAL = 'settings.people.couldNotChange';
const FAILED_TEXT = 'Could not load homes.';
const UNREACHABLE_TEXT = 'Maps are offline.';
const TEXTS: Record<string, string> = {
	[FAILED]: FAILED_TEXT,
	[UNREACHABLE]: UNREACHABLE_TEXT,
	[PARTIAL]: 'Could not change {name}.',
};

function fill(text: string, values?: Record<string, string>): string {
	if (!values) return text;
	return text.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

const testExplain: Explain = (error, say) => ({
	text: fill(TEXTS[say.failed] ?? say.failed, say.values),
	detail: error instanceof Error ? error.message : String(error),
});

function wrapperFor(explain: Explain) {
	return function Wrapper({ children }: { children: ReactNode }) {
		return withProvider(children, { explain });
	};
}

function deferred() {
	let resolve!: () => void;
	const promise = new Promise<void>((res) => { resolve = res; });
	return { promise, resolve };
}

const lastSnack = () => current().at(-1);
const Wrapper = wrapperFor(testExplain);
const StrictWrapper = ({ children }: { children: ReactNode }) => (
	<StrictMode><Wrapper>{children}</Wrapper></StrictMode>
);

afterEach(() => {
	cleanup();
	current().forEach((s) => dismiss(s.id));
});

describe('without a provider', () => {
	it('useAct throws the sentence', () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		try {
			expect(() => renderHook(() => useAct({ failed: FAILED }))).toThrow('northernlights-ui: wrap the app in <SharedProvider> with navigate, explain, words and home');
		} finally {
			log.mockRestore();
		}
	});
});

describe('useAct keys', () => {
	it('sends once when the same key is run twice in one tick', async () => {
		const d = deferred();
		const fn = vi.fn(() => d.promise);
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		const runs: Promise<boolean>[] = [];
		act(() => {
			runs.push(result.current.run('row', fn));
			runs.push(result.current.run('row', fn));
		});
		expect(fn).toHaveBeenCalledTimes(1);
		await act(async () => {
			d.resolve();
			await Promise.all(runs);
		});
		expect(await runs[0]).toBe(true);
		expect(await runs[1]).toBe(false);
		expect(result.current.busy('row')).toBe(false);
	});

	it('runs two different keys side by side', async () => {
		const a = deferred();
		const b = deferred();
		const fa = vi.fn(() => a.promise);
		const fb = vi.fn(() => b.promise);
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let ra!: Promise<boolean>;
		let rb!: Promise<boolean>;
		act(() => {
			ra = result.current.run('a', fa);
			rb = result.current.run('b', fb);
		});
		expect(fa).toHaveBeenCalledTimes(1);
		expect(fb).toHaveBeenCalledTimes(1);
		expect(result.current.busy('a')).toBe(true);
		expect(result.current.busy('b')).toBe(true);
		await act(async () => {
			a.resolve();
			await ra;
		});
		expect(result.current.busy('a')).toBe(false);
		expect(result.current.busy('b')).toBe(true);
		await act(async () => {
			b.resolve();
			await rb;
		});
		expect(await ra).toBe(true);
		expect(await rb).toBe(true);
		expect(result.current.busy('b')).toBe(false);
	});
});

describe('useAct latest', () => {
	it('sends the first press, then only the last one while it runs', async () => {
		const first = deferred();
		const calls: string[] = [];
		const on1 = vi.fn(() => { calls.push('on1'); return first.promise; });
		const off = vi.fn(() => { calls.push('off'); return Promise.resolve(); });
		const on2 = vi.fn(() => { calls.push('on2'); return Promise.resolve(); });
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let p1!: Promise<boolean>;
		let p2!: Promise<boolean>;
		let p3!: Promise<boolean>;
		act(() => {
			p1 = result.current.latest('terrain', on1);
			p2 = result.current.latest('terrain', off);
			p3 = result.current.latest('terrain', on2);
		});
		expect(on1).toHaveBeenCalledTimes(1);
		expect(off).not.toHaveBeenCalled();
		expect(on2).not.toHaveBeenCalled();
		expect(result.current.busy('terrain')).toBe(true);
		await act(async () => {
			first.resolve();
			await Promise.all([p1, p2, p3]);
		});
		expect(calls).toEqual(['on1', 'on2']);
		expect(await p1).toBe(true);
		expect(await p2).toBe(false);
		expect(await p3).toBe(true);
		expect(result.current.busy('terrain')).toBe(false);
	});

	it('says nothing about a failed press when a newer one waits, and sends the newer', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const first = vi.fn(() => pending);
		const newer = vi.fn(() => Promise.resolve());
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let p1!: Promise<boolean>;
		let p2!: Promise<boolean>;
		act(() => {
			p1 = result.current.latest('terrain', first);
			p2 = result.current.latest('terrain', newer);
		});
		await act(async () => {
			reject(new Error('no'));
			await Promise.all([p1, p2]);
		});
		expect(current()).toHaveLength(0);
		expect(newer).toHaveBeenCalledTimes(1);
		expect(await p1).toBe(false);
		expect(await p2).toBe(true);
		expect(result.current.busy('terrain')).toBe(false);
	});

	it('says the last failure once', async () => {
		const first = deferred();
		const newer = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let p1!: Promise<boolean>;
		let p2!: Promise<boolean>;
		act(() => {
			p1 = result.current.latest('terrain', () => first.promise);
			p2 = result.current.latest('terrain', newer);
		});
		await act(async () => {
			first.resolve();
			await Promise.all([p1, p2]);
		});
		expect(newer).toHaveBeenCalledTimes(1);
		expect(current()).toHaveLength(1);
		expect(lastSnack()?.text).toBe(FAILED_TEXT);
		expect(result.current.busy('terrain')).toBe(false);
	});

	it('sends a press waiting behind run when run ends, in order', async () => {
		const first = deferred();
		const calls: string[] = [];
		const runFn = vi.fn(() => { calls.push('run'); return first.promise; });
		const press = vi.fn(() => { calls.push('press'); return Promise.resolve(); });
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let ran!: Promise<boolean>;
		let pressed!: Promise<boolean>;
		act(() => {
			ran = result.current.run('key', runFn);
			pressed = result.current.latest('key', press);
		});
		expect(calls).toEqual(['run']);
		await act(async () => {
			first.resolve();
			await ran;
		});
		expect(press).toHaveBeenCalledTimes(1);
		await act(async () => {
			await pressed;
		});
		expect(calls).toEqual(['run', 'press']);
		expect(await ran).toBe(true);
		expect(await pressed).toBe(true);
		expect(result.current.busy('key')).toBe(false);
	});

	it('keeps the pressed value shown until the key settles, then the saved one', async () => {
		const d = deferred();
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let p!: Promise<boolean>;
		act(() => {
			p = result.current.latest('cap', () => d.promise, { value: 2500 });
		});
		expect(result.current.shown('cap', 500)).toBe(2500);
		await act(async () => {
			d.resolve();
			await p;
		});
		expect(result.current.shown('cap', 500)).toBe(500);
	});

	it('shows the saved value again after a refused press', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		let p!: Promise<boolean>;
		act(() => {
			p = result.current.latest('weather', () => pending, { value: true });
		});
		expect(result.current.shown('weather', false)).toBe(true);
		await act(async () => {
			reject(new Error('no'));
			await p;
		});
		expect(result.current.shown('weather', false)).toBe(false);
	});

	it('takes a call’s own words', async () => {
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: Wrapper });
		await act(async () => {
			await result.current.latest('row', () => Promise.reject(new Error('no')), { failed: UNREACHABLE });
		});
		expect(lastSnack()?.text).toBe(UNREACHABLE_TEXT);
	});

	it('takes values alone for the call’s words', async () => {
		const { result } = renderHook(() => useAct({ failed: PARTIAL }), { wrapper: Wrapper });
		await act(async () => {
			await result.current.latest('row', () => Promise.reject(new Error('no')), { values: { name: 'ann' } });
		});
		expect(lastSnack()?.text).toBe('Could not change ann.');
	});
});

describe('what a failure says', () => {
	it('passes the error and its words to explain, and uses its words for the snack', async () => {
		const calls: { error: unknown; say: Say }[] = [];
		const explain: Explain = (error, say) => { calls.push({ error, say }); return testExplain(error, say); };
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: wrapperFor(explain) });
		const thrown = new Error('server said no');
		let ok = true;
		await act(async () => {
			ok = await result.current.run('row', () => Promise.reject(thrown));
		});
		expect(ok).toBe(false);
		expect(calls).toHaveLength(1);
		expect(calls[0]?.error).toBe(thrown);
		expect(calls[0]?.say.failed).toBe(FAILED);
		expect(calls[0]?.say.values).toBeUndefined();
		expect(calls[0]?.say.unreachable).toBeUndefined();
		expect(lastSnack()?.text).toBe(FAILED_TEXT);
		expect(lastSnack()?.icon).toEqual({ own: 'warning' });
		expect(result.current.busy('row')).toBe(false);
	});

	it('gives a text for an error of an unknown kind', async () => {
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		await act(async () => {
			expect(await result.current.run('row', () => Promise.reject('boom'))).toBe(false);
		});
		expect(result.current.failed('row')).toEqual({ text: FAILED_TEXT, detail: 'boom' });
	});

	it('gives explain the sent values', async () => {
		const calls: { error: unknown; say: Say }[] = [];
		const explain: Explain = (error, say) => { calls.push({ error, say }); return testExplain(error, say); };
		const { result } = renderHook(() => useAct({ failed: FAILED }), { wrapper: wrapperFor(explain) });
		await act(async () => {
			await result.current.latest('row', () => Promise.reject(new Error('no')), { failed: PARTIAL, values: { name: 'ann' } });
		});
		expect(calls).toHaveLength(1);
		expect(calls[0]?.say.failed).toBe(PARTIAL);
		expect(calls[0]?.say.values).toEqual({ name: 'ann' });
		expect(lastSnack()?.text).toBe('Could not change ann.');
	});

	it('passes unreachable in the say for the app’s 502 rule', async () => {
		const calls: { error: unknown; say: Say }[] = [];
		const explain: Explain = (error, say) => { calls.push({ error, say }); return testExplain(error, say); };
		const { result } = renderHook(() => useAct({ failed: FAILED, unreachable: UNREACHABLE }), { wrapper: wrapperFor(explain) });
		await act(async () => {
			expect(await result.current.run('row', () => Promise.reject(new Error('geo: map host')))).toBe(false);
		});
		expect(calls).toHaveLength(1);
		expect(calls[0]?.say.unreachable).toBe(UNREACHABLE);
		expect(calls[0]?.say.failed).toBe(FAILED);
	});

	it('a new provider explain while a press runs neither resends nor changes its failure', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const send = vi.fn(() => pending);
		const first: Explain = () => ({ text: 'first words' });
		const second: Explain = () => ({ text: 'second words' });
		let api!: Act;
		function Probe() {
			api = useAct({ failed: FAILED });
			return null;
		}
		const { rerender } = render(
			withProvider(<Probe />, { explain: first }),
		);
		let running!: Promise<boolean>;
		act(() => { running = api.run('row', send); });
		expect(api.busy('row')).toBe(true);
		rerender(
			withProvider(<Probe />, { explain: second }),
		);
		expect(api.busy('row')).toBe(true);
		await act(async () => {
			reject(new Error('no'));
			await running;
		});
		expect(send).toHaveBeenCalledTimes(1);
		expect(api.busy('row')).toBe(false);
		expect(lastSnack()?.text).toBe('first words');
	});
});

describe('inPlace', () => {
	it('shows the failure on the card, puts no snack up, and clears on the next run', async () => {
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		await act(async () => {
			expect(await result.current.run('row', () => Promise.reject(new Error('no')))).toBe(false);
		});
		expect(current()).toHaveLength(0);
		expect(result.current.failed('row')).toEqual({ text: FAILED_TEXT, detail: 'no' });
		const d = deferred();
		let again!: Promise<boolean>;
		act(() => {
			again = result.current.run('row', () => d.promise);
		});
		expect(result.current.failed('row')).toBeNull();
		expect(result.current.busy('row')).toBe(true);
		await act(async () => {
			d.resolve();
			await again;
		});
		expect(await again).toBe(true);
		expect(result.current.failed('row')).toBeNull();
		expect(result.current.busy('row')).toBe(false);
	});
});

describe('inPlace after the screen is gone', () => {
	it('sends a failure to a snack when the screen was unmounted while it ran', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const { result, unmount } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		const run = result.current.run;
		let running!: Promise<boolean>;
		act(() => { running = run('row', () => pending); });
		unmount();
		await act(async () => {
			reject(new Error('no'));
			await running;
		});
		expect(current()).toHaveLength(1);
		expect(lastSnack()?.text).toBe(FAILED_TEXT);
	});

	it('keeps the reason in place while mounted under StrictMode', async () => {
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: StrictWrapper });
		await act(async () => {
			expect(await result.current.run('row', () => Promise.reject(new Error('no')))).toBe(false);
		});
		expect(current()).toHaveLength(0);
		expect(result.current.failed('row')).toEqual({ text: FAILED_TEXT, detail: 'no' });
	});
});

describe('a dialog that shows and hides its key', () => {
	it('show forgets the old reason', async () => {
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		await act(async () => {
			expect(await result.current.run('dlg', () => Promise.reject(new Error('no')))).toBe(false);
		});
		expect(result.current.failed('dlg')).not.toBeNull();
		act(() => result.current.show('dlg'));
		expect(result.current.failed('dlg')).toBeNull();
	});

	it('hide sends a later failure to a snack', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		let running!: Promise<boolean>;
		act(() => {
			result.current.show('dlg');
			running = result.current.run('dlg', () => pending);
		});
		act(() => result.current.hide('dlg'));
		await act(async () => {
			reject(new Error('no'));
			await running;
		});
		expect(result.current.failed('dlg')).toBeNull();
		expect(lastSnack()?.text).toBe(FAILED_TEXT);
	});

	it('a dialog shown again while its first request runs sends nothing', async () => {
		const d = deferred();
		const fn = vi.fn(() => d.promise);
		const { result } = renderHook(() => useAct({ failed: FAILED, inPlace: true }), { wrapper: Wrapper });
		let running!: Promise<boolean>;
		act(() => {
			result.current.show('dlg');
			running = result.current.run('dlg', fn);
		});
		act(() => result.current.show('dlg'));
		let again!: Promise<boolean>;
		act(() => {
			again = result.current.run('dlg', fn);
		});
		expect(fn).toHaveBeenCalledTimes(1);
		expect(result.current.busy('dlg')).toBe(true);
		await act(async () => {
			d.resolve();
			await running;
		});
		expect(await again).toBe(false);
		expect(result.current.busy('dlg')).toBe(false);
	});
});
