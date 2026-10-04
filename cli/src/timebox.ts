/** Bare numbers mean minutes. Accept e.g. 45m, 1.5h, or 1h 30m. */
export function parseTimebox(value: string): number | undefined {
    const input = value.trim().toLowerCase();
    const match = /^(?:(\d+(?:\.\d+)?)h\s*)?(?:(\d+)m?)?$/.exec(input);
    if (!match || (!match[1] && !match[2])) {
        return undefined;
    }
    const minutes = Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
    return Number.isSafeInteger(minutes) && minutes > 0 ? minutes : undefined;
}
