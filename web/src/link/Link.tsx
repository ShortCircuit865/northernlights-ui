// Link: an in-app link. A plain click navigates without a reload; a click with
// a modifier key, a middle click or a target keeps the browser's own behaviour
// (open in a new tab), which a bare preventDefault handler would break. With no
// SharedProvider around it, it is a plain link.
import { use, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { SharedContext } from '../provider/context.ts';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
	to: string;
	/** A click that navigates also stops propagating: for a link inside something that reacts to clicks itself. */
	stop?: boolean;
};

export function Link({ to, stop, onClick, target, ...rest }: Props) {
	const { navigate } = use(SharedContext);
	const click = (e: MouseEvent<HTMLAnchorElement>) => {
		onClick?.(e);
		if (!navigate || e.defaultPrevented || target || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		if (stop) e.stopPropagation();
		navigate(to);
	};
	return <a {...rest} href={to} target={target} onClick={click} />;
}
