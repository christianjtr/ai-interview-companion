import { intro, spinner } from '@clack/prompts';
import pc from 'picocolors';
import pkg from '../../package.json' with { type: 'json' };
import { prepare, readSession } from './prepare';
import { finishSetup, runSetupWizard } from './wizard';
import { sleep } from './utils/sleep';

function printHelp(): void {
  console.log(`
  ${pc.bgCyan(pc.black(pc.bold(' interview-companion ')))} ${pc.dim(`v${pkg.version}`)}
  
  Prepare an AI-assisted coding interview harness.

  ${pc.bold('USAGE')}
    ${pc.dim('$')} ${pc.cyan('npx github:christianjtr/interview-companion')} ${pc.gray('[options]')}

  ${pc.bold('OPTIONS')}
    ${pc.cyan('-h, --help')}        ${pc.gray('Show this help menu')}
    ${pc.cyan('-v, --version')}     ${pc.gray('Show current version')}
    ${pc.cyan('--reset-session')}   ${pc.gray('Force start a new session, erasing saved notes')}

  ${pc.bold('WHAT IT ENVIRONMENT SETS UP')}
    ${pc.blue('• .interview-companion/')}   ${pc.gray('Playbook routes, session data, and strategy')}
    ${pc.blue('• AGENTS.md')}               ${pc.gray('Small onboarding pointer (if none exists)')}
    ${pc.blue('• SESSION.md')}              ${pc.gray('Active log for decisions, constraints & time-budget')}

  ${pc.bold('GUIDELINES')}
    • Running this setup ${pc.yellow('does not')} start any interview countdown.
    • Pre-existing sessions are safely ${pc.green('resumed')} by default to prevent data loss.
    • The harness is completely lightweight: it maps context to plain Markdown.
    • You use your own local coding agent; no third-party API keys required.

  ${pc.bold('EXAMPLE')}
    ${pc.dim('$')} npx github:christianjtr/interview-companion
    ${pc.dim('→')} Answer the architectural scope questions.
    ${pc.dim('→')} Feed the generated activation prompt into your coding agent.
`);
}

async function run(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.includes('-v') || args.includes('--version')) {
    console.log(`interview-companion v${pkg.version}`);
    return;
  }
  if (args.includes('-h') || args.includes('--help')) {
    printHelp();
    return;
  }

  const unknown = args.filter((arg) => arg !== '--reset-session');
  if (unknown.length > 0) {
    throw new Error(`Unknown argument: ${unknown.join(' ')}. Use --help for usage.`);
  }

  intro(
    `${pc.bgCyan(pc.black(pc.bold(' interview-companion ')))} ${pc.dim(`v${pkg.version}`)}`
  );

  const cwd = process.cwd();
  const resetSession = args.includes('--reset-session');

  if (!resetSession && (await readSession(cwd)) !== undefined) {
    const s = spinner();
    s.start(pc.cyan('Found existing session. Re-indexing interview harness...'));
    await sleep(500);

    const result = await prepare(cwd);

    s.stop(pc.green('Harness context successfully refreshed!'));

    finishSetup(result);
    return;
  }

  await runSetupWizard(cwd, resetSession);
}

run().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
