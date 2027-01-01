import { Answer, Stale, type Read } from 'northernlights-ui/answer';
import { Missing } from 'northernlights-ui/missing';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

const noRefetch = () => undefined;

function manualRead<T>(over: Partial<Read<T>>): Read<T> {
	return { data: undefined, error: null, fetchStatus: 'idle', refetch: noRefetch, ...over };
}

export function Reads() {
	const what = words.reads.what;
	const waiting = manualRead<string>({ fetchStatus: 'fetching' });
	const refused = manualRead<string>({ error: { status: 403 } });
	const unreachable = manualRead<string>({ error: new TypeError(words.reads.networkError) });
	const failed = manualRead<string>({ error: { status: 500 } });
	const stale = manualRead<string>({ data: words.reads.data, error: { status: 500 } });
	return (
		<Section title={words.sections.reads}>
			<div className="gallery-row">
				<Cell name={words.reads.waiting}>
					<div className="gallery-wide"><Answer q={waiting} what={what}>{(data) => <p>{data}</p>}</Answer></div>
				</Cell>
				<Cell name={words.reads.refused}>
					<div className="gallery-wide"><Answer q={refused} what={what}>{(data) => <p>{data}</p>}</Answer></div>
				</Cell>
				<Cell name={words.reads.unreachable}>
					<div className="gallery-wide"><Answer q={unreachable} what={what}>{(data) => <p>{data}</p>}</Answer></div>
				</Cell>
				<Cell name={words.reads.failed}>
					<div className="gallery-wide"><Answer q={failed} what={what}>{(data) => <p>{data}</p>}</Answer></div>
				</Cell>
				<Cell name={words.reads.asPage}>
					<div className="gallery-wide"><Answer q={failed} what={what} look="page">{(data) => <p>{data}</p>}</Answer></div>
				</Cell>
				<Cell name={words.reads.stale}>
					<div className="gallery-wide"><Stale q={stale} what={what} /></div>
				</Cell>
				<Cell name={words.reads.missing}>
					<div className="gallery-wide"><Missing title={words.reads.missingTitle}>{words.reads.missingText}</Missing></div>
				</Cell>
			</div>
		</Section>
	);
}
