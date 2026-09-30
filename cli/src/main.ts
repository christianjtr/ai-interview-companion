import { intro, outro, select, text, spinner, isCancel, cancel, note } from '@clack/prompts';
import pc from 'picocolors';
import pkg from '../../package.json' with { type: 'json' };
import { inferCodebase, inferKind, type Codebase, type Kind } from './assess.js';
import { enable } from './enable.js';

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
  -v, --version    Show version
  -h, --help       Show help

Writes .interview-companion/ (AGENTS.md, PLAYBOOK.md, SESSION.md).
Writes a root AGENTS.md pointer only if that file is missing.
Does not overwrite an existing AGENTS.md.
`);
        process.exit(0);
    }

    intro('Interview companion');

    const cwd = process.cwd();
    const proposedCodebase = await inferCodebase(cwd);
    const proposedKind = await inferKind(cwd);

    const codebase = await select({
        message: 'Project type?',
        initialValue: proposedCodebase.value,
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
        ...(proposedKind ? { initialValue: proposedKind.value } : {}),
        options: [
            {
                value: 'feature' satisfies Kind,
                label: 'Feature',
                hint: '8 phases · vertical slice',
            },
            {
                value: 'bug' satisfies Kind,
                label: 'Bug',
                hint: 'reproduce first',
            },
            {
                value: 'review' satisfies Kind,
                label: 'Review',
                hint: 'REVIEW only · SAFETY first',
            },
            {
                value: 'design' satisfies Kind,
                label: 'Design',
                hint: 'phases 1–4 · do not build',
            },
        ],
    });

    if (isCancel(kind)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    const timebox = await text({
        message: 'Timebox?',
        placeholder: '45m',
        defaultValue: '45m',
        validate(value) {
            if (!value?.trim()) {
                return 'Timebox is required.';
            }
            return undefined;
        },
    });

    if (isCancel(timebox)) {
        cancel('Stopped. Nothing was written.');
        process.exit(0);
    }

    const assessment = [
        `codebase: ${proposedCodebase.evidence}.`,
        proposedKind
            ? `kind: ${proposedKind.evidence}.`
            : 'kind: no README signal; candidate selected.',
        kind !== proposedKind?.value && proposedKind
            ? `candidate chose ${kind} instead of ${proposedKind.value}.`
            : '',
    ]
        .filter(Boolean)
        .join(' ');

    const s = spinner();
    s.start('Writing .interview-companion/');

    const { wrotePointer } = await enable(cwd, {
        kind,
        codebase,
        timebox: String(timebox).trim(),
        assessment,
    });

    s.stop('Companion enabled.');

    if (wrotePointer) {
        note('No AGENTS.md was present. Wrote a pointer at ./AGENTS.md.', 'Root');
    } else {
        note('Left existing AGENTS.md untouched.', 'Root');
    }

    outro(
        `kind ${kind} · ${codebase} · ${String(timebox).trim()}. You lead. The agent accelerates.`,
    );
}

run().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
