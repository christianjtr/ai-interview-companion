import pkg from '../../package.json' with { type: 'json' };
import { parseArgs } from './args';
import { runSetup } from './wizard';

function printHelp(): void {
    console.log(`
ai-interview-companion v${pkg.version}

Prepare a focused prompt for an AI-assisted coding interview.

Usage:
  ai-interview-companion [--kind feature|bug|review|design] [--timebox 45m] [--practice]

Without options, the CLI asks for the exercise kind and time budget.
Options:
  --practice       Create practice/ here and print a prompt for your agent
  -h, --help       Show this help
  -v, --version    Show the version
`);
}

async function run(): Promise<void> {
    const flags = parseArgs(process.argv.slice(2));

    if (flags.help) {
        printHelp();
        return;
    }
    if (flags.version) {
        console.log(`ai-interview-companion v${pkg.version}`);
        return;
    }

    await runSetup(process.cwd(), flags);
}

run().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
