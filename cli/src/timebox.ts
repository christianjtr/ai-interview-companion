/** Bare numbers mean minutes. Accept e.g. 45m, 1.5h, or 1h 30m. */
export function parseTimebox(value: string): number | undefined {
    const match = /^(?:(\d+(?:\.\d+)?)h(?:\s*(\d+)m?)?|(\d+)m?)$/i.exec(value.trim());

    if (!match) return undefined;

    const minutes = Number(match[1] ?? 0) * 60 + Number(match[2] ?? match[3] ?? 0);

    return Number.isSafeInteger(minutes) && minutes > 0 ? minutes : undefined;
}
