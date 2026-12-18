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
import { ACTIVATION_PROMPT } from './activation-prompt';
import type { CliFlags } from './args';
import { copyToClipboard } from './clipboard';
import { suggestCodebase, type Codebase, type CodebaseSuggestion, type Kind } from './exercise';
import { prepare, type SessionInput } from './prepare';
import { parseTimebox } from './timebox';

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
        message: `Exercise context? ${pc.gray('(Plain text read by your agent; no secrets or private material unless allowed)')}`,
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
            pc.gray(`No workspace pointer was added. Any existing ${pc.cyan('AGENTS.md')} was left untouched; paste the activation prompt to load the harness.`),
            pc.blue('ENVIRONMENT PRESERVED')
        );
    }

    note(
        pc.bold(pc.cyan(ACTIVATION_PROMPT)),
        pc.blue('ACTIVATION PROMPT')
    );

    const copied = process.stdout.isTTY === true && copyToClipboard(ACTIVATION_PROMPT);

    note(
        pc.gray(copied ? 'Paste the copied prompt into your AI agent.' : 'Paste the prompt above into your AI agent.'),
        pc.bgCyan(pc.black(pc.bold(copied ? ' COPIED — ALSO PASTE INTO YOUR AI AGENT ' : ' COPY THIS PROMPT INTO YOUR AI AGENT ')))
    );

    outro(setupOutro(copied));
}

export function setupOutro(copied: boolean): string {
    if (copied) {
        return `${pc.green('SUCCESS:')} Ready for activation. Confirm your agent names your route, budget, and playbook.`;
    }

    return `${pc.yellow('Clipboard unavailable.')} Paste the prompt above. Confirm your agent names your route, budget, and playbook.`;
}

async function applySession(cwd: string, session: SessionInput, resetSession: boolean): Promise<void> {
    const progress = spinner();
    progress.start(pc.cyan(`Writing playbooks under .ai-interview-companion/ (${session.kind})`));

    const result = await prepare(cwd, session, { resetSession });

    progress.stop(pc.green('Harness files written.'));

    note(
        `${pc.bold(session.kind.toUpperCase())} route · ${pc.bold(session.codebase)} context · ${pc.bold(session.timebox)} budget`,
        pc.blue('SETUP')
    );

    finishSetup(result);
}

export async function runFlagSetup(cwd: string, flags: CliFlags): Promise<void> {
    const suggestion = await suggestCodebase(cwd);
    const kind = flags.kind!;
    const codebase = flags.codebase!;
    const timebox = flags.timebox!;

    const session: SessionInput = {
        kind,
        codebase,
        timebox,
        assessment: [
            `Codebase suggestion: ${suggestion.value ?? 'unknown'} (${suggestion.evidence}); candidate selected ${codebase}.`,
            `Exercise kind: ${kind}, selected by the candidate.`,
        ].join(' '),
    };

    await applySession(cwd, session, flags.resetSession);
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

    await applySession(cwd, session, resetSession);
}
