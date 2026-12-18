import {
    CANCEL_SYMBOL,
    cancel,
    isCancel,
    select,
    text,
} from '@clack/prompts';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { CliFlags } from './args';
import { activationPrompt, practicePrompt, type Kind } from './activation-prompt';
import { parseTimebox } from './timebox';
import { prepare, readSafeSession } from './prepare';

function requireAnswer<T>(answer: T | typeof CANCEL_SYMBOL): T {
    if (isCancel(answer)) {
        cancel('Setup cancelled. No changes were made.');
        process.exit(0);
    }
    return answer;
}

async function askKind() {
    return select({
        message: 'Exercise kind?',
        options: [
            { value: 'feature' satisfies Kind, label: 'Feature' },
            { value: 'bug' satisfies Kind, label: 'Bug' },
            { value: 'review' satisfies Kind, label: 'Review' },
            { value: 'design' satisfies Kind, label: 'Design' },
        ],
    });
}

async function askTimebox(): Promise<string> {
    const answer = requireAnswer(await text({
        message: 'Time budget? (setup does not start the timer)',
        placeholder: '45m',
        defaultValue: '45m',
        validate(value) {
            if (parseTimebox(value || '45m') === undefined) {
                return 'Enter a positive duration, e.g. 45m, 90, 1h 30m.';
            }
            return undefined;
        },
    }));
    return `${parseTimebox(answer || '45m')}m`;
}

function savedSettings(session: string | undefined): { kind?: Kind; timebox?: string } {
    if (session === undefined) return {};
    const kind = /^\s*kind:\s*(feature|bug|review|design)\s*$/im.exec(session)?.[1] as Kind | undefined;
    const rawTimebox = /^\s*timebox:\s*(.+?)\s*$/im.exec(session)?.[1];
    const minutes = rawTimebox === undefined ? undefined : parseTimebox(rawTimebox);
    return {
        ...(kind === undefined ? {} : { kind }),
        ...(minutes === undefined ? {} : { timebox: `${minutes}m` }),
    };
}

export async function runSetup(cwd: string, flags: CliFlags): Promise<void> {
    let existing: string | undefined;
    // Practice ignores saved settings and writes nothing; the exercise does not exist yet.
    if (!flags.practice) {
        try {
            existing = await readSafeSession(cwd);
        } catch {
            // Continue with the prompt when saved notes cannot be read safely.
        }
    }

    const saved = savedSettings(existing);
    const missingInput = (flags.kind ?? saved.kind) === undefined || (flags.timebox ?? saved.timebox) === undefined;
    if (missingInput && process.stdin.isTTY !== true) {
        throw new Error('Pass --kind and --timebox, or run in a terminal.');
    }

    const kind = flags.kind ?? saved.kind ?? requireAnswer(await askKind());
    const timebox = flags.timebox ?? saved.timebox ?? await askTimebox();

    if (flags.practice) {
        const practiceDirectory = path.resolve(cwd, 'practice');
        try {
            await mkdir(practiceDirectory);
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
                throw new Error(`Practice folder already exists: ${practiceDirectory}`);
            }
            throw error;
        }

        console.error(`\nPractice: ${kind} · ${timebox}`);
        console.error(`Created practice folder: ${practiceDirectory}`);
        console.error('Open it in your coding agent workspace before pasting the prompt.');
        console.error('\nPaste this prompt into your coding agent:\n');
        console.log(practicePrompt(kind, timebox, practiceDirectory));
        console.error('\nWhen EXERCISE.md is ready:\n'
            + `  1. Open a new agent session in that folder and run this CLI again with --kind ${kind} --timebox ${timebox}.\n`
            + '  2. Solve the exercise with the printed prompt, as in a real interview.\n'
            + '  3. Come back to this practice session and paste:\n'
            + '     "Time is up. Review my solution against EXERCISE.md and what you planted."');
        return;
    }

    let hasSession = existing !== undefined;
    if (!hasSession) {
        try {
            hasSession = await prepare(cwd, { kind, timebox });
        } catch (error) {
            console.error(`Session notes not saved: ${error instanceof Error ? error.message : error}`);
        }
    }

    console.error(`\nExercise: ${kind} · ${timebox}`);
    console.error(hasSession
        ? 'Session notes are available at .ai-interview-companion/SESSION.md.'
        : 'Session notes will stay in this conversation; no session file was saved.');
    console.error('\nPaste this prompt into your coding agent:\n');
    console.log(activationPrompt(kind, timebox, hasSession));
    console.error('\nDuring the interview, you can paste:\n'
        + '  "20 minutes left; reserve 5 for the walkthrough."\n'
        + '  "Time to wrap up: what changed, what you verified, limits, next step."');
}
