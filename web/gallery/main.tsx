import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installSentience } from 'northernlights-ui/motion';
import { SharedProvider } from 'northernlights-ui/provider';
import 'northernlights-ui/tokens.css';
import 'northernlights-ui/base.css';
import 'northernlights-ui/styles';
import './gallery.css';
import './icons.ts';
import { explain } from './explain.ts';
import { providerHome, providerWords } from './words.ts';
import { App } from './App.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('gallery: #root is missing');

const navigate = (to: string) => { history.pushState(null, '', to); };

installSentience();

createRoot(container).render(
	<StrictMode>
		<SharedProvider navigate={navigate} explain={explain} words={providerWords} home={providerHome}>
			<App />
		</SharedProvider>
	</StrictMode>,
);
