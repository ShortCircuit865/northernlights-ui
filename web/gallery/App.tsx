// The gallery: every part in every state, in either theme and under any accent. ?theme=light starts in light.
import { useEffect, useState } from 'react';
import type { PresetId } from 'northernlights-ui/theme';
import type { Theme } from 'northernlights-ui/theme/themed';
import { accents } from 'northernlights-ui/tokens';
import { Snacks as SnackLayer } from 'northernlights-ui/snacks';
import { ActionRows } from './sections/Actions.tsx';
import { Callouts } from './sections/Callouts.tsx';
import { Cards } from './sections/Cards.tsx';
import { ChoicesSection } from './sections/Choices.tsx';
import { Confirms } from './sections/Confirms.tsx';
import { Forms } from './sections/Forms.tsx';
import { Lines } from './sections/Lines.tsx';
import { Menus } from './sections/Menus.tsx';
import { Reads } from './sections/Reads.tsx';
import { Rows } from './sections/Rows.tsx';
import { SettingsSection } from './sections/Settings.tsx';
import { Suggestions } from './sections/Suggestions.tsx';
import { Disclosures } from './sections/Disclosures.tsx';
import { Copies } from './sections/Copy.tsx';
import { Nudges } from './sections/Nudges.tsx';
import { StatePanels } from './sections/StatePanels.tsx';
import { Buttons } from './sections/Buttons.tsx';
import { Colors } from './sections/Colors.tsx';
import { Icons } from './sections/Icons.tsx';
import { Loaders } from './sections/Loaders.tsx';
import { Presses } from './sections/Presses.tsx';
import { Sheets } from './sections/Sheets.tsx';
import { Snacks } from './sections/Snacks.tsx';
import { Switches } from './sections/Switches.tsx';
import { TextStyles } from './sections/TextStyles.tsx';

const firstTheme = (): Theme => (new URLSearchParams(location.search).get('theme') === 'light' ? 'light' : 'dark');

export function App() {
	const [theme, setTheme] = useState<Theme>(firstTheme);
	const [accent, setAccent] = useState<PresetId>(accents.defaultPreset);
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		document.documentElement.dataset.accent = accent;
	}, [theme, accent]);
	return (
		<main className="gallery">
			<Switches theme={theme} accent={accent} onTheme={setTheme} onAccent={setAccent} />
			<Buttons />
			<Loaders />
			<ActionRows />
			<Copies />
			<Callouts />
			<Disclosures />
			<Nudges />
			<StatePanels />
			<Confirms />
			<Forms />
			<Menus />
			<Suggestions />
			<Rows />
			<Cards />
			<ChoicesSection />
			<SettingsSection />
			<Lines />
			<Reads />
			<Sheets />
			<Snacks />
			<Presses />
			<Icons />
			<TextStyles />
			<Colors />
			<SnackLayer />
		</main>
	);
}
