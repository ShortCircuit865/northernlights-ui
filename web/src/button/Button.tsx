// Button: the one button (or in-app or plain link). It writes the btn classes, which an app's own sheets may also
// place (a button in a message or a bar). A ref, popoverTarget and other element attributes pass straight through.
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Mark, type PartIcon } from '../icon/Mark.tsx';
import { Link } from '../link/Link.tsx';
import type { Size } from '../size.ts';
import './Button.css';

export type ButtonLook = 'gray' | 'filled' | 'tonal' | 'quiet' | 'danger' | 'danger-filled';
interface ButtonStyle {
	look?: ButtonLook;
	size?: Size;
	float?: boolean;
	className?: string;
}

interface WithWords extends ButtonStyle {
	children: Exclude<ReactNode, boolean | null | undefined>;
	icon?: PartIcon;
}

type FloatLook = Exclude<ButtonLook, 'filled' | 'danger-filled'>; // a floating icon has the raised ground, not the look's fill

type IconOnly = Omit<ButtonStyle, 'look' | 'float'>
	& ({ float?: false; look?: ButtonLook } | { float: boolean; look?: FloatLook })
	& { children?: undefined; icon: PartIcon; 'aria-label': string };

type ButtonAttrs = Omit<ComponentPropsWithRef<'button'>, 'children' | 'className' | 'disabled' | 'href' | 'to' | 'type'> & {
	type?: 'button' | 'submit' | 'reset';
	disabled?: boolean;
	href?: never;
	to?: never;
};

type AnchorAttrs = Omit<ComponentPropsWithRef<'a'>, 'children' | 'className' | 'disabled' | 'href' | 'to' | 'type'> & {
	disabled?: never;
	type?: never;
};

type InAppAttrs = AnchorAttrs & { to: string; href?: never };
type PlainAttrs = AnchorAttrs & { href: string; to?: never };

export type ButtonProps = (WithWords | IconOnly) & (ButtonAttrs | InAppAttrs | PlainAttrs);

const LOOK_CLASS: Record<ButtonLook, string | undefined> = {
	gray: undefined,
	filled: 'btn-filled',
	tonal: 'btn-tonal',
	quiet: 'btn-quiet',
	danger: 'btn-danger',
	'danger-filled': 'btn-danger-filled',
};

const SIZE_CLASS: Record<Size, string | undefined> = { m: undefined, s: 'btn-sm' };

function buttonClass(look: ButtonLook, size: Size, iconOnly: boolean, float: boolean, className?: string): string {
	const classes = ['btn'];
	const lookClass = LOOK_CLASS[look];
	if (lookClass) classes.push(lookClass);
	const sizeClass = SIZE_CLASS[size];
	if (sizeClass) classes.push(sizeClass);
	if (iconOnly) classes.push('btn-icon');
	if (float) classes.push('is-float');
	if (className) classes.push(className);
	return classes.join(' ');
}

function iconSize(iconOnly: boolean, size: Size): Size {
	return iconOnly && size === 'm' ? 'm' : 's';
}

export function Button(props: ButtonProps) {
	const { look = 'gray', size = 'm', float, icon, children, className, ...rest } = props;
	const iconOnly = children === undefined || children === null;
	const classes = buttonClass(look, size, iconOnly, Boolean(float), className);
	const body = (
		<>
			{icon && <Mark icon={icon} size={iconSize(iconOnly, size)} />}
			{children}
		</>
	);
	if (rest.to !== undefined) return <Link {...rest} to={rest.to} className={classes}>{body}</Link>;
	if (rest.href !== undefined) return <a {...rest} href={rest.href} className={classes}>{body}</a>;
	return <button {...rest} type={rest.type ?? 'button'} className={classes}>{body}</button>;
}
