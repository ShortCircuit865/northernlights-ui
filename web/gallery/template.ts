// template.ts: fills a sentence's placeholders ({name}, {what}) from its values.
export function fill(template: string, values?: Record<string, string>): string {
	if (!values) return template;
	return template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}
