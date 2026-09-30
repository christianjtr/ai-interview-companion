import { intro, outro, select, text, spinner, isCancel, cancel } from '@clack/prompts';
import pc from 'picocolors';
import fs from 'node:fs/promises';
import path from 'node:path';
import pkg from '../../package.json' with { type: 'json' };

async function run() {
    const args = process.argv.slice(2);

    if (args.includes('-v') || args.includes('--version')) {
        console.log(`interview-companion v${pkg.version}`);
        process.exit(0);
    }

    if (args.includes('-h') || args.includes('--help')) {
        console.log(`
${pc.bold('INTERVIEW COMPANION')} - Tactical CLI assistant for technical interviews.

${pc.bold('USAGE')}
  $ npx github:christianjtr/interview-companion [flags]

${pc.bold('FLAGS')}
  -v, --version    Show current version
  -h, --help       Show help and usage options

${pc.bold('DESCRIPTION')}
  Initializes a local sandbox in .interview-companion/ with custom session parameters 
  (Kind × Timebox) and sets up AI agent guidance for your interview.
`);
        process.exit(0);
    }

    intro(pc.bgCyan(pc.black(' [◆] SHEIKAH PROTOCOL ──▶ INTERVIEW COMPANION ')));

    const kind = await select({
        message: 'Which exercise type are you setting up?',
        options: [
            { value: 'feature', label: 'Feature', hint: '8 phases · Vertical slice approach' },
            { value: 'bug', label: 'Bug', hint: 'Recon + failing check first' },
            { value: 'review', label: 'Code Review', hint: 'REVIEW phase only · SAFETY guardrails' },
            { value: 'design', label: 'System Design', hint: 'Phases 1–4 · Architecture only (no build)' }
        ],
    });

    if (isCancel(kind)) {
        cancel('Setup aborted. Human authority preserved.');
        process.exit(0);
    }

    const timebox = await text({
        message: 'What is the session timebox?',
        placeholder: '45m',
        defaultValue: '45m',
        validate(value) {
            if (!value?.trim()) return 'Timebox is required to frame session boundaries.';
            return undefined;
        },
    });

    if (isCancel(timebox)) {
        cancel('Setup aborted. Human authority preserved.');
        process.exit(0);
    }

    const s = spinner();
    s.start('Initializing sandbox in .interview-companion/...');

    const targetDir = path.join(process.cwd(), '.interview-companion');
    await fs.mkdir(targetDir, { recursive: true });

    await new Promise((res) => setTimeout(res, 600));

    s.stop('Companion deployed successfully in .interview-companion/');

    outro(
        pc.green(`Session ready [Kind: ${kind.toString().toUpperCase()} | Timebox: ${timebox}]. You lead. The agent accelerates.`)
    );
}

run().catch((err) => {
    console.error(pc.red('An error occurred during initialization:'), err);
    process.exit(1);
});