import { mkdir, readFile, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { packageRoot } from './package-root';
import type { Codebase, Kind } from './exercise';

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

// Flatten the engineering documents while keeping every installed link local.
const STAMPS = [
    { from: 'AGENTS.md', to: 'AGENTS.md' },
    { from: 'engineering/PLAYBOOK.md', to: 'PLAYBOOK.md' },
    { from: 'engineering/SAFETY.md', to: 'SAFETY.md' },
    { from: 'engineering/LOOPS.md', to: 'LOOPS.md' },
    { from: 'skills/README.md', to: 'skills/README.md' },
] as const;

const POINTER = `# Interview companion

Read \`.interview-companion/AGENTS.md\`, \`.interview-companion/PLAYBOOK.md\`,
and \`.interview-companion/SESSION.md\` for the selected exercise and session state.
Follow the playbook's route for that kind; do not assume a feature.
Confirm the loaded path, kind, and time budget with the candidate before starting.
This file is only a pointer because the exercise had no \`AGENTS.md\`.
Only \`SESSION.md\` is writable scratch within the companion files.
`;

function hasCode(error: unknown, code: string): boolean {
    return error instanceof Error && 'code' in error && error.code === code;
}

export async function readSession(cwd: string): Promise<string | undefined> {
    try {
        return await readFile(path.join(cwd, '.interview-companion', 'SESSION.md'), 'utf8');
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return undefined;
        throw error;
    }
}

export async function enable(
    cwd: string,
    session?: SessionInput,
    options: { resetSession?: boolean } = {},
): Promise<{ wrotePointer: boolean; preservedSession: boolean }> {
    const existing = await readSession(cwd);
    const preservedSession = existing !== undefined && !options.resetSession;
    if (!preservedSession && !session) {
        throw new Error('A new session requires an exercise kind, codebase, and timebox.');
    }

    const root = packageRoot();
    const destination = path.join(cwd, '.interview-companion');
    // Read all package assets before writing anything to the exercise.
    const stamps = await Promise.all(STAMPS.map(async (stamp) => ({
        to: stamp.to,
        content: (await readFile(path.join(root, 'playbooks', stamp.from), 'utf8'))
            .replaceAll('(engineering/PLAYBOOK.md)', '(PLAYBOOK.md)')
            .replaceAll('(../skills/README.md)', '(skills/README.md)')
            .replaceAll('(../engineering/PLAYBOOK.md)', '(../PLAYBOOK.md)'),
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
        await writeFile(path.join(destination, 'SESSION.md'), content, {
            encoding: 'utf8',
            flag: options.resetSession ? 'w' : 'wx',
        });
    }
    await appendGitignore(cwd);

    const wrotePointer = await writePointerIfAbsent(cwd);
    return { wrotePointer, preservedSession };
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

async function appendGitignore(cwd: string): Promise<void> {
    const gitignore = path.join(cwd, '.gitignore');
    let current: string;
    try {
        current = await readFile(gitignore, 'utf8');
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return;
        throw error;
    }
    if (current.split('\n').some((line) => line.trim() === '.interview-companion/')) return;
    const prefix = current.endsWith('\n') || current.length === 0 ? '' : '\n';
    await appendFile(gitignore, `${prefix}.interview-companion/\n`, 'utf8');
}
