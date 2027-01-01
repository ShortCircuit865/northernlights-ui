// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installSentience } from './motion.ts';

describe('installSentience under less motion', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.unstubAllGlobals();
	});

	it('still watches a live element added later', async () => {
		vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => undefined, removeEventListener: () => undefined }));
		const observed = new Set<Element>();
		vi.stubGlobal('IntersectionObserver', class {
			observe(el: Element) { observed.add(el); }
			unobserve(el: Element) { observed.delete(el); }
			disconnect() {}
		});
		vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 1; });
		installSentience();
		const live = document.createElement('div');
		live.setAttribute('data-live', '');
		document.body.append(live);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(observed.has(live)).toBe(true);
	});
});
