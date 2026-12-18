import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { prepare, readSafeSession, readSession, type SessionInput } from '../cli/src/prepare';

const directories: string[] = [];
const input: SessionInput = { kind: 'bug', timebox: '45m' };

async function exercise(): Promise<string> {
    const cwd = await mkdtemp(path.join(tmpdir(), 'ai-interview-companion-'));
    directories.push(cwd);
    return cwd;
}

async function gitExercise(): Promise<string> {
    const cwd = await exercise();
    const result = spawnSync('git', ['init', '-q'], { cwd, encoding: 'utf8' });
    if (result.status !== 0) throw new Error(result.stderr);
    return cwd;
}

afterEach(async () => {
    await Promise.all(directories.splice(0).map((cwd) => rm(cwd, { recursive: true, force: true })));
});

describe('optional session notes', () => {
    it('saves kind and timebox in an ignored session file', async () => {
        const cwd = await gitExercise();

        await expect(prepare(cwd, input)).resolves.toBe(true);

        const session = await readSession(cwd);
        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 45m');
        expect(await readSafeSession(cwd)).toBe(session);
        expect(await readdir(path.join(cwd, '.ai-interview-companion'))).toEqual(['SESSION.md']);
        await expect(access(path.join(cwd, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });
        expect(spawnSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' }).stdout).toBe('');
    });

    it('preserves existing notes byte for byte on rerun', async () => {
        const cwd = await gitExercise();
        await prepare(cwd, input);

        const file = path.join(cwd, '.ai-interview-companion', 'SESSION.md');
        const notes = `${await readFile(file, 'utf8')}\n## Constraints\n- Keep this note\n`;
        await writeFile(file, notes);

        await expect(prepare(cwd, { kind: 'design', timebox: '20m' })).resolves.toBe(true);
        expect(await readFile(file, 'utf8')).toBe(notes);
        const exclude = await readFile(path.join(cwd, '.git', 'info', 'exclude'), 'utf8');
        expect(exclude.match(/^\.ai-interview-companion\/$/gm)).toHaveLength(1);
    });

    it('keeps a session in a nested exercise folder ignored', async () => {
        const repo = await gitExercise();
        const cwd = path.join(repo, 'exercises', 'checkout');
        await mkdir(cwd, { recursive: true });

        await expect(prepare(cwd, input)).resolves.toBe(true);
        expect(await readSession(cwd)).toContain('kind: bug');
        expect(spawnSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' }).stdout).toBe('');
    });

    it('prints safely without creating files outside a Git checkout', async () => {
        const cwd = await exercise();
        const gitignore = path.join(cwd, '.gitignore');
        await writeFile(gitignore, 'keep-me\n');

        await expect(prepare(cwd, input)).resolves.toBe(false);
        expect(await readFile(gitignore, 'utf8')).toBe('keep-me\n');
        expect(await readdir(cwd)).toEqual(['.gitignore']);
    });

    it('does not save notes when Git rules expose the session', async () => {
        const cwd = await gitExercise();
        await writeFile(path.join(cwd, '.gitignore'), '.ai-interview-companion/\n!.ai-interview-companion/\n');

        await expect(prepare(cwd, input)).resolves.toBe(false);
        await expect(readSession(cwd)).resolves.toBeUndefined();
    });

    it('does not use a session that Git already tracks', async () => {
        const cwd = await gitExercise();
        const directory = path.join(cwd, '.ai-interview-companion');
        await mkdir(directory);
        await writeFile(path.join(directory, 'SESSION.md'), '# Existing notes\n');
        spawnSync('git', ['add', '.ai-interview-companion/SESSION.md'], { cwd, encoding: 'utf8' });

        await expect(prepare(cwd, input)).resolves.toBe(false);
        await expect(readSafeSession(cwd)).resolves.toBeUndefined();
        expect(await readFile(path.join(directory, 'SESSION.md'), 'utf8')).toBe('# Existing notes\n');
    });

    it('refuses a linked session directory', async () => {
        const cwd = await gitExercise();
        const outside = await exercise();
        const outsideFile = path.join(outside, 'SESSION.md');
        await writeFile(outsideFile, 'Keep this file.\n');
        await symlink(outside, path.join(cwd, '.ai-interview-companion'));

        await expect(prepare(cwd, input)).rejects.toThrow('symbolic link');
        expect(await readFile(outsideFile, 'utf8')).toBe('Keep this file.\n');

        const second = await gitExercise();
        const directory = path.join(second, '.ai-interview-companion');
        await mkdir(directory);
        await symlink(outsideFile, path.join(directory, 'SESSION.md'));
        await expect(prepare(second, input)).rejects.toThrow('symbolic link');
        expect(await readFile(outsideFile, 'utf8')).toBe('Keep this file.\n');
    });
});
