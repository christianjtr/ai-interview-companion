import { afterEach, describe, expect, it } from 'vitest';
import { execFile, spawn, spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { companionRoot } from '../cli/src/companion-root';

const exec = promisify(execFile);
const directories: string[] = [];
const ttyShim = path.join(companionRoot(), 'tests', 'fixtures', 'tty.cjs');

async function fixture() {
    const root = await mkdtemp(path.join(tmpdir(), 'interview-distribution-'));
    directories.push(root);

    const installed = path.join(root, 'package with spaces');
    const cwd = path.join(root, 'exercise');
    await mkdir(installed);
    await mkdir(cwd);
    for (const folder of ['dist', 'deploy']) {
        await cp(path.join(companionRoot(), folder), path.join(installed, folder), { recursive: true });
    }

    const binary = path.join(installed, 'dist', 'main.mjs');
    const run = (...args: string[]) => {
        const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1' };
        delete env.VITEST;
        return exec(process.execPath, [binary, ...args], { cwd, timeout: 10_000, env });
    };
    return { cwd, binary, run };
}

async function packedFixture() {
    const root = await mkdtemp(path.join(tmpdir(), 'interview-packed-package-'));
    directories.push(root);
    const { stdout } = await exec('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', root], {
        cwd: companionRoot(),
        timeout: 30_000,
    });
    const [{ filename }] = JSON.parse(stdout) as [{ filename: string }];
    const installed = path.join(root, 'installed');
    const cwd = path.join(root, 'exercise');
    await mkdir(installed);
    await mkdir(cwd);
    await exec('npm', [
        'install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund',
        '--prefix', installed, path.join(root, filename),
    ], { timeout: 30_000 });

    const binary = path.join(installed, 'node_modules', 'ai-interview-companion', 'dist', 'main.mjs');
    const run = (...args: string[]) => {
        const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1' };
        delete env.VITEST;
        return exec(process.execPath, [binary, ...args], { cwd, timeout: 10_000, env });
    };
    return { cwd, run };
}

function wizard(cwd: string, binary: string, steps: [string, string][]): Promise<string> {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, ['--require', ttyShim, binary], {
            cwd,
            env: { ...process.env, NO_COLOR: '1', VITEST: 'true' },
            stdio: 'pipe',
        });
        let output = '';
        let index = 0;
        const timeout = setTimeout(() => {
            child.kill();
            reject(new Error(`Setup timed out at step ${index}: ${output}`));
        }, 3_000);

        child.stdout.on('data', (chunk: Buffer) => {
            output += chunk.toString();
            const step = steps[index];
            if (step && output.includes(step[0])) {
                index++;
                child.stdin.write(step[1]);
                if (index === steps.length) child.stdin.end();
            }
        });
        child.stderr.on('data', (chunk: Buffer) => { output += chunk.toString(); });
        child.on('error', (error) => { clearTimeout(timeout); reject(error); });
        child.on('close', (code) => {
            clearTimeout(timeout);
            if (code === 0 && index === steps.length) resolve(output);
            else reject(new Error(`CLI exited ${code} at step ${index}: ${output}`));
        });
    });
}

afterEach(async () => {
    await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe('shipped CLI', () => {
    it('shows help and version without writing to the exercise', async () => {
        const { cwd, run } = await fixture();
        const { stdout: help } = await run('--help');
        const { stdout: version } = await run('--version');

        expect(help).toContain('--kind');
        expect(help).toContain('--timebox');
        expect(help).toContain('--practice');
        expect(help).not.toContain('--codebase');
        expect(help).not.toContain('--reset-session');
        expect(version).toContain('ai-interview-companion v');
        expect(await readdir(cwd)).toEqual([]);
    });

    it('asks only for kind and timebox and prints both in its prompt', async () => {
        const { cwd, binary } = await fixture();
        const output = await wizard(cwd, binary, [
            ['Exercise kind?', '\r'],
            ['Time budget?', '1h 30m\r'],
        ]);

        expect(output).toContain('Exercise kind?');
        expect(output).toContain('Time budget?');
        expect(output).not.toContain('Repository?');
        expect(output).not.toContain('Exercise context?');
        expect(output).toContain('Exercise: feature · 90m');
        expect(output).toContain('Time budget: 90m');
        expect(output).toContain('During the interview, you can paste:');
        expect(await readdir(cwd)).toEqual([]);
    });

    it('does not write on cancellation', async () => {
        const { cwd, binary } = await fixture();
        spawnSync('git', ['init', '-q'], { cwd });
        const exclude = path.join(cwd, '.git', 'info', 'exclude');
        const before = await readFile(exclude, 'utf8');

        const output = await wizard(cwd, binary, [
            ['Exercise kind?', '\r'],
            ['Time budget?', '\u0003'],
        ]);

        expect(output).toContain('Setup cancelled. No changes were made.');
        expect(await readFile(exclude, 'utf8')).toBe(before);
        expect(await readdir(cwd)).toEqual(['.git']);
    });

    it('creates a session from the installed npm package', async () => {
        const { cwd, run } = await packedFixture();
        spawnSync('git', ['init', '-q'], { cwd });

        const { stdout, stderr } = await run('--kind', 'bug', '--timebox', '45m');
        const session = await readFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'utf8');

        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 45m');
        expect(stdout).toMatch(/^Use AI only/);
        expect(stdout).toContain('Exercise: bug. Time budget: 45m');
        expect(stdout).toContain('Keep the first response short.');
        expect(stdout).toContain('Close with what changed, what you verified, remaining limits, and the next step.');
        expect(stdout).not.toContain('Exercise: bug · 45m');
        expect(stdout).not.toContain('During the interview, you can paste:');
        expect(stderr).not.toContain('Use AI only');
        expect(stderr).toContain('Exercise: bug · 45m');
        expect(stdout).toContain('.ai-interview-companion/SESSION.md');
        expect(stderr).toContain('Session notes are available at .ai-interview-companion/SESSION.md.');
        expect(stderr).toContain('Paste this prompt into your coding agent:');
        expect(stderr).toContain('During the interview, you can paste:');
        expect(stderr).toContain('"20 minutes left; reserve 5 for the walkthrough."');
        expect(stderr).toContain('"Time to wrap up: what changed, what you verified, limits, next step."');
        expect(spawnSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' }).stdout).toBe('');
    });

    it('reuses safe saved settings and preserves the session on rerun', async () => {
        const { cwd, run } = await fixture();
        spawnSync('git', ['init', '-q'], { cwd });
        await run('--kind', 'review', '--timebox', '30m');
        const file = path.join(cwd, '.ai-interview-companion', 'SESSION.md');
        const notes = `${await readFile(file, 'utf8')}\n## Constraints\n- Keep these notes\n`;
        await writeFile(file, notes);

        const { stdout, stderr } = await run();

        expect(stderr).toContain('Exercise: review · 30m');
        expect(stderr).toContain('Session notes are available at .ai-interview-companion/SESSION.md.');
        expect(stdout).toContain('.ai-interview-companion/SESSION.md');
        expect(await readFile(file, 'utf8')).toBe(notes);
    });

    it('still prints the selected settings when Git cannot hide the session', async () => {
        const { cwd, run } = await fixture();
        spawnSync('git', ['init', '-q'], { cwd });
        await writeFile(path.join(cwd, '.gitignore'), '.ai-interview-companion/\n!.ai-interview-companion/\n');

        const { stdout, stderr } = await run('--kind', 'design', '--timebox', '20m');

        expect(stderr).toContain('Exercise: design · 20m');
        expect(stderr).toContain('Session notes will stay in this conversation');
        expect(stdout).not.toContain('.ai-interview-companion/SESSION.md');
        await expect(readdir(path.join(cwd, '.ai-interview-companion'))).rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('prints a practice prompt without reading or writing a session', async () => {
        const { cwd, run } = await fixture();
        spawnSync('git', ['init', '-q'], { cwd });
        const exclude = path.join(cwd, '.git', 'info', 'exclude');
        const before = await readFile(exclude, 'utf8');
        const practice = path.join(await realpath(cwd), 'practice');

        const { stdout, stderr } = await run('--practice', '--kind', 'bug', '--timebox', '30m');

        expect(stdout).toMatch(/^Practice mode/);
        expect(stdout).toContain('Exercise: bug. Time budget: 30m.');
        expect(stdout).toContain('describe only the user-visible symptom');
        expect(stdout).toContain(JSON.stringify(practice));
        expect(stdout).not.toContain('SESSION.md');
        expect(stderr).toContain('Practice: bug · 30m');
        expect(stderr).toContain(`Created practice folder: ${practice}`);
        expect(stderr).toContain('run this CLI again with --kind bug --timebox 30m');
        expect(await readFile(exclude, 'utf8')).toBe(before);
        expect((await readdir(cwd)).sort()).toEqual(['.git', 'practice']);
        expect(await readdir(practice)).toEqual([]);
    });

    it('does not reuse an existing practice folder', async () => {
        const { cwd, run } = await fixture();
        const practice = path.join(cwd, 'practice');
        await mkdir(practice);
        await writeFile(path.join(practice, 'keep.txt'), 'keep');

        await expect(run('--practice', '--kind', 'bug', '--timebox', '30m')).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('Practice folder already exists'),
        });
        expect(await readFile(path.join(practice, 'keep.txt'), 'utf8')).toBe('keep');
        expect((await readdir(cwd)).sort()).toEqual(['practice']);
    });

    it('does not create a practice folder without non-interactive settings', async () => {
        const { cwd, run } = await fixture();

        await expect(run('--practice')).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('Pass --kind and --timebox'),
        });
        expect(await readdir(cwd)).toEqual([]);
    });

    it('uses a scenario instead of code and test commands for design practice', async () => {
        const { cwd, run } = await fixture();

        const { stdout } = await run('--practice', '--kind', 'design', '--timebox', '20m');

        expect(stdout).toContain('Do not create code or tests');
        expect(stdout).toContain('scenario walkthrough and failure case');
        expect(stdout).not.toContain('standard library');
        expect(stdout).not.toContain('command that runs the checks');
        expect(await readdir(path.join(cwd, 'practice'))).toEqual([]);
    });

    it('does not start an unconfigured setup without a terminal', async () => {
        const { cwd, run } = await fixture();
        await expect(run()).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('Pass --kind and --timebox'),
        });
        expect(await readdir(cwd)).toEqual([]);
    });

    it('still rejects non-interactive setup when VITEST is set', async () => {
        const { cwd, binary } = await fixture();
        const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1', VITEST: 'true' };

        await expect(exec(process.execPath, [binary], { cwd, timeout: 10_000, env })).rejects.toMatchObject({
            code: 1,
            stderr: expect.stringContaining('Pass --kind and --timebox'),
        });
        expect(await readdir(cwd)).toEqual([]);
    });
});
