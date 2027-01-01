declare const plugin: {
	ruleName: string;
	rule: (primary: unknown, secondary?: unknown, context?: unknown) => (root: unknown, result: unknown) => void;
};

export default plugin;
