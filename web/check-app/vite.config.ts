import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Browsers that know light-dark(): older targets would have it rewritten.
const CSS_TARGET = ['chrome123', 'firefox120', 'safari17.5'];

export default defineConfig({
	plugins: [react()],
	// Without this the dev server loads parts of the package twice and icons go missing.
	optimizeDeps: { exclude: ['northernlights-ui'] },
	css: {
		transformer: 'lightningcss',
		lightningcss: { drafts: { customMedia: true } },
	},
	build: {
		outDir: 'dist',
		emptyOutDir: true,
		target: 'es2023',
		cssTarget: CSS_TARGET,
	},
});
