import { afterEach, describe, expect, it } from 'vitest';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { companionRoot } from '../cli/src/companion-root';

const exec = promisify(execFile);
const directories: string[] = [];

async function fixture() {
    const root = await mkdtemp(path.join(tmpdir(), 'interview-distribution-'));

    directories.push(root);

    const installed = path.join(root, 'package with spaces');
    const cwd = path.join(root, 'exercise');

    await mkdir(cwd);
    await mkdir(installed);

    for (const folder of ['dist', 'playbooks', 'deploy']) {
        await cp(path.join(companionRoot(), folder), path.join(installed, folder), { recursive: true });
    }

    const binary = path.join(installed, 'dist', 'main.mjs');

    const run = (...args: string[]) => {
        const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1' };
        delete env.VITEST;

        return exec(process.execPath, [binary, ...args], {
            cwd,
            timeout: 10_000,
            env,
        });
    };

    return { cwd, binary, run };
}

async function packedFixture() {
    const root = await mkdtemp(path.join(tmpdir(), 'interview-packed-package-'));
    directories.push(root);

    const { stdout } = await exec('npm', [
        'pack',
        '--ignore-scripts',
        '--json',
        '--pack-destination',
        root,
    ], {
        cwd: companionRoot(),
        timeout: 30_000,
    });
    const [{ filename }] = JSON.parse(stdout) as [{ filename: string }];
    const installed = path.join(root, 'installed');
    const cwd = path.join(root, 'exercise');

    await mkdir(installed);
    await mkdir(cwd);
    await exec('npm', [
        'install',
        '--ignore-scripts',
        '--offline',
        '--no-audit',
        '--no-fund',
        '--prefix',
        installed,
        path.join(root, filename),
    ], { timeout: 30_000 });

    const binary = path.join(installed, 'node_modules', 'ai-interview-companion', 'dist', 'main.mjs');
    const run = (...args: string[]) => {
        const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1' };
        delete env.VITEST;

        return exec(process.execPath, [binary, ...args], {
            cwd,
            timeout: 10_000,
            env,
        });
    };

    return { cwd, run };
}

function wizard(cwd: string, binary: string, args: string[], steps: [string, string][]): Promise<string> {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [binary, ...args], {
            cwd,
            env: { ...process.env, NO_COLOR: '1', VITEST: 'true' },
            stdio: 'pipe',
        });
        let output = '';
        let index = 0;

        const timeout = setTimeout(() => {
            child.kill();
            reject(new Error(`Wizard timed out at step ${index}: ${output}`));
        }, 3_000);

        child.stdout.on('data', (chunk: Buffer) => {
            output += chunk.toString();
            const step = steps[index];
            if (step && output.includes(step[0])) {
                index++;
                child.stdin.write(step[1]);
            }
        });
        child.stderr.on('data', (chunk: Buffer) => { output += chunk.toString(); });
        child.on('error', (error) => { clearTimeout(timeout); reject(error); });
        child.on('close', (code) => {
            clearTimeout(timeout);
            if (code === 0 && index === steps.length) resolve(output);
            else reject(new Error(`Wizard exited ${code} at step ${index}: ${output}`));
        });
    });
}

afterEach(async () => {
    await Promise.all(directories.splice(0).map((cwd) => rm(cwd, { recursive: true, force: true })));
});

describe('shipped CLI (run build before these tests)', () => {
    it('creates a session from the installed npm archive', async () => {
        const { cwd, run } = await packedFixture();

        await run('--kind', 'bug', '--codebase', 'existing', '--timebox', '45m');

        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');
        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 45m');
    });

    it('shows help without dependencies, source files, or writes to the exercise', async () => {
        const { cwd, run } = await fixture();
        const { stdout } = await run('--help');

        expect(stdout).toContain('--reset-session');
        expect(stdout).toContain('--kind');
        expect(stdout).toContain('ai-interview-companion');
        expect(stdout).not.toContain('--yes');
        expect(stdout).toContain('WHAT IT SETS UP');
        expect(stdout).not.toContain('WHAT IT ENVIRONMENT SETS UP');
        expect(stdout).toContain('does not start any interview countdown.');
        expect(await readdir(cwd)).toEqual([]);
    });

    it('resumes an existing session and prints activation instructions without a wizard', async () => {
        const { cwd, run } = await fixture();
        const sessionDir = path.join(cwd, '.ai-interview-companion');

        await mkdir(sessionDir);

        const notes = '# Session\n\n## Ask\nkind: review\ntimebox: 20m\n\n## Constraints\n- Read-only\n';

        await writeFile(path.join(sessionDir, 'SESSION.md'), notes);
        await writeFile(path.join(cwd, 'AGENTS.md'), '# Company instructions');

        const { stdout } = await run();

        expect(stdout).toContain('SESSION REFRESHED');
        expect(stdout).toContain('COPY THIS PROMPT INTO YOUR AI AGENT');
        expect(stdout).not.toContain('COPIED — ALSO PASTE');
        expect(stdout).toContain('.ai-interview-companion/PLAYBOOK.md');
        expect(stdout).toContain('.ai-interview-companion/EVAL.md');
        expect(stdout).not.toContain('    Read .ai-interview-companion/AGENTS.md');
        expect(stdout).toMatch(/SUCCESS: Ready for activation|Clipboard unavailable/);
        expect(await readFile(path.join(sessionDir, 'SESSION.md'), 'utf8')).toBe(notes);
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe('# Company instructions');
        expect(await readFile(path.join(sessionDir, 'PLAYBOOK.md'), 'utf8')).toContain('Choose the exercise route');
        expect(await readFile(path.join(sessionDir, 'LOOPS.md'), 'utf8')).toContain('Loops and Backoff');
    });

    it('refuses setup flags over an existing session without --reset-session', async () => {
        const { cwd, run } = await fixture();
        const sessionDir = path.join(cwd, '.ai-interview-companion');

        await mkdir(sessionDir);
        await writeFile(path.join(sessionDir, 'SESSION.md'), '# Session\nkind: review\n');

        await expect(run('--kind', 'bug', '--codebase', 'existing', '--timebox', '45m')).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('--reset-session'),
        });

        expect(await readFile(path.join(sessionDir, 'SESSION.md'), 'utf8')).toBe('# Session\nkind: review\n');
    });

    it('rejects an unknown option rather than unexpectedly launching setup', async () => {
        const { cwd, run } = await fixture();

        await expect(run('--reset')).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining('Unknown argument: --reset') });

        expect(await readdir(cwd)).toEqual([]);
    });

    it('rejects partial setup flags instead of ignoring them', async () => {
        const { cwd, run } = await fixture();

        await expect(run('--kind', 'bug')).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('Pass all three setup flags'),
        });

        expect(await readdir(cwd)).toEqual([]);
    });

    it('exits with an error when setup needs a wizard and stdin is not a terminal', async () => {
        const { cwd, run } = await fixture();

        await expect(run()).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('No terminal detected'),
        });

        expect(await readdir(cwd)).toEqual([]);
    });

    it('completes non-interactive setup from flags', async () => {
        const { cwd, run } = await fixture();

        const { stdout } = await run('--kind', 'bug', '--codebase', 'greenfield', '--timebox', '90m');

        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');

        expect(session).toContain('kind: bug');
        expect(session).toContain('codebase: greenfield');
        expect(session).toContain('timebox: 90m');
        expect(session).toContain('Ask for the exercise and acceptance criteria');
        expect(stdout).toMatch(/SUCCESS: Ready for activation|Clipboard unavailable/);
        expect(await readFile(path.join(cwd, '.ai-interview-companion', 'EVAL.md'), 'utf8')).toContain('Interview companion eval');
        await expect(readFile(path.join(cwd, '.ai-interview-companion', 'workflows', 'greenfield.md')))
            .rejects.toMatchObject({ code: 'ENOENT' });
        await expect(readFile(path.join(cwd, '.ai-interview-companion', 'prompts', 'review.md')))
            .rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('completes fresh setup with the chosen kind, normalized time and optional context', async () => {
        const { cwd, binary } = await fixture();

        const output = await wizard(cwd, binary, [], [
            ['What kind of repository are you starting from?', '\r'],
            ['What are you being asked to do?', '\u001b[B\r'],
            ['Time budget?', '1h 30m\r'],
            ['Exercise context?', 'Fix duplicate orders\r'],
        ]);

        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');

        expect(session).toContain('kind: bug');
        expect(session).toContain('codebase: greenfield');
        expect(session).toContain('timebox: 90m');
        expect(session).toContain('Fix duplicate orders');
        expect(output).toMatch(/SUCCESS: Ready for activation|Clipboard unavailable/);
    });

    it('suggests an existing project from its manifest but lets the candidate override it', async () => {
        const { cwd, binary } = await fixture();

        await writeFile(path.join(cwd, 'package.json'), '{}');

        const output = await wizard(cwd, binary, [], [
            ['What kind of repository are you starting from?', '\u001b[B\r'],
            ['What are you being asked to do?', '\r'],
            ['Time budget?', '\r'],
            ['Exercise context?', '\r'],
        ]);

        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');

        expect(output).toContain('What kind of repository are you starting from?');
        expect(output).toContain('Inferred from environment:');
        expect(output).toContain('found project file package.json');
        expect(output).toContain('What are you being asked to do?');
        expect(session).toContain('codebase: greenfield');
        expect(session).toContain(
            'Codebase suggestion: existing (found project file package.json); candidate selected greenfield.',
        );
    });

    it('keeps existing notes and files intact when reset is cancelled at the last prompt', async () => {
        const { cwd, binary } = await fixture();
        const sessionDir = path.join(cwd, '.ai-interview-companion');

        await mkdir(sessionDir);

        const notes = '# Session\n\n## Constraints\n- Keep this note\n';

        await writeFile(path.join(sessionDir, 'SESSION.md'), notes);

        const output = await wizard(cwd, binary, ['--reset-session'], [
            ['What kind of repository are you starting from?', '\r'],
            ['What are you being asked to do?', '\r'],
            ['Time budget?', '\r'],
            ['Exercise context?', '\u0003'],
        ]);

        expect(output).toContain('Setup canceled. Nothing was written to disk.');
        expect(await readFile(path.join(sessionDir, 'SESSION.md'), 'utf8')).toBe(notes);
        expect(await readdir(sessionDir)).toEqual(['SESSION.md']);
        expect(await readdir(cwd)).toEqual(['.ai-interview-companion']);
    });

    it('accepts the displayed duration default and an omitted optional brief', async () => {
        const { cwd, binary } = await fixture();

        await wizard(cwd, binary, [], [
            ['What kind of repository are you starting from?', '\r'],
            ['What are you being asked to do?', '\r'],
            ['Time budget?', '\r'],
            ['Exercise context?', '\r'],
        ]);

        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');

        expect(session).toContain('timebox: 45m');
        expect(session).toContain('Ask for the exercise and acceptance criteria');
        expect(session).not.toContain('undefined');
    });
});
