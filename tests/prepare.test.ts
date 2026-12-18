import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { access, chmod, mkdir, mkdtemp, readFile, readdir, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { prepare, readSession, type SessionInput } from '../cli/src/prepare';

const directories: string[] = [];
const input: SessionInput = {
    kind: 'bug',
    codebase: 'existing',
    timebox: '30m',
    assessment: 'Candidate selected bug in an existing repository.',
    context: 'Fix duplicate checkout requests. Acceptance: one order per idempotency key.',
};

async function exercise(): Promise<string> {
    const cwd = await mkdtemp(path.join(tmpdir(), 'ai-interview-companion-'));
    directories.push(cwd);
    return cwd;
}

afterEach(async () => {
    await Promise.all(directories.splice(0).map((cwd) => rm(cwd, { recursive: true, force: true })));
});

describe('preparing the companion', () => {
    it('installs linked guidance and saves optional exercise context in the session', async () => {
        const cwd = await exercise();

        expect(await prepare(cwd, input)).toEqual({ wrotePointer: true, preservedSession: false });

        const base = path.join(cwd, '.ai-interview-companion');
        const files = await readdir(base, { recursive: true });
        expect(files.filter((name) => name.endsWith('.md'))).toHaveLength(7);

        for (const file of files.filter((name) => name.endsWith('.md'))) {
            const content = await readFile(path.join(base, file), 'utf8');

            for (const link of content.matchAll(/\]\(([^)]+)\)/g)) {
                const target = link[1]!;

                if (/^https?:/.test(target)) continue;

                const resolved = path.resolve(base, path.dirname(file), target);

                expect(path.relative(base, resolved)).not.toMatch(/^\.\./);

                await expect(access(resolved)).resolves.toBeUndefined();
            }
        }
        const session = await readSession(cwd);

        await expect(access(path.join(base, 'EVAL.md'))).resolves.toBeUndefined();
        await expect(access(path.join(base, 'workflows', 'existing-codebase.md'))).rejects.toMatchObject({ code: 'ENOENT' });
        await expect(access(path.join(base, 'prompts', 'review.md'))).rejects.toMatchObject({ code: 'ENOENT' });
        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 30m');
        expect(session).toContain('first evidence: the cheapest reliable reproduction');
        expect(session).toContain(input.context);
        expect(session).not.toContain('{{brief}}');
        expect(session).not.toContain('{{setup}}');
        expect(session).toContain('Not started by setup');
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toContain('.ai-interview-companion/SESSION.md');

        await expect(access(path.join(cwd, '.gitignore'))).rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('preserves company instructions and legacy session notes byte for byte on rerun', async () => {
        const cwd = await exercise();
        const company = '# Company rules\nUse the existing test runner.\n';

        await writeFile(path.join(cwd, 'AGENTS.md'), company);
        await writeFile(path.join(cwd, '.gitignore'), 'node_modules/');
        await prepare(cwd, input);

        const notes = '# Session\n\n## Ask\nkind: bug\ntimebox: 30m\n\n## Constraints\n- No network\n\n## Reversals\n- Keep the old API\n\n## Deferred\n- UI polish\n';

        await writeFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), notes);

        expect(await prepare(cwd)).toEqual({ wrotePointer: false, preservedSession: true });

        await prepare(cwd, { ...input, kind: 'design' });

        expect(await readSession(cwd)).toBe(notes);
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe(company);
        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('node_modules/\n.ai-interview-companion/\n');
    });

    it('does not append a second gitignore entry when a slash variant already exists', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, '.gitignore'), '/.ai-interview-companion\n');
        await prepare(cwd, input);

        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('/.ai-interview-companion\n/AGENTS.md\n');
    });

    it('leaves legacy sessions untouched without loading them', async () => {
        const cwd = await exercise();
        const legacySession = path.join(cwd, '.interview-companion', 'SESSION.md');
        const notes = '# Legacy session\nKeep these notes.\n';

        await mkdir(path.dirname(legacySession), { recursive: true });
        await writeFile(legacySession, notes);
        await expect(readSession(cwd)).resolves.toBeUndefined();

        await prepare(cwd, input);

        expect(await readFile(legacySession, 'utf8')).toBe(notes);
        expect(await readSession(cwd)).toContain('kind: bug');
    });

    it('ignores the harness in .git/info/exclude when the exercise is a git repo', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, '.gitignore'), 'node_modules/\n');
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        spawnSync('git', ['add', '.gitignore'], { cwd, encoding: 'utf8' });
        spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', 'commit', '-m', 'fixture'], {
            cwd,
            encoding: 'utf8',
        });
        await prepare(cwd, input);

        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('node_modules/\n');
        const exclude = await readFile(path.join(cwd, '.git', 'info', 'exclude'), 'utf8');
        expect(exclude).toContain('.ai-interview-companion/');
        expect(exclude).toContain('/AGENTS.md');
        expect(spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' }).stdout).toBe('');
    });

    it('does not ignore a pre-existing root AGENTS.md', async () => {
        const cwd = await exercise();
        const company = '# Company instructions\n';

        await writeFile(path.join(cwd, 'AGENTS.md'), company);
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        await prepare(cwd, input);

        const exclude = await readFile(path.join(cwd, '.git', 'info', 'exclude'), 'utf8');
        expect(exclude).toContain('.ai-interview-companion/');
        expect(exclude).not.toContain('/AGENTS.md');
    });

    it('removes a newly generated pointer if adding its ignore rule fails', async () => {
        const cwd = await exercise();
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        const excludePath = path.join(cwd, '.git', 'info', 'exclude');
        await writeFile(excludePath, '.ai-interview-companion/\n');
        await chmod(excludePath, 0o444);

        try {
            await expect(prepare(cwd, input)).rejects.toMatchObject({ code: 'EACCES' });
            await expect(access(path.join(cwd, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });
            expect(await readFile(excludePath, 'utf8')).toBe('.ai-interview-companion/\n');
        } finally {
            await chmod(excludePath, 0o644);
        }

        await prepare(cwd, input);

        expect(await readFile(excludePath, 'utf8')).toContain('/AGENTS.md');
        expect(spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' }).stdout).toBe('');
    });

    it('ignores a generated pointer when setup runs below the Git root', async () => {
        const repo = await exercise();
        const cwd = path.join(repo, 'exercises', 'checkout');

        await mkdir(cwd, { recursive: true });
        spawnSync('git', ['init'], { cwd: repo, encoding: 'utf8' });
        await prepare(cwd, input);

        const exclude = spawnSync('git', ['rev-parse', '--git-path', 'info/exclude'], {
            cwd: repo,
            encoding: 'utf8',
        }).stdout.trim();

        expect(await readFile(path.resolve(repo, exclude), 'utf8')).toContain('/exercises/checkout/AGENTS.md');
        expect(spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repo, encoding: 'utf8' }).stdout).toBe('');
    });

    it('does not hide another worktree AGENTS.md through the shared exclude file', async () => {
        const repo = await exercise();
        const worktree = `${repo}-worktree`;
        directories.push(worktree);

        spawnSync('git', ['init', repo], { encoding: 'utf8' });
        spawnSync('git', ['-C', repo, '-c', 'user.name=test', '-c', 'user.email=test@example.com', 'commit', '--allow-empty', '-m', 'init'], {
            encoding: 'utf8',
        });
        const added = spawnSync('git', ['-C', repo, 'worktree', 'add', '--detach', worktree], { encoding: 'utf8' });
        expect(added.status).toBe(0);
        expect((await stat(path.join(worktree, '.git'))).isFile()).toBe(true);

        await writeFile(path.join(worktree, '.gitignore'), 'keep-me\n');
        await prepare(repo, input);

        const exclude = spawnSync('git', ['rev-parse', '--git-path', 'info/exclude'], {
            cwd: worktree,
            encoding: 'utf8',
        }).stdout.trim();

        expect(await readFile(path.join(worktree, '.gitignore'), 'utf8')).toBe('keep-me\n');
        const rules = await readFile(path.resolve(worktree, exclude), 'utf8');
        expect(rules).toContain('.ai-interview-companion/');
        expect(rules).not.toContain('/AGENTS.md');
        await expect(access(path.join(repo, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });

        await writeFile(path.join(worktree, 'AGENTS.md'), '# Other worktree instructions\n');
        expect(spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: worktree, encoding: 'utf8' }).stdout)
            .toContain('?? AGENTS.md');
    });

    it('replaces notes only on explicit reset while preserving company instructions', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, 'AGENTS.md'), '# Company');
        await prepare(cwd, input);
        await writeFile(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), 'Old notes');
        await prepare(cwd, { ...input, kind: 'design', context: 'Design {{setup}} literally.' }, { resetSession: true });

        const session = await readSession(cwd);

        expect(session).toContain('kind: design');
        expect(session).toContain('Design {{setup}} literally.');
        expect(session).not.toContain('Old notes');
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe('# Company');
    });

    it('preserves session notes if a reset cannot create its replacement', async () => {
        const cwd = await exercise();
        await prepare(cwd, input);

        const base = path.join(cwd, '.ai-interview-companion');
        const original = await readSession(cwd);
        await chmod(base, 0o555);

        try {
            await expect(prepare(cwd, { ...input, context: 'replacement' }, { resetSession: true }))
                .rejects.toMatchObject({ code: 'EACCES' });
            expect(await readSession(cwd)).toBe(original);
        } finally {
            await chmod(base, 0o755);
        }
    });

    it('preserves session notes when Git ignore setup fails during reset', async () => {
        const cwd = await exercise();
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        await prepare(cwd, input);

        const original = await readSession(cwd);
        const excludePath = path.join(cwd, '.git', 'info', 'exclude');
        await rm(excludePath);
        await mkdir(excludePath);

        await expect(prepare(cwd, { ...input, kind: 'design' }, { resetSession: true })).rejects.toMatchObject({ code: 'EISDIR' });
        expect(await readSession(cwd)).toBe(original);
    });

    it('refuses linked setup directories and guidance files', async () => {
        const cwd = await exercise();
        const outside = await exercise();
        const outsideSession = path.join(outside, 'SESSION.md');
        await writeFile(outsideSession, 'Keep this file.\n');
        await symlink(outside, path.join(cwd, '.ai-interview-companion'));

        await expect(prepare(cwd, input)).rejects.toThrow('symbolic link');
        expect(await readFile(outsideSession, 'utf8')).toBe('Keep this file.\n');

        const second = await exercise();
        const destination = path.join(second, '.ai-interview-companion');
        const outsidePlaybook = path.join(outside, 'PLAYBOOK.md');
        await mkdir(destination);
        await writeFile(outsidePlaybook, 'Keep this guidance.\n');
        await symlink(outsidePlaybook, path.join(destination, 'PLAYBOOK.md'));

        await expect(prepare(second, input)).rejects.toThrow('symbolic link');
        expect(await readFile(outsidePlaybook, 'utf8')).toBe('Keep this guidance.\n');
    });

    it('refuses to save a session when Git ignore rules expose it', async () => {
        const cwd = await exercise();
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        await writeFile(path.join(cwd, '.gitignore'), '.ai-interview-companion/\n!.ai-interview-companion/\n');

        await expect(prepare(cwd, input)).rejects.toThrow('Git does not ignore .ai-interview-companion/SESSION.md');
        await expect(access(path.join(cwd, '.ai-interview-companion', 'SESSION.md'))).rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('refuses to use a session file that Git already tracks', async () => {
        const cwd = await exercise();
        const destination = path.join(cwd, '.ai-interview-companion');
        const sessionFile = path.join(destination, 'SESSION.md');
        const notes = '# Tracked notes\n';
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        await mkdir(destination);
        await writeFile(sessionFile, notes);
        spawnSync('git', ['add', '.ai-interview-companion/SESSION.md'], { cwd, encoding: 'utf8' });

        await expect(prepare(cwd)).rejects.toThrow('.ai-interview-companion/SESSION.md is already tracked');
        expect(await readFile(sessionFile, 'utf8')).toBe(notes);
    });

    it('asks the agent for missing task details instead of inventing a slice', async () => {
        const cwd = await exercise();

        await prepare(cwd, { ...input, context: '' });

        const session = await readSession(cwd);

        expect(session).toContain('Not provided. Ask for the exercise and acceptance criteria before proposing a slice.');
        expect(session).not.toContain('{{brief}}');
    });

    it('rejects an unconfigured new session before writing files', async () => {
        const cwd = await exercise();

        await expect(prepare(cwd)).rejects.toThrow('A new session requires');

        expect(await readdir(cwd)).toEqual([]);
    });

    it('does not mistake unreadable session state for a missing session', async () => {
        const cwd = await exercise();

        await mkdir(path.join(cwd, '.ai-interview-companion', 'SESSION.md'), { recursive: true });
        await expect(prepare(cwd, input)).rejects.toThrow('Expected a regular file');
        await expect(access(path.join(cwd, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });
    });
});
