// findBy and waitFor default to 1 s, which a busy machine can exceed with nothing wrong.
// Plain node test files have no document and skip the Testing Library import altogether.
const ASYNC_UTIL_TIMEOUT_MS = 5000;

if (typeof document !== 'undefined') {
	const { configure } = await import('@testing-library/dom');
	configure({ asyncUtilTimeout: ASYNC_UTIL_TIMEOUT_MS });
}

export {};
