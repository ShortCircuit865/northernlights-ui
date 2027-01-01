import type { ReactNode } from 'react';

export function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="gallery-section">
			<h2 className="t-title-l">{title}</h2>
			{children}
		</section>
	);
}

export function Cell({ name, children }: { name: string; children: ReactNode }) {
	return (
		<figure className="gallery-cell">
			{children}
			<figcaption className="t-caption">{name}</figcaption>
		</figure>
	);
}
