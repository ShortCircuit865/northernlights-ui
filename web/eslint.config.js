// ESLint: typescript-eslint's recommended rules, the word and token rules, and the
// numbers-need-names rule over the app's pages and tests.
import i18next from 'eslint-plugin-i18next';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

// Text inside JSX that is itself the value of a prop (<Words it={<b>this</b>} />) is a word too.
const wordSelectors = [{ selector: 'JSXAttribute JSXText[value=/[a-z]{2,}/]', message: 'words in a JSX prop live in src/i18n/en.json' }];

const styleSelectors = [
	{
		selector: 'JSXAttribute[name.name="style"] ObjectExpression > Property[key.type="Identifier"]',
		message: 'style props may only set custom properties (\'--name\'); put the look in CSS using tokens.',
	},
	{
		selector: 'JSXAttribute[name.name="style"] ObjectExpression > Property[key.type="Literal"]:not([key.value=/^--/])',
		message: 'style props may only set custom properties (\'--name\'); put the look in CSS using tokens.',
	},
	{
		selector: 'AssignmentExpression[left.object.property.name="style"]',
		message: 'do not assign element.style.*; set a custom property or toggle a class.',
	},
];

// Every word the app shows lives in src/i18n/en.json. JSX text and the props that carry
// words are checked; what stays literal is only what is not translated: brand names and file
// formats, plus punctuation, separators and numbers (the plugin already skips symbols and digits).
const keepLiteral = ['Northernlights Ui'];
const wordProps = ['label', 'title', 'aria-label', 'placeholder', 'alt'];
// Object properties that carry ids and numbers, not words.
const idProps = ['value'];

export default tseslint.config(
	{ ignores: ['dist', 'node_modules', 'src/api/schema.d.ts'] },
	...tseslint.configs.recommended,
	{
		rules: {
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
		},
	},
	// Numbers need a name: constants at the top of a module, tokens for
	// anything visual. 0, 1, 2 and -1 read as themselves.
	{
		files: ['src/**/*.{ts,tsx}'],
		rules: {
			'@typescript-eslint/no-magic-numbers': ['error', { ignore: [0, 1, 2, -1], ignoreArrayIndexes: true, ignoreEnums: true, ignoreReadonlyClassProperties: true, ignoreTypeIndexes: true }],
		},
	},
	// Hot reload keeps state only when a .tsx file exports components alone; hooks, helpers and
	// lists live in sibling .ts modules. Constants of primitive type may stay.
	{
		files: ['src/**/*.tsx'],
		plugins: { 'react-refresh': reactRefresh },
		rules: { 'react-refresh/only-export-components': ['error', { allowConstantExport: true }] },
	},
	{
		files: ['src/**/*.tsx'],
		plugins: { i18next },
		rules: {
			'i18next/no-literal-string': ['error', {
				mode: 'jsx-only',
				'should-validate-template': true,
				'jsx-attributes': { include: wordProps },
				'object-properties': { exclude: idProps },
				words: { exclude: [...keepLiteral.map((w) => `^${w}$`), '[^A-Za-z]*'] }, // keep brand names; no letters at all
				callees: { exclude: ['i18n(ext)?', 't', 'require', 'createElement', 'startsWith', 'endsWith', 'includes', 'indexOf', 'addEventListener', 'removeEventListener', 'getElementById', 'dispatch'] },
			}],
		},
	},
	// The same rule over the modules without JSX (hooks, formatters): only a literal with a
	// space in it is a sentence; single words there are ids and keys, which this rule cannot tell apart.
	{
		files: ['src/**/*.ts'],
		ignores: ['src/api/schema.d.ts'],
		plugins: { i18next },
		rules: {
			'i18next/no-literal-string': ['error', {
				mode: 'all',
				'should-validate-template': true,
				words: { exclude: ['[^A-Za-z]*', '\\S+'] },
				callees: { exclude: ['i18n(ext)?', 't', 'require', 'Intl\\..*', 'new .*', 'console\\..*', 'Error'] },
			}],
		},
	},
	// Everything visual is a token: a `style` prop may only pass
	// custom properties (--name) for CSS to use; it never sets a visual property.
	{
		files: ['src/**/*.{ts,tsx}'],
		rules: { 'no-restricted-syntax': ['error', ...styleSelectors, ...wordSelectors] },
	},
	// Tests make up their words and numbers; every other rule holds for them too.
	{
		files: ['src/**/*.test.{ts,tsx}'],
		rules: {
			'@typescript-eslint/no-magic-numbers': 'off',
			'i18next/no-literal-string': 'off',
			'no-restricted-syntax': ['error', ...styleSelectors],
		},
		plugins: { i18next },
	},
);
