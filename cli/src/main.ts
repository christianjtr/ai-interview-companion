import { intro, outro, select, text, spinner, isCancel, cancel, note } from '@clack/prompts';
import pc from 'picocolors';
import pkg from '../../package.json' with { type: 'json' };
import { inferCodebase, type Codebase, type Kind } from './exercise';
import { enable, readSession } from './enable';
import { ACTIVATION_PROMPT } from './setup';
import { parseTimebox } from './timebox';

async function run() {
    const args = process.argv.slice(2);

    if (args.includes('-v') || args.includes('--version')) {
        console.log(`interview-companion v${pkg.version}`);
        process.exit(0);
    }

    if (args.includes('-h') || args.includes('--help')) {
        console.log(`
${pc.bold('interview-companion')} — enable the companion in this exercise.

${pc.bold('USAGE')}
  $ npx github:christianjtr/interview-companion

${pc.bold('FLAGS')}
  -v, --version     Show version
  -h, --help        Show help
  --reset-session  Start a new session, replacing saved notes after the wizard

Writes self-contained guidance and SESSION.md under .interview-companion/.
Writes a root AGENTS.md pointer only if that file is missing.
Preserves an existing AGENTS.md and resumes saved sessions by default.
Setup does not start a timer. Paste the activation prompt into your agent afterward.
`);
        process.exit(0);
    }

    const unknown = args.filter((arg) => arg !== '--reset-session');
    if (unknown.length > 0) {
        throw new Error(`Unknown argument: ${unknown.join(' ')}. Use --help for usage.`);
    }

    intro('Interview companion');

    const cwd = process.cwd();
    const resetSession = args.includes('--reset-session');
    if (!resetSession && (await readSession(cwd)) !== undefined) {
        const result = await enable(cwd);
        finish(result);
        return;
    }
    if (resetSession) {
        note('Completing this wizard replaces SESSION.md, including saved notes. Cancel to keep them.', 'New session');
    }
    const proposedCodebase = await inferCodebase(cwd);

    const codebase = await select({
        message:
            proposedCodebase.value === undefined
                ? `Project type? (${proposedCodebase.evidence}; choose manually)`
                : 'Project type?',
        ...(proposedCodebase.value === undefined ? {} : { initialValue: proposedCodebase.value }),
        options: [
            {
                value: 'existing' satisfies Codebase,
                label: 'Existing codebase',
                hint:
                    proposedCodebase.value === 'existing'
                        ? proposedCodebase.evidence
                        : 'read before changing',
            },
            {
                value: 'greenfield' satisfies Codebase,
                label: 'Greenfield',
                hint:
                    proposedCodebase.value === 'greenfield'
                        ? proposedCodebase.evidence
                        : 'new project',
            },
        ],
    });

    if (isCancel(codebase)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    const kind = await select({
        message: 'What is the assessment?',
        options: [
            {
                value: 'feature' satisfies Kind,
                label: 'Feature',
                hint: 'small complete outcome · verify early',
            },
            {
                value: 'bug' satisfies Kind,
                label: 'Bug',
                hint: 'reproduce first',
            },
            {
                value: 'review' satisfies Kind,
                label: 'Review',
                hint: 'prioritized findings · no implementation',
            },
            {
                value: 'design' satisfies Kind,
                label: 'Design',
                hint: 'contracts and trade-offs · no implementation',
            },
        ],
    });

    if (isCancel(kind)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    const defaultTimebox = '45m';
    const timebox = await text({
        message: 'Time budget? (setup does not start the timer)',
        placeholder: defaultTimebox,
        defaultValue: defaultTimebox,
        validate(value) {
            // Clack validates the raw input before applying defaultValue.
            if (parseTimebox(value || defaultTimebox) === undefined) {
                return 'Enter a positive whole-minute duration, e.g. 45m, 90, or 1h 30m.';
            }
            return undefined;
        },
    });

    if (isCancel(timebox)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }
    const minutes = parseTimebox(timebox || defaultTimebox);

    const brief = await text({
        message: 'Exercise context? (optional; add any notes you want the agent to know)',
        placeholder: 'The requested outcome and any acceptance criteria',
    });
    if (isCancel(brief)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    const assessment = [
        `Codebase suggestion: ${proposedCodebase.value ?? 'unknown'} (${proposedCodebase.evidence}); candidate selected ${codebase}.`,
        `Exercise kind: ${kind}, selected by the candidate.`,
    ].join(' ');

    const s = spinner();
    s.start('Writing .interview-companion/');

    const result = await enable(cwd, {
        kind,
        codebase,
        timebox: `${minutes}m`,
        assessment,
        brief,
    }, { resetSession });

    s.stop('Companion files ready.');
    note(`${kind} · ${codebase} · ${minutes}m. The agent will use your brief to establish the smallest useful outcome.`, 'Session');
    finish(result);
}

function finish({ wrotePointer, preservedSession }: { wrotePointer: boolean; preservedSession: boolean }) {
    if (preservedSession) {
        note('Resuming saved settings and notes. Guidance refreshed. Use --reset-session to start over.', 'Session');
    }
    if (wrotePointer) {
        note('No AGENTS.md was present. Wrote a pointer at ./AGENTS.md.', 'Root');
    } else {
        note('Existing AGENTS.md preserved. Paste the prompt below to load the companion explicitly.', 'Root');
    }

    note(ACTIVATION_PROMPT, 'Next: paste into your coding agent');
    outro('Ready for activation. Confirm the agent names the saved kind, budget, and playbook path.');
}

run().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
