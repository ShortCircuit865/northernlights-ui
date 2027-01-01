// Vite serves the gallery on 5185 and builds it into dist/. Vitest runs the part tests from web/.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Above the setup file's 5 s asyncUtilTimeout, so a failed findBy reports its own error
// before Vitest's bare "test timed out".
const TEST_TIMEOUT_MS = 10000;
// Browsers that know light-dark(): older targets would have it rewritten.
const CSS_TARGET = ['chrome123', 'firefox120', 'safari17.5'];

export default defineConfig(({ mode }) => ({
	// Tests run from web/ (src/); the Vite dev server and build use gallery/ as the page.
	root: mode === 'test' ? undefined : 'gallery',
	plugins: [react()],
	css: {
		// lightningcss resolves @custom-media (theme/media.css: --compact, --narrow, --wide).
		transformer: 'lightningcss',
		lightningcss: { drafts: { customMedia: true } },
	},
	build: {
		outDir: '../dist',
		emptyOutDir: true,
		target: 'es2023',
		cssTarget: CSS_TARGET,
		sourcemap: false,
		assetsInlineLimit: 0,
	},
	server: {
		port: 5185,
		strictPort: true,
		host: '127.0.0.1',
	},
	test: {
		include: ['src/**/*.test.{ts,tsx}', 'theme/**/*.test.ts', 'lint/**/*.test.js'],
		environment: 'node',
		setupFiles: ['src/test/setup.ts'],
		// Its package index has imports only Vite resolves (src/theme/color.ts).
		server: { deps: { inline: ['@material/material-color-utilities'] } },
		testTimeout: TEST_TIMEOUT_MS,
	},
}));
