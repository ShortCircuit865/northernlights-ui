// chart.ts: chart scales that are plain numbers, not CSS lengths, so they reach scripts only (src/theme/tokens.ts `chart`).
export const chart = {
	// the round values a chart's grid step may take: one of these times a power of ten (50, 150, 400, 2,500 ...)
	roundSteps: [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10],
} as const;
