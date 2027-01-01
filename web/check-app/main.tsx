// A small app on the packed package, as an outsider writes it: every kind of part under SharedProvider.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Actions } from 'northernlights-ui/actions';
import { Answer, ReadFailed, Stale, type Read } from 'northernlights-ui/answer';
import { missing, useAct, useAttempt, useSubmit } from 'northernlights-ui/api';
import { Button } from 'northernlights-ui/button';
import { Callout, Details, LoadError, Problem } from 'northernlights-ui/callout';
import { Card } from 'northernlights-ui/card';
import { Choice, Choices, Filter } from 'northernlights-ui/choice';
import { Combobox } from 'northernlights-ui/combobox';
import { Confirm } from 'northernlights-ui/confirm';
import { Copy, copySaid, useCopy } from 'northernlights-ui/copy';
import { useDialog } from 'northernlights-ui/dialog';
import { Disclosure } from 'northernlights-ui/disclosure';
import { SecretField, TextField } from 'northernlights-ui/field';
import { FormActions } from 'northernlights-ui/form-actions';
import { Icon, Mark } from 'northernlights-ui/icon';
import { Link } from 'northernlights-ui/link';
import { ListRow } from 'northernlights-ui/list-row';
import { Loader, Loading } from 'northernlights-ui/loader';
import { Menu } from 'northernlights-ui/menu';
import { Missing } from 'northernlights-ui/missing';
import { installSentience } from 'northernlights-ui/motion';
import { Nudge } from 'northernlights-ui/nudge';
import { Popover } from 'northernlights-ui/popover';
import { NumberField } from 'northernlights-ui/number-field';
import { SharedProvider, type Failure, type Say, type Words } from 'northernlights-ui/provider';
import { PlayingLines, RouteLines, madeUpLines, MADE_UP_BOX } from 'northernlights-ui/route-lines';
import { Segment } from 'northernlights-ui/segment';
import { Setting } from 'northernlights-ui/setting';
import { Sheet } from 'northernlights-ui/sheet';
import { Snacks, snack } from 'northernlights-ui/snacks';
import { FailurePanel, Ring, SkeletonRows, SkeletonTiles, StatePanel } from 'northernlights-ui/state-panel';
import { Switch } from 'northernlights-ui/switch';
import { Tag } from 'northernlights-ui/tag';
import { deriveAccent } from 'northernlights-ui/theme/accent';
import { layout } from 'northernlights-ui/theme/layout';
import { contrast } from 'northernlights-ui/theme/oklch';
import { THEMES } from 'northernlights-ui/theme/themed';
import { tokens } from 'northernlights-ui/tokens';
import 'northernlights-ui/base.css';
import 'northernlights-ui/tokens.css';
import 'northernlights-ui/media.css';
import './src/theme/tokens.css';
import 'northernlights-ui/styles';
import './app.css';
import './src/icons.ts';

const words: Words = {
	close: 'Close',
	cancel: 'Cancel',
	retry: 'Retry',
	copy: 'Copy',
	copyName: (name) => `Copy ${name}`,
	copied: 'Copied',
	selected: 'Selected',
	details: 'Details',
	loading: 'Loading',
	retrying: 'Trying…',
	refused: 'The server refused this. Reload the page.',
	unreachable: 'The server can’t be reached. We keep trying.',
	serverError: 'The server answered with an error. Trying again often helps.',
	tryAgain: 'Try again',
	couldNotLoad: (what) => `${what} could not be loaded.`,
	readRefused: (what) => `${what} could not be loaded: the server refused it. Reload the page.`,
	readUnreachable: (what) => `${what} could not be loaded because the server can’t be reached. We keep trying.`,
	readStale: (what) => `${what} could not be refreshed. You see what was there before.`,
	couldNotLoadTitle: (what) => `${what} could not be loaded`,
	typeToConfirm: (word) => `Type ${word} to confirm`,
	optional: 'optional',
	unfinished: 'Finish this or clear it.',
	show: 'Show',
	hide: 'Hide',
	saved: 'Saved',
	oneLess: 'One less',
	oneMore: 'One more',
	all: 'All',
	on: 'On',
	off: 'Off',
};

const explain = (_error: unknown, say: Say): Failure => ({ text: say.failed });
const navigate = (to: string) => { history.pushState(null, '', to); };
const home = { label: 'Back to Activities', to: '/activities' };
const FAILED = 'check-app.failed';
const failure = { kind: 'refused', status: 403 } as const;
const MIN_HEART_RATE = 100;
const MAX_HEART_RATE = 240;
const START_HEART_RATE = 150;
const TOWNS = [{ code: 'ALD', name: 'Alder Creek' }, { code: 'BIR', name: 'Birchwood' }];
const ROUTE_COLORS = ['var(--hue-green)', 'var(--hue-blue)', 'var(--hue-orange)'] as const;
const CHOICE_OPTIONS = [{ value: 'a', label: 'First' }, { value: 'b', label: 'Second' }] as const;
const noRefetch = () => undefined;
const readReady: Read<string> = { data: 'Springfield', error: null, fetchStatus: 'idle', refetch: noRefetch };
const readFailed: Read<string> = { data: undefined, error: { status: 500 }, fetchStatus: 'idle', refetch: noRefetch };
const readStale: Read<string> = { data: 'Springfield', error: { status: 500 }, fetchStatus: 'idle', refetch: noRefetch };

function SmallForm() {
	const [name, setName] = useState('');
	const [secret, setSecret] = useState('');
	const [rate, setRate] = useState(START_HEART_RATE);
	const form = useSubmit({ name, secret }, {
		send: async () => undefined,
		check: () => missing('name', name, 'Enter a name.'),
		fallback: FAILED,
	});
	return (
		<form className="check-form" onSubmit={form.submit} noValidate>
			<TextField label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} error={form.error('name')} />
			<SecretField label="API key" name="secret" value={secret} onChange={(e) => setSecret(e.target.value)} error={form.error('secret')} />
			<NumberField label="Maximum heart rate" value={rate} min={MIN_HEART_RATE} max={MAX_HEART_RATE} unit="bpm" saved={rate !== START_HEART_RATE} onChange={setRate} />
			<Button type="submit">Save form</Button>
		</form>
	);
}

function App() {
	const [open, setOpen] = useState(false);
	const dialog = useDialog(false, () => undefined, { backdrop: true });
	const accent = deriveAccent('#bb4629', 'dark', '#1c1b1f');
	const act = useAct({ failed: FAILED });
	const { attempt } = useAttempt();
	const copy = useCopy();
	const [town, setTown] = useState('');
	const send = () => {
		void act.run('save', async () => undefined, { failed: FAILED });
		void attempt(async () => undefined, { failed: FAILED });
	};
	return (
		<main
			data-accent={Object.keys(accent).length}
			data-contrast={contrast('#ffffff', '#000000').toFixed(1)}
			data-rail={layout['rail-w']}
			data-themes={THEMES.join(',')}
			data-tokens={Object.keys(tokens).length}
		>
			<dialog ref={dialog.ref} onPointerDown={dialog.onPointerDown} onClick={dialog.onClick} className="tk" />
			<Button onClick={send}>Save</Button>
			<Button look="tonal" icon="add" aria-label="Add" />
			<Button look="filled" className="is-off" aria-disabled>Off</Button>
			<Loader />
			<Loading />
			<Icon name="check" />
			<Mark icon={{ own: 'info' }} />
			<Link to="/next">Next</Link>
			<Actions align="center"><Button onClick={() => setOpen(true)}>Open sheet</Button></Actions>
			<FormActions><Button type="submit">Send</Button></FormActions>
			<SmallForm />
			<Copy text="nls_example" name="device key" />
			<span>{copySaid(copy.did, words)}</span>
			<Callout tone="error" onRetry={() => undefined}>Could not save.</Callout>
			<Callout tone="info" retrying action={<Button size="s">Open</Button>}>Trying</Callout>
			<Details summary={<b>Raw message</b>}>server: 500</Details>
			<Problem f={null} />
			<LoadError q={{ isError: false, refetch: () => undefined }} what="Your year" />
			<Disclosure summary="More" lead={<Icon name="expand" size="s" />} end="3">Body</Disclosure>
			<Nudge tone="calm" icon="check" title="All set" note="Nothing needs a look." />
			<StatePanel title="Nothing yet">Import a file to start.</StatePanel>
			<FailurePanel failure={failure} what="Your year" onRetry={() => undefined} />
			<Ring around />
			<SkeletonRows rows={2} />
			<SkeletonTiles n={2} />
			<Confirm open={false} title="Remove?" action="Remove" onConfirm={async () => null} onClose={() => undefined}>Body</Confirm>
			<Sheet open={open} title="Sheet" onClose={() => setOpen(false)}>Body</Sheet>
			<Snacks />
			<Button onClick={() => snack({ text: 'Saved' })}>Show snack</Button>
			<Popover role="dialog" label="Place details" trigger={(p) => <Button {...p}>Open popover</Button>}><p>Popover body.</p></Popover>
			<Menu label="Actions" items={[{ key: 'one', icon: 'check', label: 'First', run: () => undefined }, { key: 'two', icon: 'warning', label: 'Remove', danger: true, run: () => undefined }]} />
			<Combobox label="Town" name="town" placeholder="Name" text={town} onText={setTown} options={TOWNS} state="ready" listLabel="Suggestions" keyOf={(t) => t.code} row={(t) => <span>{t.name}</span>} onPick={(t) => setTown(t.name)} emptyText="None found" failedText="Search failed" />
			<Tag>New</Tag><Tag tone="warning">Needs a look</Tag>
			<Card title="Sample card" size="m" stripe tone="var(--c-primary)"><p>Body.</p></Card>
			<Segment label="Mode" options={CHOICE_OPTIONS} value="a" onChange={() => undefined} />
			<Choice label="Pick one" options={CHOICE_OPTIONS} value="a" onChange={() => undefined} />
			<Filter label="Filter" options={CHOICE_OPTIONS} value={null} onChange={() => undefined} />
			<Choices label="Pick many" options={CHOICE_OPTIONS} values={[]} onChange={() => undefined} />
			<Setting label="Units" hint="Shown across the app."><Switch label="Metric" checked onChange={() => undefined} /></Setting>
			<div className="lines-host"><RouteLines lines={madeUpLines(ROUTE_COLORS)} viewBox={MADE_UP_BOX} /></div>
			<PlayingLines colors={ROUTE_COLORS} />
			<ul className="listrows"><ListRow name="Longest hike" caption="May 1" tag="Longest hike ever" action={{ label: 'Get', run: () => undefined }} onOpen={() => undefined} /></ul>
			<Answer q={readReady} what="Your year">{(data) => <p>{data}</p>}</Answer>
			<ReadFailed q={readFailed} what="Your year" />
			<Stale q={readStale} what="Your year" />
			<Missing title="This activity is gone">It may have been removed.</Missing>
		</main>
	);
}

const container = document.getElementById('root');
if (!container) throw new Error('check-app: #root is missing');

installSentience();

createRoot(container).render(
	<StrictMode>
		<SharedProvider navigate={navigate} explain={explain} words={words} home={home}>
			<App />
		</SharedProvider>
	</StrictMode>,
);
