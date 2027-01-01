// The check app's own part of the theme: one value per theme, one shared scale and its contrast check.
import type { AppTheme } from 'northernlights-ui/theme';

const app: AppTheme = {
	values: (th) => ({ 'app-mark': th === 'dark' ? '#7cc4ff' : '#1f5fd1' }),
	scales: { 'app-rail': '72px' },
	checks: [['app mark on card', 'app-mark', 'c-card', 4.5]],
};

export default app;
