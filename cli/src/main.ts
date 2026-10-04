import { intro } from '@clack/prompts';
import pc from 'picocolors';
import pkg from '../../package.json' with { type: 'json' };
import { prepare, readSession } from './prepare';
import { finishSetup, runSetupWizard } from './wizard';

function printHelp(): void {
    console.log(`
${pc.bold('interview-companion')} — prepare an AI-assisted coding interview.

${pc.bold('USAGE')}
  $ npx github:christianjtr/interview-companion

Run the setup wizard in your exercise repository, then paste the
activation prompt into your coding agent.

${pc.bold('OPTIONS')}
  -h, --help        Show this help
  -v, --version     Show version
  --reset-session   Start a new session and replace saved notes

${pc.bold('WHAT IT SETS UP')}
  • .interview-companion/   Playbook, session notes, and guidance
  • AGENTS.md               Small pointer, only if none exists
  • SESSION.md              Session decisions and notes

${pc.bold('NOTES')}
  • Setup does not start the interview timer.
  • Existing AGENTS.md files are preserved.
  • Existing sessions are resumed by default.
  • The companion uses your existing coding agent; no extra AI service is required.

${pc.bold('EXAMPLE')}
  $ npx github:christianjtr/interview-companion
  → Answer the setup questions
  → Paste the activation prompt into your coding agent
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

    intro('Interview companion');

    const cwd = process.cwd();
    const resetSession = args.includes('--reset-session');

    if (!resetSession && (await readSession(cwd)) !== undefined) {
        const result = await prepare(cwd);
        finishSetup(result);
        return;
    }

    await runSetupWizard(cwd, resetSession);
}

run().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
