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
import pc from 'picocolors';
import { suggestCodebase, type Codebase, type CodebaseSuggestion, type Kind } from './exercise';
import { prepare, type SessionInput } from './prepare';
import { ACTIVATION_PROMPT } from './activation-prompt';
import { parseTimebox } from './timebox';
import { sleep } from './utils/sleep';

const DEFAULT_TIMEBOX = '45m';

function requireAnswer<T>(answer: T | typeof CANCEL_SYMBOL): T {
    if (isCancel(answer)) {
        cancel(pc.red('Setup canceled. Nothing was written to disk.'));
        process.exit(0);
    }
    return answer;
}

async function selectCodebase(suggestion: CodebaseSuggestion) {
    const prompt: SelectOptions<Codebase> = {
        message: `What kind of repository are you starting from? ${pc.dim(`(Inferred from environment: ${suggestion.evidence})`)}`,
        options: [
            { value: 'existing', label: 'Existing codebase', hint: pc.dim('read architecture before making changes') },
            { value: 'greenfield', label: 'Greenfield', hint: pc.dim('bootstrap a brand new project setup') },
        ],
    };

    if (suggestion.value !== undefined) {
        prompt.initialValue = suggestion.value;
    }

    return select(prompt);
}

async function selectKind() {
    return select({
        message: 'What are you being asked to do?',
        options: [
            { value: 'feature' satisfies Kind, label: `${pc.cyan('Feature')}`, hint: pc.dim('small complete outcome · verify early') },
            { value: 'bug' satisfies Kind, label: `${pc.red('Bug')}`, hint: pc.dim('isolate reproduction path first') },
            { value: 'review' satisfies Kind, label: `${pc.magenta('Review')}`, hint: pc.dim('prioritized findings · no active implementation') },
            { value: 'design' satisfies Kind, label: `${pc.yellow('Design')}`, hint: pc.dim('system contracts & trade-offs · no implementation') },
        ],
    });
}

async function askTimebox() {
    return text({
        message: `Time budget? ${pc.gray('(Setup will not start the actual timer)')}`,
        placeholder: DEFAULT_TIMEBOX,
        defaultValue: DEFAULT_TIMEBOX,
        validate(value) {
            if (parseTimebox(value || DEFAULT_TIMEBOX) === undefined) {
                return pc.yellow('Enter a positive duration, e.g., 45m, 90, 1h 30m.');
            }
            return undefined;
        },
    });
}

async function askForContext() {
    return text({
        message: `Exercise context? ${pc.gray('(Optional brief for your AI assistant)')}`,
        placeholder: 'Constraints, acceptance criteria, specific goals...',
    });
}

export function finishSetup(result: Awaited<ReturnType<typeof prepare>>): void {
    console.log('');

    if (result.preservedSession) {
        note(
            pc.gray(`Resumed existing session constraints and history.\nTo override these saved notes, rerun with ${pc.cyan('--reset-session')}.`),
            pc.blue('SESSION REFRESHED')
        );
    }

    if (result.wrotePointer) {
        note(
            pc.gray(`No workspace pointer found. Created onboarding reference at ${pc.green('./AGENTS.md')}.`),
            pc.green('WORKSPACE PREPARED')
        );
    } else {
        note(
            pc.gray(`Preserved existing ${pc.cyan('./AGENTS.md')}. The agent will load your setup harness context explicitly.`),
            pc.blue('ENVIRONMENT PRESERVED')
        );
    }

    note(
        pc.bold(pc.cyan(ACTIVATION_PROMPT)),
        pc.bgCyan(pc.black(pc.bold(' COPY THIS PROMPT INTO YOUR AI AGENT ')))
    );

    outro(
        `${pc.green('SUCCESS:')} Ready for activation. Confirm your agent names your route, budget, and playbook.`
    );
}

export async function runSetupWizard(cwd: string, resetSession: boolean): Promise<void> {
    if (resetSession) {
        note(
            pc.yellow('Completing this run will clear past decisions in SESSION.md.\nPress Ctrl+C now to preserve existing logs.'),
            pc.bgYellow(pc.black(pc.bold(' WARNING ')))
        );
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
    progress.start(pc.cyan('Mapping exercise environment...'));
    await sleep(500);

    progress.message(pc.magenta(`Packaging playbook rules under .interview-companion/ [Route: ${kind.toUpperCase()}]`));

    const result = await prepare(cwd, session, { resetSession });
    await sleep(500);

    progress.stop(pc.green('Harness environment mapped successfully.'));

    note(
        `${pc.bold(kind.toUpperCase())} route · ${pc.bold(codebase)} context · ${pc.bold(session.timebox)} budget\n` +
        pc.gray("Your strategy anchors have been locked. The assistant will respect your constraints."),
        pc.bgBlue(pc.black(pc.bold(' ARCHITECTURAL OVERVIEW ')))
    );

    finishSetup(result);
}
