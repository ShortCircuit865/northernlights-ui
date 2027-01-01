// motion.ts: what makes motion.css cheap and alive (the one place JS drives motion).
// So far only the loops: one IntersectionObserver marks [data-live] elements as on screen (.is-live),
// so their loops run only while seen, and a hidden tab pauses them.

let observer: IntersectionObserver | undefined;

function watch(el: Element): void {
	observer ??= new IntersectionObserver((entries) => {
		for (const entry of entries) entry.target.classList.toggle('is-live', entry.isIntersecting);
	});
	observer.observe(el);
}

/** installSentience wires every loop the parts draw ([data-live]) now and later, once for the app.
 * It installs under less motion too: motion.css keeps the loops still, and turning the setting off starts them. */
export function installSentience(): void {
	if (typeof document === 'undefined') return;
	// A background tab pauses every loop (ambient.css), so nothing runs that nobody sees.
	const hidden = (): void => { document.documentElement.classList.toggle('is-hidden-tab', document.hidden); };
	document.addEventListener('visibilitychange', hidden);
	hidden();
	const seen = new WeakSet<Element>();
	const scan = (): void => {
		for (const el of document.querySelectorAll('[data-live]')) {
			if (seen.has(el)) continue;
			seen.add(el);
			watch(el);
		}
	};
	let pending = false;
	new MutationObserver(() => {
		if (pending) return;
		pending = true;
		requestAnimationFrame(() => {
			pending = false;
			scan();
		});
	}).observe(document.body, { childList: true, subtree: true });
	scan();
}
