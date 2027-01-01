interface NorthernlightsEslintRule {
	meta?: {
		type?: 'problem';
		docs?: { description?: string };
		schema?: never[];
	};
	create(context: unknown): Record<string, (node: unknown) => void>;
}

declare const plugin: {
	meta?: { name?: string };
	rules: Record<string, NorthernlightsEslintRule>;
};

export default plugin;
