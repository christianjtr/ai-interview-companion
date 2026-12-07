import { describe, expect, it } from 'vitest';
import { hasSetupFlags, parseArgs } from '../cli/src/args';

describe('CLI flags', () => {
    it('parses setup flags', () => {
        const flags = parseArgs(['--kind', 'review', '--codebase=existing', '--timebox', '1h 30m', '--yes']);

        expect(flags).toMatchObject({
            kind: 'review',
            codebase: 'existing',
            timebox: '90m',
            yes: true,
        });
        expect(hasSetupFlags(flags)).toBe(true);
    });

    it('rejects an unknown kind', () => {
        expect(() => parseArgs(['--kind', 'refactor'])).toThrow('Unknown kind');
    });
});
