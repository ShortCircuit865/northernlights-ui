import { Button } from 'northernlights-ui/button';
import { snack } from 'northernlights-ui/snacks';
import words from '../en.json';
import { Section } from '../Section.tsx';

export function Snacks() {
	const undo = { label: words.snacks.undo, run: () => { snack({ text: words.snacks.undone }); } };
	return (
		<Section title={words.sections.snacks}>
			<div className="gallery-row">
				<Button onClick={() => { snack({ text: words.snacks.saved }); }}>{words.snacks.message}</Button>
				<Button onClick={() => { snack({ text: words.snacks.saved, icon: 'check' }); }}>{words.snacks.withIcon}</Button>
				<Button onClick={() => { snack({ text: words.snacks.saved, icon: 'check', action: undo }); }}>{words.snacks.withAction}</Button>
				<Button onClick={() => { snack({ text: words.snacks.deleted, icon: 'check', destructive: true, action: undo }); }}>{words.snacks.destructive}</Button>
				<Button onClick={() => { snack({ text: words.provider.messages.long }); }}>{words.snacks.long}</Button>
			</div>
		</Section>
	);
}
