/** @vitest-environment jsdom */
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Failure, Say } from '../provider/context.ts';
import { current, dismiss } from '../snacks/snacks.ts';
import { withProvider } from '../test/provider.tsx';
import { useAttempt } from './attempt.ts';
import { useAct } from './useAct.ts';

const FAILED = 'homes.failed';
const FAILED_TEXT = 'Could not load homes.';
const TEXTS: Record<string, string> = { [FAILED]: FAILED_TEXT };

function testExplain(error: unknown, say: Say): Failure {
	return { text: TEXTS[say.failed] ?? say.failed, detail: error instanceof Error ? error.message : String(error) };
}

function useBoth() {
	const act = useAct({ failed: FAILED });
	const { attempt, attemptOn } = useAttempt();
	return { act, attempt, attemptOn };
}

const wrapper = ({ children }: { children: ReactNode }) => withProvider(children, { explain: testExplain });

afterEach(() => {
	cleanup();
	current().forEach((s) => dismiss(s.id));
});

describe('attemptOn', () => {
	it('gives back the Failure without a snack, and the key is busy meanwhile and free after', async () => {
		let reject!: (e: unknown) => void;
		const pending = new Promise<void>((_, rej) => { reject = rej; });
		const { result } = renderHook(useBoth, { wrapper });
		let answer!: Promise<Failure | null>;
		act(() => {
			answer = result.current.attemptOn(result.current.act, 'kind', () => pending, { failed: FAILED });
		});
		expect(result.current.act.busy('kind')).toBe(true);
		let got: Failure | null = null;
		await act(async () => {
			reject(new Error('server said no'));
			got = await answer;
		});
		expect(got).toEqual({ text: FAILED_TEXT, detail: 'server said no' });
		expect(current()).toHaveLength(0);
		expect(result.current.act.busy('kind')).toBe(false);
	});

	it('gives a Failure and sends nothing when its key is already running', async () => {
		let release: () => void = () => {};
		const pending = new Promise<void>((r) => { release = r; });
		const { result } = renderHook(useBoth, { wrapper });
		let first!: Promise<Failure | null>;
		act(() => {
			first = result.current.attemptOn(result.current.act, 'kind', () => pending, { failed: FAILED });
		});
		const send = vi.fn(() => Promise.resolve());
		let second!: Failure | null;
		await act(async () => {
			second = await result.current.attemptOn(result.current.act, 'kind', send, { failed: FAILED });
		});
		expect(send).not.toHaveBeenCalled();
		expect(second).toEqual({ text: FAILED_TEXT, detail: 'already running' });
		await act(async () => {
			release();
			await first;
		});
	});

	it('gives null when it worked', async () => {
		const { result } = renderHook(useBoth, { wrapper });
		const send = vi.fn(() => Promise.resolve());
		let answer!: Promise<Failure | null>;
		await act(async () => {
			answer = result.current.attemptOn(result.current.act, 'rename', send, { failed: FAILED });
			await answer;
		});
		expect(await answer).toBeNull();
		expect(send).toHaveBeenCalledOnce();
		expect(result.current.act.busy('rename')).toBe(false);
	});
});

describe('attempt', () => {
	it('answers a Failure without a snack or a key', async () => {
		const { result } = renderHook(useBoth, { wrapper });
		const send = vi.fn(() => Promise.reject(new Error('no')));
		let got: Failure | null = null;
		await act(async () => {
			got = await result.current.attempt(send, { failed: FAILED });
		});
		expect(got).toEqual({ text: FAILED_TEXT, detail: 'no' });
		expect(send).toHaveBeenCalledOnce();
		expect(current()).toHaveLength(0);
	});
});
