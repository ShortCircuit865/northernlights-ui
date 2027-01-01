import { Button } from 'northernlights-ui/button';
import { Callout, LoadError, Problem } from 'northernlights-ui/callout';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function Callouts() {
	const failure = { text: words.callout.failed, detail: words.callout.detailText };
	const q = { isError: true, refetch: () => undefined };
	return (
		<Section title={words.sections.callout}>
			<div className="gallery-row">
				<Cell name={words.callout.note}>
					<div className="gallery-wide"><Callout>{words.callout.noteText}</Callout></div>
				</Cell>
				<Cell name={words.callout.info}>
					<div className="gallery-wide"><Callout tone="info" title={words.callout.infoTitle}>{words.callout.infoText}</Callout></div>
				</Cell>
				<Cell name={words.callout.retry}>
					<div className="gallery-wide"><Callout tone="error" onRetry={() => undefined}>{words.callout.errorText}</Callout></div>
				</Cell>
				<Cell name={words.callout.retrying}>
					<div className="gallery-wide"><Callout tone="error" onRetry={() => undefined} retrying>{words.callout.errorText}</Callout></div>
				</Cell>
				<Cell name={words.callout.action}>
					<div className="gallery-wide">
						<Callout tone="error" action={<Button size="s" onClick={() => undefined}>{words.actions.save}</Button>}>{words.callout.errorText}</Callout>
					</div>
				</Cell>
				<Cell name={words.callout.withDetail}>
					<div className="gallery-wide"><Callout tone="error" detail={words.callout.detailText}>{words.callout.errorText}</Callout></div>
				</Cell>
				<Cell name={words.callout.appIcon}>
					<div className="gallery-wide"><Callout tone="info" icon="warning">{words.callout.infoText}</Callout></div>
				</Cell>
				<Cell name={words.callout.small}>
					<div className="gallery-wide"><Callout tone="error" size="s">{words.callout.smallText}</Callout></div>
				</Cell>
				<Cell name={words.callout.long}>
					<div className="gallery-wide"><Callout>{words.callout.longText}</Callout></div>
				</Cell>
				<Cell name={words.callout.problem}>
					<div className="gallery-wide"><Problem f={failure} /></div>
				</Cell>
				<Cell name={words.callout.loadError}>
					<div className="gallery-wide"><LoadError q={q} what={words.callout.what} /></div>
				</Cell>
			</div>
		</Section>
	);
}
