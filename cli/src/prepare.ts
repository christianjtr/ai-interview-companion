import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, appendFile, stat, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { companionRoot } from './companion-root';
import type { Codebase, Kind } from './exercise';

const execFileAsync = promisify(execFile);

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
    { from: 'workflows/greenfield.md', to: 'workflows/greenfield.md' },
    { from: 'workflows/existing-codebase.md', to: 'workflows/existing-codebase.md' },
    { from: 'prompts/explore.md', to: 'prompts/explore.md' },
    { from: 'prompts/plan.md', to: 'prompts/plan.md' },
    { from: 'prompts/implement.md', to: 'prompts/implement.md' },
    { from: 'prompts/test.md', to: 'prompts/test.md' },
    { from: 'prompts/debug.md', to: 'prompts/debug.md' },
    { from: 'prompts/review.md', to: 'prompts/review.md' },
] as const;

const POINTER = `
#### Interview companion

- Read \`.interview-companion/AGENTS.md\`, \`.interview-companion/PLAYBOOK.md\`, \`.interview-companion/EVAL.md\`, and \`.interview-companion/SESSION.md\` for the selected exercise and session state.
- Follow the playbook's route for that kind; do not assume a feature.
- Confirm the loaded path, kind, and time budget with the candidate before starting.
- This file is only a pointer because the exercise had no \`AGENTS.md\`.
- Only \`SESSION.md\` is writable scratch within the companion files.
`;

function hasCode(error: unknown, code: string): boolean {
    return error instanceof Error && 'code' in error && error.code === code;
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

function alreadyIgnoresCompanion(line: string): boolean {
    const trimmed = line.trim();

    return trimmed === '.interview-companion/'
        || trimmed === '.interview-companion'
        || trimmed === '/.interview-companion/'
        || trimmed === '/.interview-companion';
}

export async function readSession(cwd: string): Promise<string | undefined> {
    try {
        return await readFile(path.join(cwd, '.interview-companion', 'SESSION.md'), 'utf8');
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

async function appendIgnoreLine(file: string): Promise<void> {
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

    if (current.split('\n').some(alreadyIgnoresCompanion)) return;

    const prefix = current.endsWith('\n') || current.length === 0 ? '' : '\n';

    await appendFile(file, `${prefix}.interview-companion/\n`, 'utf8');
}

async function ignoreCompanion(cwd: string): Promise<void> {
    let git: Awaited<ReturnType<typeof stat>> | undefined;

    try {
        git = await stat(path.join(cwd, '.git'));
    } catch (error) {
        if (!hasCode(error, 'ENOENT')) throw error;
    }

    if (git) {
        const { stdout } = await execFileAsync(
            'git',
            ['rev-parse', '--git-path', 'info/exclude'],
            { cwd, encoding: 'utf8' },
        );
        await appendIgnoreLine(path.resolve(cwd, stdout.trim()));
        return;
    }

    try {
        await stat(path.join(cwd, '.gitignore'));
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return;
        throw error;
    }

    await appendIgnoreLine(path.join(cwd, '.gitignore'));
}

async function replaceSession(file: string, content: string): Promise<void> {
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
    const destination = path.join(cwd, '.interview-companion');

    const stamps = await Promise.all(STAMPS.map(async (stamp) => ({
        to: stamp.to,
        content: rewriteInstalledLinks(
            await readFile(path.join(root, 'playbooks', stamp.from), 'utf8'),
            stamp.to,
        ),
    })));

    const template = await readFile(path.join(root, 'deploy', 'templates', 'SESSION.md'), 'utf8');

    for (const stamp of stamps) {
        const target = path.join(destination, stamp.to);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, stamp.content, 'utf8');
    }

    if (!preservedSession && session) {
        const values: Record<string, string> = {
            setup: `kind: ${session.kind}\ncodebase: ${session.codebase}\ntimebox: ${session.timebox}\nfirst evidence: ${FIRST_EVIDENCE[session.kind]}\n\n${session.assessment}`,
            brief: session.context?.trim() || 'Not provided. Ask for the exercise and acceptance criteria before proposing a slice.',
        };

        const content = template.replace(/\{\{(setup|brief)\}\}/g, (_, key: string) => values[key] ?? '');

        const sessionPath = path.join(destination, 'SESSION.md');
        if (options.resetSession) {
            await replaceSession(sessionPath, content);
        } else {
            await writeFile(sessionPath, content, { encoding: 'utf8', flag: 'wx' });
        }
    }

    await ignoreCompanion(cwd);
    const wrotePointer = await writePointerIfAbsent(cwd);

    return { wrotePointer, preservedSession };
}
