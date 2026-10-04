import { cancel, isCancel, note, outro, select, spinner, text } from '@clack/prompts';
import { inferCodebase, type Codebase, type Kind } from './exercise';
import { enable, type SessionInput } from './enable';
import { ACTIVATION_PROMPT } from './setup';
import { parseTimebox } from './timebox';

const DEFAULT_TIMEBOX = '45m';

export async function runSetupWizard(cwd: string, resetSession: boolean): Promise<void> {
    if (resetSession) {
        note('Completing this wizard replaces SESSION.md, including saved notes. Cancel to keep them.', 'New session');
    }

    const suggestion = await inferCodebase(cwd);
    const codebase = await selectCodebase(suggestion);
    if (isCancel(codebase)) return stopWizard();

    const kind = await selectKind();
    if (isCancel(kind)) return stopWizard();

    const timebox = await askTimebox();
    if (isCancel(timebox)) return stopWizard();

    const brief = await askForContext();
    if (isCancel(brief)) return stopWizard();

    const session: SessionInput = {
        kind,
        codebase,
        timebox: `${parseTimebox(timebox || DEFAULT_TIMEBOX)}m`,
        assessment: [
            `Codebase suggestion: ${suggestion.value ?? 'unknown'} (${suggestion.evidence}); candidate selected ${codebase}.`,
            `Exercise kind: ${kind}, selected by the candidate.`,
        ].join(' '),
        brief,
    };

    const progress = spinner();
    progress.start('Writing .interview-companion/');
    const result = await enable(cwd, session, { resetSession });
    progress.stop('Companion files ready.');
    note(
        `${kind} · ${codebase} · ${session.timebox}. The agent will use your brief to establish the smallest useful outcome.`,
        'Session',
    );
    finishSetup(result);
}

async function selectCodebase(
    suggestion: Awaited<ReturnType<typeof inferCodebase>>,
): Promise<Awaited<ReturnType<typeof select<Codebase>>>> {
    return select({
        message:
            suggestion.value === undefined
                ? `Project type? (${suggestion.evidence}; choose manually)`
                : 'Project type?',
        ...(suggestion.value === undefined ? {} : { initialValue: suggestion.value }),
        options: [
            {
                value: 'existing' satisfies Codebase,
                label: 'Existing codebase',
                hint: suggestion.value === 'existing' ? suggestion.evidence : 'read before changing',
            },
            {
                value: 'greenfield' satisfies Codebase,
                label: 'Greenfield',
                hint: suggestion.value === 'greenfield' ? suggestion.evidence : 'new project',
            },
        ],
    });
}

async function selectKind(): Promise<Awaited<ReturnType<typeof select<Kind>>>> {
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

async function askTimebox(): Promise<Awaited<ReturnType<typeof text>>> {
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

async function askForContext(): Promise<Awaited<ReturnType<typeof text>>> {
    return text({
        message: 'Exercise context? (optional; add any notes you want the agent to know)',
        placeholder: 'The requested outcome and any acceptance criteria',
    });
}

function stopWizard(): never {
    cancel('Stopped. Nothing was written.');
    process.exit(0);
}

export function finishSetup(
    result: Awaited<ReturnType<typeof enable>>,
): void {
    if (result.preservedSession) {
        note('Resuming saved settings and notes. Guidance refreshed. Use --reset-session to start over.', 'Session');
    }
    if (result.wrotePointer) {
        note('No AGENTS.md was present. Wrote a pointer at ./AGENTS.md.', 'Root');
    } else {
        note('Existing AGENTS.md preserved. Paste the prompt below to load the companion explicitly.', 'Root');
    }

    note(ACTIVATION_PROMPT, 'Next: paste into your coding agent');
    outro('Ready for activation. Confirm the agent names the saved kind, budget, and playbook path.');
}
