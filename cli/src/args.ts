import { type Codebase, type Kind } from './exercise';
import { parseTimebox } from './timebox';

const KINDS = new Set<Kind>(['feature', 'bug', 'review', 'design']);
const CODEBASES = new Set<Codebase>(['existing', 'greenfield']);

export type CliFlags = {
    help: boolean;
    version: boolean;
    resetSession: boolean;
    kind?: Kind;
    codebase?: Codebase;
    timebox?: string;
};

export function hasSetupFlags(flags: CliFlags): boolean {
    return flags.kind !== undefined && flags.codebase !== undefined && flags.timebox !== undefined;
}

export function hasPartialSetupFlags(flags: CliFlags): boolean {
    const supplied = [flags.kind, flags.codebase, flags.timebox].filter((value) => value !== undefined).length;
    return supplied > 0 && supplied < 3;
}

export function parseArgs(argv: string[]): CliFlags {
    const flags: CliFlags = {
        help: false,
        version: false,
        resetSession: false,
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]!;

        if (arg === '-h' || arg === '--help') {
            flags.help = true;
            continue;
        }
        if (arg === '-v' || arg === '--version') {
            flags.version = true;
            continue;
        }
        if (arg === '--reset-session') {
            flags.resetSession = true;
            continue;
        }
        if (arg === '--kind') {
            flags.kind = requireKind(nextValue(argv, ++i, '--kind'));
            continue;
        }
        if (arg.startsWith('--kind=')) {
            flags.kind = requireKind(arg.slice('--kind='.length));
            continue;
        }
        if (arg === '--codebase') {
            flags.codebase = requireCodebase(nextValue(argv, ++i, '--codebase'));
            continue;
        }
        if (arg.startsWith('--codebase=')) {
            flags.codebase = requireCodebase(arg.slice('--codebase='.length));
            continue;
        }
        if (arg === '--timebox') {
            flags.timebox = requireTimebox(nextValue(argv, ++i, '--timebox'));
            continue;
        }
        if (arg.startsWith('--timebox=')) {
            flags.timebox = requireTimebox(arg.slice('--timebox='.length));
            continue;
        }

        throw new Error(`Unknown argument: ${arg}. Use --help for usage.`);
    }

    return flags;
}

function nextValue(argv: string[], index: number, flag: string): string {
    const value = argv[index];

    if (value === undefined || value.startsWith('-')) {
        throw new Error(`${flag} requires a value. Use --help for usage.`);
    }

    return value;
}

function requireKind(value: string): Kind {
    if (!KINDS.has(value as Kind)) {
        throw new Error(`Unknown kind: ${value}. Use feature, bug, review, or design.`);
    }

    return value as Kind;
}

function requireCodebase(value: string): Codebase {
    if (!CODEBASES.has(value as Codebase)) {
        throw new Error(`Unknown codebase: ${value}. Use existing or greenfield.`);
    }

    return value as Codebase;
}

function requireTimebox(value: string): string {
    const minutes = parseTimebox(value);

    if (minutes === undefined) {
        throw new Error('Enter a positive duration, e.g., 45m, 90, 1h 30m.');
    }

    return `${minutes}m`;
}
