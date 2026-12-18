import { describe, expect, it } from 'vitest';
import { parseArgs } from '../cli/src/args';

describe('CLI options', () => {
    it('accepts kind and normalized timebox options', () => {
        expect(parseArgs(['--kind=review', '--timebox', '1h 30m'])).toEqual({
            help: false,
            version: false,
            kind: 'review',
            timebox: '90m',
        });
    });

    it('accepts the practice option', () => {
        expect(parseArgs(['--practice'])).toEqual({ help: false, version: false, practice: true });
    });

    it('keeps help and version options', () => {
        expect(parseArgs(['--help', '--version'])).toEqual({
            help: true,
            version: true,
        });
    });

    it.each([
        ['--codebase', 'existing'],
        ['--reset-session'],
        ['--kind'],
        ['--timebox', '1.5m'],
    ])('rejects removed or incomplete option %j', (...args) => {
        expect(() => parseArgs(args)).toThrow();
    });
});
