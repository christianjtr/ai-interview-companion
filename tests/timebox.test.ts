import { describe, expect, it } from 'vitest';
import { parseTimebox } from '../cli/src/timebox';

describe('time budget input', () => {
    it.each([
        ['45', 45], ['45m', 45], ['1h', 60], ['1.5h', 90],
        ['1h 30m', 90], ['1h30m', 90], [' 30M ', 30], ['1m', 1], ['4.1h', 246], ['8.3h', 498],
    ])('accepts %s as %i minutes', (value, minutes) => {
        expect(parseTimebox(value)).toBe(minutes);
    });

    it.each(['', ' ', '0', '0h', '-5', '45minutes', 'soon', '1.5m', '0.001h', 'Infinity', '1h -5m', '999999999999999999999', '1'.repeat(65)])('rejects %j', (value) => {
        expect(parseTimebox(value)).toBeUndefined();
    });
});
