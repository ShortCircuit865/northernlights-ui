// The ESLint plugin fits ESLint's own Plugin type, as an app's TypeScript config sees it.
import type { ESLint } from 'eslint';
import northernlights from 'northernlights-ui/eslint';

const plugin: ESLint.Plugin = northernlights;

export default plugin;
