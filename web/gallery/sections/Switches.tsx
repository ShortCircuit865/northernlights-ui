import { Button } from 'northernlights-ui/button';
import type { PresetId } from 'northernlights-ui/theme';
import { THEMES, type Theme } from 'northernlights-ui/theme/themed';
import { accents } from 'northernlights-ui/tokens';
import words from '../en.json';

const PRESET_IDS = Object.keys(accents.presets) as PresetId[];

interface Props {
	theme: Theme;
	accent: PresetId;
	onTheme: (theme: Theme) => void;
	onAccent: (accent: PresetId) => void;
}

export function Switches({ theme, accent, onTheme, onAccent }: Props) {
	return (
		<header className="gallery-switches">
			<h1 className="t-headline">{words.title}</h1>
			<div className="gallery-row" role="group" aria-label={words.theme}>
				{THEMES.map((id) => <Button key={id} size="s" look={id === theme ? 'tonal' : 'gray'} aria-pressed={id === theme} onClick={() => onTheme(id)}>{words.themes[id]}</Button>)}
			</div>
			<div className="gallery-row" role="group" aria-label={words.accent}>
				{PRESET_IDS.map((id) => <Button key={id} size="s" look={id === accent ? 'tonal' : 'quiet'} aria-pressed={id === accent} onClick={() => onAccent(id)}>{id}</Button>)}
			</div>
		</header>
	);
}
