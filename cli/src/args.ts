import { type Kind } from './activation-prompt';
import { parseTimebox } from './timebox';

export type CliFlags = {
    help: boolean;
    version: boolean;
    kind?: Kind;
    timebox?: string;
    practice?: true;
};

export function parseArgs(argv: string[]): CliFlags {
    const flags: CliFlags = { help: false, version: false };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]!;
        if (arg === '-h' || arg === '--help') flags.help = true;
        else if (arg === '-v' || arg === '--version') flags.version = true;
        else if (arg === '--practice') flags.practice = true;
        else if (arg === '--kind' || arg.startsWith('--kind=')) {
            const value = arg === '--kind' ? argv[++i] : arg.slice('--kind='.length);
            if (value !== 'feature' && value !== 'bug' && value !== 'review' && value !== 'design') {
                throw new Error('Enter a kind: feature, bug, review, or design.');
            }
            flags.kind = value;
        } else if (arg === '--timebox' || arg.startsWith('--timebox=')) {
            const value = arg === '--timebox' ? argv[++i] : arg.slice('--timebox='.length);
            const minutes = value === undefined ? undefined : parseTimebox(value);
            if (minutes === undefined) {
                throw new Error('Enter a positive duration, e.g. 45m, 90, 1h 30m.');
            }
            flags.timebox = `${minutes}m`;
        } else {
            throw new Error(`Unknown argument: ${arg}. Use --help for usage.`);
        }
    }

    return flags;
}
