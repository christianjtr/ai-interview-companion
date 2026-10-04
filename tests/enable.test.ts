import { afterEach, describe, expect, it } from 'vitest';
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { enable, readSession, type SessionInput } from '../cli/src/enable';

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

describe('enabling the companion', () => {
    it('installs linked guidance and saves optional exercise context in the session', async () => {
        const cwd = await exercise();
        expect(await enable(cwd, input)).toEqual({ wrotePointer: true, preservedSession: false });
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
        expect(session).toContain('kind: bug');
        expect(session).toContain('timebox: 30m');
        expect(session).toContain('first evidence: the cheapest reliable reproduction');
        expect(session).toContain(input.context);
        expect(session).not.toContain('{{brief}}');
        expect(session).not.toContain('{{setup}}');
        expect(session).toContain('Not started by setup');
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toContain('.interview-companion/SESSION.md');
        // A plain directory remains usable without Git or an existing ignore file.
        await expect(access(path.join(cwd, '.gitignore'))).rejects.toMatchObject({ code: 'ENOENT' });
    });

    it('preserves company instructions and legacy session notes byte for byte on rerun', async () => {
        const cwd = await exercise();
        const company = '# Company rules\nUse the existing test runner.\n';
        await writeFile(path.join(cwd, 'AGENTS.md'), company);
        await writeFile(path.join(cwd, '.gitignore'), 'node_modules/');
        await enable(cwd, input);
        const notes = '# Session\n\n## Ask\nkind: bug\ntimebox: 30m\n\n## Constraints\n- No network\n\n## Reversals\n- Keep the old API\n\n## Deferred\n- UI polish\n';
        await writeFile(path.join(cwd, '.interview-companion', 'SESSION.md'), notes);
        expect(await enable(cwd)).toEqual({ wrotePointer: false, preservedSession: true });
        // Even a caller supplying different inputs cannot silently replace the session.
        await enable(cwd, { ...input, kind: 'design' });
        expect(await readSession(cwd)).toBe(notes);
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe(company);
        expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toBe('node_modules/\n.interview-companion/\n');
    });

    it('replaces notes only on explicit reset while preserving company instructions', async () => {
        const cwd = await exercise();
        await writeFile(path.join(cwd, 'AGENTS.md'), '# Company');
        await enable(cwd, input);
        await writeFile(path.join(cwd, '.interview-companion', 'SESSION.md'), 'Old notes');
        await enable(cwd, { ...input, kind: 'design', context: 'Design {{setup}} literally.' }, { resetSession: true });
        const session = await readSession(cwd);
        expect(session).toContain('kind: design');
        expect(session).toContain('Design {{setup}} literally.');
        expect(session).not.toContain('Old notes');
        expect(await readFile(path.join(cwd, 'AGENTS.md'), 'utf8')).toBe('# Company');
    });

    it('asks the agent for missing task details instead of inventing a slice', async () => {
        const cwd = await exercise();
        await enable(cwd, { ...input, context: '' });
        const session = await readSession(cwd);
        expect(session).toContain('Not provided. Ask for the exercise and acceptance criteria before proposing a slice.');
        expect(session).not.toContain('{{brief}}');
    });

    it('rejects an unconfigured new session before writing files', async () => {
        const cwd = await exercise();
        await expect(enable(cwd)).rejects.toThrow('A new session requires');
        expect(await readdir(cwd)).toEqual([]);
    });

    it('does not mistake unreadable session state for a missing session', async () => {
        const cwd = await exercise();
        await mkdir(path.join(cwd, '.interview-companion', 'SESSION.md'), { recursive: true });
        await expect(enable(cwd, input)).rejects.toMatchObject({ code: 'EISDIR' });
        await expect(access(path.join(cwd, 'AGENTS.md'))).rejects.toMatchObject({ code: 'ENOENT' });
    });
});
