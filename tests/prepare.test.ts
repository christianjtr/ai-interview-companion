import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { access, chmod, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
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
    const cwd = await mkdtemp(path.join(tmpdir(), 'interview-companion-'));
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

        const base = path.join(cwd, '.interview-companion');
        const files = await readdir(base, { recursive: true });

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
        await expect(access(path.join(base, 'workflows', 'existing-codebase.md'))).resolves.toBeUndefined();
        await expect(access(path.join(base, 'prompts', 'review.md'))).resolves.toBeUndefined();
        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 30m');
        expect(session).toContain('first evidence: the cheapest reliable reproduction');
        expect(session).toContain(input.context);
        expect(session).not.toContain('{{brief}}');
        expect(session).not.toContain('{{setup}}');
        expect(session).toContain('Not started by setup');
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toContain('.interview-companion/SESSION.md');

        await expect(access(path.join(cwd, '.gitignore'))).rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('preserves company instructions and legacy session notes byte for byte on rerun', async () => {
        const cwd = await exercise();
        const company = '# Company rules\nUse the existing test runner.\n';

        await writeFile(path.join(cwd, 'AGENTS.md'), company);
        await writeFile(path.join(cwd, '.gitignore'), 'node_modules/');
        await prepare(cwd, input);

        const notes = '# Session\n\n## Ask\nkind: bug\ntimebox: 30m\n\n## Constraints\n- No network\n\n## Reversals\n- Keep the old API\n\n## Deferred\n- UI polish\n';

        await writeFile(path.join(cwd, '.interview-companion', 'SESSION.md'), notes);

        expect(await prepare(cwd)).toEqual({ wrotePointer: false, preservedSession: true });

        await prepare(cwd, { ...input, kind: 'design' });

        expect(await readSession(cwd)).toBe(notes);
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe(company);
        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('node_modules/\n.interview-companion/\n');
    });

    it('does not append a second gitignore entry when a slash variant already exists', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, '.gitignore'), '/.interview-companion\n');
        await prepare(cwd, input);

        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('/.interview-companion\n');
    });

    it('ignores the harness in .git/info/exclude when the exercise is a git repo', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, '.gitignore'), 'node_modules/\n');
        spawnSync('git', ['init'], { cwd, encoding: 'utf8' });
        await prepare(cwd, input);

        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('node_modules/\n');
        expect(await readFile(path.join(cwd, '.git', 'info', 'exclude'), 'utf8')).toContain('.interview-companion/');
    });

    it('uses the repository exclude file in a linked worktree', async () => {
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
        await prepare(worktree, input);

        const exclude = spawnSync('git', ['rev-parse', '--git-path', 'info/exclude'], {
            cwd: worktree,
            encoding: 'utf8',
        }).stdout.trim();

        expect(await readFile(path.join(worktree, '.gitignore'), 'utf8')).toBe('keep-me\n');
        expect(await readFile(path.resolve(worktree, exclude), 'utf8')).toContain('.interview-companion/');
    });

    it('replaces notes only on explicit reset while preserving company instructions', async () => {
        const cwd = await exercise();

        await writeFile(path.join(cwd, 'AGENTS.md'), '# Company');
        await prepare(cwd, input);
        await writeFile(path.join(cwd, '.interview-companion', 'SESSION.md'), 'Old notes');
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

        const base = path.join(cwd, '.interview-companion');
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

        await mkdir(path.join(cwd, '.interview-companion', 'SESSION.md'), { recursive: true });
        await expect(prepare(cwd, input)).rejects.toMatchObject({ code: 'EISDIR' });
        await expect(access(path.join(cwd, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });
    });
});
