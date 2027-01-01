// fakeDialog stands in for jsdom's missing HTMLDialogElement methods. As in a browser (the HTML standard),
// showModal and show open the dialog, close() closes only an open dialog, sending one close event for it,
// and a modal dialog remembers the element focused before it opened and focuses it again when it closes.
const openers = new WeakMap<HTMLDialogElement, HTMLElement>();

export function fakeDialog(): void {
	HTMLDialogElement.prototype.showModal = function showModal() {
		const at = document.activeElement;
		if (at instanceof HTMLElement) openers.set(this, at);
		this.open = true;
	};
	HTMLDialogElement.prototype.show = function show() {
		this.open = true;
	};
	HTMLDialogElement.prototype.close = function close() {
		if (!this.open) return;
		this.open = false;
		this.dispatchEvent(new Event('close'));
		const opener = openers.get(this);
		openers.delete(this);
		if (opener?.isConnected) opener.focus();
	};
}
