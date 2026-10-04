import {
    CANCEL_SYMBOL,
    cancel,
    isCancel,
    note,
    outro,
    select,
    spinner,
    text,
    type SelectOptions,
} from '@clack/prompts';
import { suggestCodebase, type Codebase, type CodebaseSuggestion, type Kind } from './exercise';
import { prepare, type SessionInput } from './prepare';
import { ACTIVATION_PROMPT } from './activation-prompt';
import { parseTimebox } from './timebox';

const DEFAULT_TIMEBOX = '45m';

function requireAnswer<T>(answer: T | typeof CANCEL_SYMBOL): T {
    if (isCancel(answer)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    return answer;
}

async function selectCodebase(suggestion: CodebaseSuggestion) {
    const prompt: SelectOptions<Codebase> = {
        message: `Project type? (${suggestion.evidence})`,
        options: [
            { value: 'existing', label: 'Existing codebase', hint: 'read before changing' },
            { value: 'greenfield', label: 'Greenfield', hint: 'start a new project' },
        ],
    };

    if (suggestion.value !== undefined) {
        prompt.initialValue = suggestion.value;
    }

    return select(prompt);
}

async function selectKind() {
    return select({
        message: 'What is the assessment?',
        options: [
            { value: 'feature' satisfies Kind, label: 'Feature', hint: 'small complete outcome · verify early' },
            { value: 'bug' satisfies Kind, label: 'Bug', hint: 'reproduce first' },
            { value: 'review' satisfies Kind, label: 'Review', hint: 'prioritized findings · no implementation' },
            { value: 'design' satisfies Kind, label: 'Design', hint: 'contracts and trade-offs · no implementation' },
        ],
    });
}

async function askTimebox() {
    return text({
        message: 'Time budget? (setup does not start the timer)',
        placeholder: DEFAULT_TIMEBOX,
        defaultValue: DEFAULT_TIMEBOX,
        validate(value) {
            if (parseTimebox(value || DEFAULT_TIMEBOX) === undefined) {
                return 'Enter a positive whole-minute duration, e.g. 45m, 90, or 1h 30m.';
            }

            return undefined;
        },
    });
}

async function askForContext() {
    return text({
        message: 'Exercise context? (optional; add any notes you want the agent to know)',
        placeholder: 'Ideas, concerns, constraints, any acceptance criteria, or expected outcome',
    });
}

export function finishSetup(result: Awaited<ReturnType<typeof prepare>>): void {
    if (result.preservedSession) {
        note('Resuming saved settings and notes. Guidance refreshed. Use --reset-session to start over.', 'Session');
    }

    if (result.wrotePointer) {
        note('No AGENTS.md was present. Wrote a pointer at ./AGENTS.md.', 'Instructions');
    } else {
        note('Existing AGENTS.md preserved. Paste the prompt below to load the companion explicitly.', 'Instructions');
    }

    note(ACTIVATION_PROMPT, 'Activation prompt');
    outro('Ready for activation. Confirm the agent names the saved kind, budget, and playbook path.');
}

export async function runSetupWizard(cwd: string, resetSession: boolean): Promise<void> {
    if (resetSession) {
        note('Completing this wizard replaces SESSION.md, including saved notes. Cancel to keep them.', 'New session');
    }

    const suggestion = await suggestCodebase(cwd);
    const codebase = requireAnswer(await selectCodebase(suggestion));
    const kind = requireAnswer(await selectKind());
    const timebox = requireAnswer(await askTimebox());
    const context = requireAnswer(await askForContext());

    const session: SessionInput = {
        kind,
        codebase,
        timebox: `${parseTimebox(timebox || DEFAULT_TIMEBOX)}m`,
        assessment: [
            `Codebase suggestion: ${suggestion.value ?? 'unknown'} (${suggestion.evidence}); candidate selected ${codebase}.`,
            `Exercise kind: ${kind}, selected by the candidate.`,
        ].join(' '),
        context,
    };

    const progress = spinner();
    progress.start('Writing .interview-companion/');

    const result = await prepare(cwd, session, { resetSession });
    progress.stop('Companion files ready.');

    note(
        `${kind} · ${codebase} · ${session.timebox}. Optional context saved; the agent will use your brief and the interviewer's criteria to identify and establish the smallest useful outcome.`,
        'Session',
    );

    finishSetup(result);
}
