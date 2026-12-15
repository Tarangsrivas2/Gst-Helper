/** Compact UTF-8 JSON, Unicode preserved (JSON.stringify never ASCII-escapes). */
export const compactJson = (v: unknown): string => JSON.stringify(v);
