import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, appendFile, lstat, stat, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { companionRoot } from './companion-root';
import type { Codebase, Kind } from './exercise';

const execFileAsync = promisify(execFile);
const COMPANION_DIRECTORY = '.ai-interview-companion';

export type SessionInput = {
    kind: Kind;
    codebase: Codebase;
    timebox: string;
    assessment: string;
    context?: string;
};

export const FIRST_EVIDENCE: Record<Kind, string> = {
    feature: 'a small complete behavior crossing the riskiest boundary',
    bug: 'the cheapest reliable reproduction',
    review: 'a prioritized finding with location, evidence, and consequence',
    design: 'a concrete flow, contracts, and a failure scenario',
};

const STAMPS = [
    { from: 'AGENTS.md', to: 'AGENTS.md' },
    { from: 'engineering/PLAYBOOK.md', to: 'PLAYBOOK.md' },
    { from: 'engineering/EVAL.md', to: 'EVAL.md' },
    { from: 'engineering/SAFETY.md', to: 'SAFETY.md' },
    { from: 'engineering/LOOPS.md', to: 'LOOPS.md' },
    { from: 'skills/README.md', to: 'skills/README.md' },
] as const;

const POINTER = `
#### AI interview companion

- Read \`.ai-interview-companion/AGENTS.md\`, \`.ai-interview-companion/PLAYBOOK.md\`, \`.ai-interview-companion/EVAL.md\`, and \`.ai-interview-companion/SESSION.md\` for the selected exercise and session state.
- Follow the playbook's route for that kind; do not assume a feature.
- Confirm the loaded path, kind, and time budget with the candidate before starting.
- This file is only a pointer because the exercise had no \`AGENTS.md\`.
- Only \`SESSION.md\` is writable scratch within the companion files.
`;

function hasCode(error: unknown, code: string): boolean {
    return error instanceof Error && 'code' in error && error.code === code;
}

async function pathStat(file: string) {
    try {
        const info = await lstat(file);
        if (info.isSymbolicLink()) throw new Error(`Refusing to follow symbolic link: ${file}`);
        return info;
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return undefined;
        throw error;
    }
}

async function ensureDirectory(directory: string): Promise<void> {
    const info = await pathStat(directory);
    if (info === undefined) {
        await mkdir(directory);
    } else if (!info.isDirectory()) {
        throw new Error(`Expected a directory at ${directory}`);
    }
}

async function ensureRegularFile(file: string): Promise<void> {
    const info = await pathStat(file);
    if (info !== undefined && !info.isFile()) {
        throw new Error(`Expected a regular file at ${file}`);
    }
}

function rewriteInstalledLinks(content: string, dest: string): string {
    let next = content
        .replaceAll('(engineering/PLAYBOOK.md)', '(PLAYBOOK.md)')
        .replaceAll('(engineering/EVAL.md)', '(EVAL.md)')
        .replaceAll('(engineering/SAFETY.md)', '(SAFETY.md)')
        .replaceAll('(engineering/LOOPS.md)', '(LOOPS.md)')
        .replaceAll('(../engineering/PLAYBOOK.md)', '(../PLAYBOOK.md)')
        .replaceAll('(../engineering/EVAL.md)', '(../EVAL.md)')
        .replaceAll('(../engineering/SAFETY.md)', '(../SAFETY.md)')
        .replaceAll('(../engineering/LOOPS.md)', '(../LOOPS.md)');

    if (path.dirname(dest) === '.') {
        next = next.replaceAll('(../skills/README.md)', '(skills/README.md)');
    }

    return next;
}

function normalizeIgnoreEntry(line: string): string {
    return line.trim().replace(/^\/|\/$/g, '');
}

export async function readSession(cwd: string): Promise<string | undefined> {
    const directory = path.join(cwd, COMPANION_DIRECTORY);
    const directoryInfo = await pathStat(directory);
    if (directoryInfo !== undefined && !directoryInfo.isDirectory()) {
        throw new Error(`Expected a directory at ${directory}`);
    }

    const session = path.join(directory, 'SESSION.md');
    await ensureRegularFile(session);

    try {
        return await readFile(session, 'utf8');
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return undefined;
        throw error;
    }
}

async function writePointerIfAbsent(cwd: string): Promise<boolean> {
    try {
        await writeFile(path.join(cwd, 'AGENTS.md'), POINTER, { encoding: 'utf8', flag: 'wx' });

        return true;
    } catch (error) {
        if (hasCode(error, 'EEXIST')) return false;
        throw error;
    }
}

async function appendIgnoreLine(file: string, line: string): Promise<void> {
    let current: string;

    try {
        current = await readFile(file, 'utf8');
    } catch (error) {
        if (hasCode(error, 'ENOENT')) {
            await mkdir(path.dirname(file), { recursive: true });
            current = '';
        } else {
            throw error;
        }
    }

    if (current.split('\n').some((existing) => normalizeIgnoreEntry(existing) === normalizeIgnoreEntry(line))) return;

    const prefix = current.endsWith('\n') || current.length === 0 ? '' : '\n';

    await appendFile(file, `${prefix}${line}\n`, 'utf8');
}

async function hasGitDirectory(cwd: string): Promise<boolean> {
    let directory = path.resolve(cwd);

    while (true) {
        try {
            await stat(path.join(directory, '.git'));
            return true;
        } catch (error) {
            if (!hasCode(error, 'ENOENT')) throw error;
        }

        const parent = path.dirname(directory);
        if (parent === directory) return false;
        directory = parent;
    }
}

async function hasLinkedWorktrees(cwd: string): Promise<boolean> {
    if (!(await hasGitDirectory(cwd))) return false;

    const { stdout } = await execFileAsync('git', ['worktree', 'list', '--porcelain'], {
        cwd,
        encoding: 'utf8',
    });
    return stdout.split('\n').filter((line) => line.startsWith('worktree ')).length > 1;
}

async function verifySessionIsIgnored(cwd: string): Promise<void> {
    try {
        await execFileAsync(
            'git',
            ['check-ignore', '--quiet', '--no-index', '--', `${COMPANION_DIRECTORY}/SESSION.md`],
            { cwd, encoding: 'utf8' },
        );
    } catch (error) {
        if (error instanceof Error && 'code' in error && (error.code === 1 || error.code === '1')) {
            throw new Error(`Git does not ignore ${COMPANION_DIRECTORY}/SESSION.md. Add an ignore rule before saving session notes.`);
        }
        throw error;
    }

    const { stdout } = await execFileAsync(
        'git',
        ['ls-files', '--', `${COMPANION_DIRECTORY}/SESSION.md`],
        { cwd, encoding: 'utf8' },
    );
    if (stdout.trim() !== '') {
        throw new Error(`${COMPANION_DIRECTORY}/SESSION.md is already tracked by Git. Untrack it before using session notes.`);
    }
}

async function ignoreCompanion(cwd: string, wrotePointer: boolean): Promise<void> {
    const entries = [`${COMPANION_DIRECTORY}/`];

    if (await hasGitDirectory(cwd)) {
        const { stdout } = await execFileAsync(
            'git',
            ['rev-parse', '--git-path', 'info/exclude'],
            { cwd, encoding: 'utf8' },
        );
        if (wrotePointer) {
            const { stdout: prefix } = await execFileAsync('git', ['rev-parse', '--show-prefix'], {
                cwd,
                encoding: 'utf8',
            });
            entries.push(`/${prefix.trim()}AGENTS.md`);
        }
        const exclude = path.resolve(cwd, stdout.trim());
        for (const entry of entries) await appendIgnoreLine(exclude, entry);
        await verifySessionIsIgnored(cwd);
        return;
    }

    try {
        await stat(path.join(cwd, '.gitignore'));
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return;
        throw error;
    }

    if (wrotePointer) entries.push('/AGENTS.md');
    const gitignore = path.join(cwd, '.gitignore');
    for (const entry of entries) await appendIgnoreLine(gitignore, entry);
}

async function replaceFile(file: string, content: string): Promise<void> {
    const temporary = `${file}.${randomUUID()}.tmp`;

    try {
        await writeFile(temporary, content, { encoding: 'utf8', flag: 'wx' });
        await rename(temporary, file);
    } catch (error) {
        await rm(temporary, { force: true }).catch(() => undefined);
        throw error;
    }
}

export async function prepare(cwd: string, session?: SessionInput, options: { resetSession?: boolean } = {}): Promise<{ wrotePointer: boolean; preservedSession: boolean }> {
    const existing = await readSession(cwd);
    const preservedSession = existing !== undefined && !options.resetSession;

    if (!preservedSession && !session) {
        throw new Error('A new session requires an exercise kind, codebase, and timebox.');
    }

    const root = companionRoot();
    const destination = path.join(cwd, COMPANION_DIRECTORY);

    const stamps = await Promise.all(STAMPS.map(async (stamp) => ({
        to: stamp.to,
        content: rewriteInstalledLinks(
            await readFile(path.join(root, 'playbooks', stamp.from), 'utf8'),
            stamp.to,
        ),
    })));

    const template = await readFile(path.join(root, 'deploy', 'templates', 'SESSION.md'), 'utf8');

    await ensureDirectory(destination);
    for (const stamp of stamps) {
        const target = path.join(destination, stamp.to);
        const directory = path.dirname(target);
        if (directory !== destination) await ensureDirectory(directory);
        await ensureRegularFile(target);
        await replaceFile(target, stamp.content);
    }

    const wrotePointer = (await hasLinkedWorktrees(cwd)) ? false : await writePointerIfAbsent(cwd);
    try {
        await ignoreCompanion(cwd, wrotePointer);
        if (!preservedSession && session) {
            const values: Record<string, string> = {
                setup: `kind: ${session.kind}\ncodebase: ${session.codebase}\ntimebox: ${session.timebox}\nfirst evidence: ${FIRST_EVIDENCE[session.kind]}\n\n${session.assessment}`,
                brief: session.context?.trim() || 'Not provided. Ask for the exercise and acceptance criteria before proposing a slice.',
            };

            const content = template.replace(/\{\{(setup|brief)\}\}/g, (_, key: string) => values[key] ?? '');
            const sessionPath = path.join(destination, 'SESSION.md');
            await ensureRegularFile(sessionPath);

            if (options.resetSession) {
                await replaceFile(sessionPath, content);
            } else {
                await writeFile(sessionPath, content, { encoding: 'utf8', flag: 'wx' });
            }
        }
    } catch (error) {
        if (wrotePointer) {
            try {
                const pointer = path.join(cwd, 'AGENTS.md');
                if (await readFile(pointer, 'utf8') === POINTER) await rm(pointer);
            } catch {
                // Keep the ignore-write failure as the main setup error.
            }
        }
        throw error;
    }

    return { wrotePointer, preservedSession };
}
