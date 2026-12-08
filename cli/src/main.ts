import { intro, spinner } from '@clack/prompts';
import pc from 'picocolors';
import pkg from '../../package.json' with { type: 'json' };
import { hasPartialSetupFlags, hasSetupFlags, parseArgs } from './args';
import { prepare, readSession } from './prepare';
import { finishSetup, runFlagSetup, runSetupWizard } from './wizard';

function printHelp(): void {
    console.log(`
  ${pc.bgCyan(pc.black(pc.bold(' ai-interview-companion ')))} ${pc.dim(`v${pkg.version}`)}

  Prepare an AI-assisted coding interview harness.

  ${pc.bold('USAGE')}
    ${pc.dim('$')} ${pc.cyan('npx github:christianjtr/ai-interview-companion')} ${pc.gray('[options]')}

  ${pc.bold('OPTIONS')}
    ${pc.cyan('-h, --help')}        ${pc.gray('Show this help menu')}
    ${pc.cyan('-v, --version')}     ${pc.gray('Show current version')}
    ${pc.cyan('--reset-session')}   ${pc.gray('Force start a new session, erasing saved notes')}
    ${pc.cyan('--kind')}            ${pc.gray('feature | bug | review | design')}
    ${pc.cyan('--codebase')}        ${pc.gray('existing | greenfield')}
    ${pc.cyan('--timebox')}         ${pc.gray('Duration, e.g. 45m, 90, 1h 30m')}

  ${pc.bold('WHAT IT SETS UP')}
    ${pc.blue('• .ai-interview-companion/')}   ${pc.gray('Playbook routes, session data, and eval')}
    ${pc.blue('• AGENTS.md')}               ${pc.gray('Small onboarding pointer (if none exists)')}
    ${pc.blue('• SESSION.md')}              ${pc.gray('Active log for decisions, constraints, and time budget')}

  ${pc.bold('GUIDELINES')}
    • Running this setup ${pc.yellow('does not')} start any interview countdown.
    • Pre-existing sessions are safely ${pc.green('resumed')} by default to prevent data loss.
    • The harness is completely lightweight: it maps context to plain Markdown.
    • You use your own local coding agent; no third-party API keys required.

  ${pc.bold('EXAMPLE')}
    ${pc.dim('$')} npx github:christianjtr/ai-interview-companion
    ${pc.dim('→')} Answer the repository, exercise, and time-budget questions.
    ${pc.dim('→')} Feed the generated activation prompt into your coding agent.
    ${pc.dim('$')} npx github:christianjtr/ai-interview-companion --kind bug --codebase existing --timebox 45m
`);
}

async function run(): Promise<void> {
    const flags = parseArgs(process.argv.slice(2));

    if (flags.version) {
        console.log(`ai-interview-companion v${pkg.version}`);
        return;
    }
    if (flags.help) {
        printHelp();
        return;
    }
    if (hasPartialSetupFlags(flags)) {
        throw new Error('Pass all three setup flags (--kind, --codebase, --timebox) or none.');
    }

    intro(
        `${pc.bgCyan(pc.black(pc.bold(' ai-interview-companion ')))} ${pc.dim(`v${pkg.version}`)}`
    );

    const cwd = process.cwd();

    if (!flags.resetSession && (await readSession(cwd)) !== undefined) {
        if (hasSetupFlags(flags)) {
            throw new Error(
                'A session already exists. Re-run with --reset-session to replace it, or omit --kind, --codebase, and --timebox to resume.',
            );
        }

        const s = spinner();
        s.start(pc.cyan('Found existing session. Refreshing harness files...'));

        const result = await prepare(cwd);

        s.stop(pc.green('Harness files refreshed.'));

        finishSetup(result);
        return;
    }

    if (hasSetupFlags(flags)) {
        await runFlagSetup(cwd, flags);
        return;
    }

    if (process.stdin.isTTY !== true && !process.env.VITEST) {
        throw new Error(
            'No terminal detected. Pass --kind, --codebase, and --timebox, or run in a terminal. Use --help for usage.',
        );
    }

    await runSetupWizard(cwd, flags.resetSession);
}

run().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
