import { describe, expect, it } from 'vitest';
import { hasPartialSetupFlags, hasSetupFlags, parseArgs } from '../cli/src/args';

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

    it('detects incomplete non-interactive setup flags', () => {
        expect(hasPartialSetupFlags(parseArgs(['--kind', 'bug']))).toBe(true);
        expect(hasPartialSetupFlags(parseArgs(['--kind', 'bug', '--codebase', 'existing']))).toBe(true);
        expect(hasPartialSetupFlags(parseArgs([]))).toBe(false);
        expect(hasPartialSetupFlags(parseArgs(['--kind', 'bug', '--codebase', 'existing', '--timebox', '45m']))).toBe(false);
        expect(hasSetupFlags(parseArgs(['--kind', 'bug', '--codebase', 'existing', '--timebox', '45m']))).toBe(true);
    });
});
