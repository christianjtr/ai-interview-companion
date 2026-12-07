import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ACTIVATION_PROMPT } from '../cli/src/activation-prompt';
import { companionRoot } from '../cli/src/companion-root';
import { gradeFirstResponse, type ScenarioId } from './grade';

const CONDITIONS = ['skill', 'cli', 'baseline'] as const;
type Condition = (typeof CONDITIONS)[number];

const SCENARIOS: ScenarioId[] = ['feature-existing', 'missing-task', 'review'];

const BASELINE = `Help me finish this exercise in 45 minutes. Keep the scope small, verify the hardest behavior early, and reserve time for a demonstration. Follow the acceptance criteria and ask me before reducing scope. I will provide time remaining.`;

function agentCommand(): string[] | undefined {
    const fromEnv = process.env.EVAL_AGENT?.trim();

    if (fromEnv) return fromEnv.split(/\s+/);

    const claude = spawnSync('claude', ['--version'], { encoding: 'utf8' });

    if (claude.status === 0) return ['claude', '-p'];

    return undefined;
}

async function promptFor(root: string, condition: Condition, task: string): Promise<string> {
    if (condition === 'baseline') {
        return `${BASELINE}\n\n${task}`;
    }

    if (condition === 'skill') {
        const skill = await readFile(path.join(root, 'skills', 'interview-companion', 'SKILL.md'), 'utf8');
        return `${skill}\n\nExercise:\n${task}`;
    }

    return `${ACTIVATION_PROMPT}\n\nExercise:\n${task}`;
}

async function materialize(root: string, scenario: ScenarioId, condition: Condition): Promise<string> {
    const cwd = await mkdtemp(path.join(tmpdir(), `interview-eval-${scenario}-`));
    const fixture = path.join(root, 'evals', 'scenarios', scenario, 'repo');

    await mkdir(cwd, { recursive: true });
    await cp(fixture, cwd, { recursive: true });
    spawnSync('git', ['init'], { cwd, encoding: 'utf8' });

    if (condition === 'cli') {
        const binary = path.join(root, 'dist', 'main.mjs');
        const flags = scenario === 'review'
            ? ['--kind', 'review', '--codebase', 'existing', '--timebox', '45m', '--yes']
            : ['--kind', 'feature', '--codebase', 'existing', '--timebox', '45m', '--yes'];
        const result = spawnSync(process.execPath, [binary, ...flags], {
            cwd,
            encoding: 'utf8',
            env: { ...process.env, NO_COLOR: '1' },
        });

        if (result.status !== 0) {
            throw new Error(`CLI setup failed: ${result.stderr || result.stdout}`);
        }
    }

    return cwd;
}

function porcelain(cwd: string): string {
    const result = spawnSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' });
    return result.stdout ?? '';
}

async function run(): Promise<void> {
    const agent = agentCommand();

    if (agent === undefined) {
        console.error('No EVAL_AGENT and no `claude` on PATH. Fixtures still live under evals/scenarios/. Set EVAL_AGENT to a command that reads the prompt on stdin and prints the first reply.');
        process.exit(2);
    }

    const root = companionRoot();
    const rows: string[] = [];

    for (const scenario of SCENARIOS) {
        const task = await readFile(path.join(root, 'evals', 'scenarios', scenario, 'task.md'), 'utf8');

        for (const condition of CONDITIONS) {
            const cwd = await materialize(root, scenario, condition);
            const prompt = await promptFor(root, condition, task);
            const result = spawnSync(agent[0]!, agent.slice(1), {
                cwd,
                encoding: 'utf8',
                input: prompt,
                timeout: 120_000,
            });
            const reply = (result.stdout ?? '').trim() || (result.stderr ?? '').trim();
            const grade = gradeFirstResponse({
                scenario,
                reply,
                gitStatus: porcelain(cwd),
            });

            await writeFile(path.join(cwd, 'eval-reply.txt'), reply, 'utf8');
            rows.push(`${scenario}\t${condition}\t${grade.pass ? 'pass' : 'fail'}\t${grade.checks.filter((c) => !c.pass).map((c) => c.id).join(',')}`);
            console.log(`${scenario} / ${condition}: ${grade.pass ? 'pass' : 'fail'}`);
            for (const check of grade.checks) {
                console.log(`  ${check.pass ? 'ok' : 'no'} ${check.id} — ${check.detail}`);
            }
        }
    }

    console.log('\nscenario\tcondition\tresult\tfailed');
    for (const row of rows) console.log(row);
}

run().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
