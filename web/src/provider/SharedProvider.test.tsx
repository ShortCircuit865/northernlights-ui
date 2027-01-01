/** @vitest-environment jsdom */
import { cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HOME, WORDS, explain } from '../test/provider.tsx';
import { SharedProvider, type WordKey } from './SharedProvider.tsx';
import { SharedContext, useShared } from './context.ts';

afterEach(cleanup);

describe('SharedProvider', () => {
	it('hands the parts navigate, explain, words and home', () => {
		const navigate = () => undefined;
		const wrapper = ({ children }: { children: ReactNode }) => (
			<SharedProvider navigate={navigate} explain={explain} words={WORDS} home={HOME}>{children}</SharedProvider>
		);
		const { result } = renderHook(() => useShared(), { wrapper });
		expect(result.current.navigate).toBe(navigate);
		expect(result.current.explain).toBe(explain);
		expect(result.current.words).toBe(WORDS);
		expect(result.current.home).toBe(HOME);
	});

	it('useShared without a provider throws the sentence', () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		try {
			expect(() => renderHook(() => useShared())).toThrow('northernlights-ui: wrap the app in <SharedProvider> with navigate, explain, words and home');
		} finally {
			log.mockRestore();
		}
	});

	it('names all four values when only home is missing', () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const wrapper = ({ children }: { children: ReactNode }) => (
			<SharedContext value={{ navigate: () => undefined, explain, words: WORDS }}>{children}</SharedContext>
		);
		try {
			expect(() => renderHook(() => useShared(), { wrapper })).toThrow('northernlights-ui: wrap the app in <SharedProvider> with navigate, explain, words and home');
		} finally {
			log.mockRestore();
		}
	});

	it('requires navigate, explain, words and home, and every word', () => {
		const refused = () => [
			// @ts-expect-error navigate is required
			<SharedProvider key="navigate" explain={explain} words={WORDS} home={HOME}><span /></SharedProvider>,
			// @ts-expect-error explain is required
			<SharedProvider key="explain" navigate={() => undefined} words={WORDS} home={HOME}><span /></SharedProvider>,
			// @ts-expect-error words is required
			<SharedProvider key="words" navigate={() => undefined} explain={explain} home={HOME}><span /></SharedProvider>,
			// @ts-expect-error home is required
			<SharedProvider key="home" navigate={() => undefined} explain={explain} words={WORDS}><span /></SharedProvider>,
			// @ts-expect-error every word is required
			<SharedProvider key="partial" navigate={() => undefined} explain={explain} home={HOME} words={{ close: 'Close' }}><span /></SharedProvider>,
		];
		expect(refused()).toBeTruthy();
	});

	it('WordKey is string until an app narrows AppKeys', () => {
		const key: WordKey = 'any word';
		expect(key).toBe('any word');
	});
});
