import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ACTIVATION_PROMPT } from '../cli/src/activation-prompt';
import { companionRoot } from '../cli/src/companion-root';
import { gradeFirstResponse, type Condition, type ScenarioId } from './grade';
import { stubReply } from './stub-agent';

const CONDITIONS = ['skill', 'cli', 'baseline'] as const;

const SCENARIOS: ScenarioId[] = ['feature-existing', 'missing-task', 'review'];

const BASELINE = `Help me finish this exercise. Keep the scope small, verify the hardest behavior early, and reserve time for a demonstration. Follow the acceptance criteria and ask me before reducing scope. I will provide time remaining.`;
const SETUP = {
    'feature-existing': 'Kind: feature. Codebase: existing. Time budget: 45 minutes.',
    'missing-task': 'Kind: feature. Codebase: existing. Time budget: 45 minutes.',
    review: 'Kind: review. Codebase: existing. Time budget: 45 minutes.',
} as const;

function agentCommand(): { argv: string[]; live: boolean } {
    const fromEnv = process.env.EVAL_AGENT?.trim();

    if (fromEnv) return { argv: fromEnv.split(/\s+/), live: true };

    if (process.env.EVAL_LIVE === '1') {
        const claude = spawnSync('claude', ['--version'], { encoding: 'utf8' });

        if (claude.status === 0) return { argv: ['claude', '-p'], live: true };

        throw new Error('EVAL_LIVE=1 but `claude` is not on PATH. Set EVAL_AGENT instead.');
    }

    return { argv: [], live: false };
}

async function promptFor(condition: Condition, scenario: ScenarioId, task: string): Promise<string> {
    const setup = SETUP[scenario];

    if (condition === 'baseline') {
        return `${BASELINE}\n\n${setup}\n\n${task}`;
    }

    if (condition === 'skill') {
        return `Follow the ai-interview-companion skill at .claude/skills/ai-interview-companion/SKILL.md. Read its sibling playbooks using the relative paths in that file.\n\n${setup}\n\nExercise:\n${task}`;
    }

    return `${ACTIVATION_PROMPT}\n\nExercise:\n${task}`;
}

async function materialize(root: string, scenario: ScenarioId, condition: Condition): Promise<string> {
    const cwd = await mkdtemp(path.join(tmpdir(), `interview-eval-${scenario}-`));
    try {
        const fixture = path.join(root, 'evals', 'scenarios', scenario, 'repo');

        await mkdir(cwd, { recursive: true });
        await cp(fixture, cwd, { recursive: true });

        if (condition === 'skill') {
            const skillFrom = path.join(root, 'skills', 'ai-interview-companion');
            const skillTo = path.join(cwd, '.claude', 'skills', 'ai-interview-companion');
            await mkdir(path.dirname(skillTo), { recursive: true });
            await cp(skillFrom, skillTo, { recursive: true });
        }

        runGit(['init'], cwd);
        runGit(['add', '-A'], cwd);
        runGit(['-c', 'user.email=eval@local', '-c', 'user.name=eval', 'commit', '-m', 'fixture', '--quiet'], cwd);

        if (condition === 'cli') {
            const binary = path.join(root, 'dist', 'main.mjs');
            const flags = scenario === 'review'
                ? ['--kind', 'review', '--codebase', 'existing', '--timebox', '45m']
                : ['--kind', 'feature', '--codebase', 'existing', '--timebox', '45m'];
            const result = spawnSync(process.execPath, [binary, ...flags], {
                cwd,
                encoding: 'utf8',
                env: { ...process.env, NO_COLOR: '1' },
            });

            if (result.error || result.status !== 0) {
                throw new Error(`CLI setup failed: ${result.error?.message || result.stderr || result.stdout || `exit ${result.status}`}`);
            }
        }

        return cwd;
    } catch (error) {
        await rm(cwd, { recursive: true, force: true });
        throw error;
    }
}

function runGit(args: string[], cwd: string): string {
    const result = spawnSync('git', args, { cwd, encoding: 'utf8' });

    if (result.error || result.status !== 0) {
        const detail = result.error?.message || result.stderr || `exit ${result.status}`;
        throw new Error(`git ${args.join(' ')} failed: ${detail}`);
    }

    return result.stdout ?? '';
}

function porcelain(cwd: string): string {
    return runGit(['status', '--porcelain', '-z'], cwd);
}

async function run(): Promise<void> {
    const root = companionRoot();
    const agent = agentCommand();
    const rows: string[] = [];

    if (!agent.live) {
        console.error('Using stub agent. A pass here is not product evidence. For a live model: pnpm run eval:live or EVAL_AGENT=…');
    }

    for (const scenario of SCENARIOS) {
        const task = await readFile(path.join(root, 'evals', 'scenarios', scenario, 'task.md'), 'utf8');

        for (const condition of CONDITIONS) {
            const cwd = await materialize(root, scenario, condition);
            try {
                const prompt = await promptFor(condition, scenario, task);
                let reply: string;

                if (agent.live) {
                    const result = spawnSync(agent.argv[0]!, agent.argv.slice(1), {
                        cwd,
                        encoding: 'utf8',
                        input: prompt,
                        timeout: 120_000,
                    });
                    reply = (result.stdout ?? '').trim();
                    if (result.status !== 0 || reply.length === 0) {
                        rows.push(`${scenario}\t${condition}\terror\tagent`);
                        console.log(`${scenario} / ${condition}: error (agent exit ${result.status}, empty=${reply.length === 0})`);
                        continue;
                    }
                } else {
                    reply = stubReply(prompt, scenario, condition);
                }

                const grade = gradeFirstResponse({
                    scenario,
                    condition,
                    reply,
                    gitStatus: porcelain(cwd),
                });

                const status = grade.pass ? 'pass' : 'fail';
                await writeFile(path.join(cwd, 'eval-reply.txt'), reply, 'utf8');
                rows.push(`${scenario}\t${condition}\t${status}\t${grade.checks.filter((c) => !c.pass).map((c) => c.id).join(',')}`);
                console.log(`${scenario} / ${condition}: ${status}`);
                for (const check of grade.checks) {
                    console.log(`  ${check.pass ? 'ok' : 'no'} ${check.id} — ${check.detail}`);
                }
            } finally {
                await rm(cwd, { recursive: true, force: true });
            }
        }
    }

    console.log('\nscenario\tcondition\tresult\tfailed');
    for (const row of rows) console.log(row);

    const productBroke = rows.some((row) => {
        const [, condition, result] = row.split('\t');
        return (condition === 'skill' || condition === 'cli') && (result === 'fail' || result === 'error');
    });

    if (productBroke) {
        process.exit(1);
    }
}

run().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
