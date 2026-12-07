import { describe, expect, it } from 'vitest';
import { hasSetupFlags, parseArgs } from '../cli/src/args';

describe('CLI flags', () => {
    it('parses setup flags', () => {
        const flags = parseArgs(['--kind', 'review', '--codebase=existing', '--timebox', '1h 30m']);

        expect(flags).toMatchObject({
            kind: 'review',
            codebase: 'existing',
            timebox: '90m',
        });
        expect(hasSetupFlags(flags)).toBe(true);
    });

    it('rejects an unknown kind', () => {
        expect(() => parseArgs(['--kind', 'refactor'])).toThrow('Unknown kind');
    });

    it('rejects leftover --yes', () => {
        expect(() => parseArgs(['--yes'])).toThrow('Unknown argument: --yes');
    });
});
