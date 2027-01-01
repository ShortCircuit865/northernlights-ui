// Tag: a small non-interactive label; `warning` tints it with the alert colour.
import type { ReactNode } from 'react';
import './Tag.css';

export function Tag({ tone = 'neutral', className, children }: {
	tone?: 'neutral' | 'warning';
	className?: string;
	children: ReactNode;
}) {
	const cls = `tag${tone === 'warning' ? ' is-warning' : ''}${className ? ` ${className}` : ''}`;
	return <span className={cls}>{children}</span>;
}
