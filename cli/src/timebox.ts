/** Bare numbers mean minutes. Accept e.g. 45m, 1.5h, or 1h 30m. */
export function parseTimebox(value: string): number | undefined {
    const normalized = value.trim();
    if (normalized.length > 64) return undefined;

    const match = /^(?:(\d+(?:\.\d+)?)h(?:\s*(\d+)m?)?|(\d+)m?)$/i.exec(normalized);
    if (!match) return undefined;

    let total: bigint;
    if (match[1] !== undefined) {
        const [wholeHours, fraction = ''] = match[1].split('.');
        const denominator = 10n ** BigInt(fraction.length);
        const fractionalMinutes = BigInt(fraction || '0') * 60n;
        if (fractionalMinutes % denominator !== 0n) return undefined;
        total = BigInt(wholeHours!) * 60n + fractionalMinutes / denominator + BigInt(match[2] ?? 0);
    } else {
        total = BigInt(match[3]!);
    }

    return total > 0n && total <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(total) : undefined;
}
