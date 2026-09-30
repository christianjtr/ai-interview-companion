import { copyFile, mkdir, readFile, writeFile, appendFile, access } from 'node:fs/promises';
import path from 'node:path';
import { packageRoot } from './paths.js';
import type { Codebase, Kind } from './assess.js';

export type SessionInput = {
    kind: Kind;
    codebase: Codebase;
    timebox: string;
    assessment: string;
};

const STAMPS = [
    { from: path.join('playbooks', 'AGENTS.md'), to: path.join('.interview-companion', 'AGENTS.md') },
    {
        from: path.join('playbooks', 'engineering', 'PLAYBOOK.md'),
        to: path.join('.interview-companion', 'PLAYBOOK.md'),
    },
    {
        from: path.join('deploy', 'templates', 'SESSION.md'),
        to: path.join('.interview-companion', 'SESSION.md'),
    },
] as const;

const POINTER = `# Interview companion

Read \`.interview-companion/AGENTS.md\` and \`.interview-companion/PLAYBOOK.md\`.
If \`.interview-companion/SESSION.md\` exists, read it.

Kind (feature / bug / review / design) and the time budget are inputs from the candidate — ask if they were not given. Do not assume a feature.
This file is only a pointer because the exercise had no \`AGENTS.md\`. Do not write into the companion install except \`SESSION.md\` scratch.
`;

export async function enable(cwd: string, session: SessionInput): Promise<{ wrotePointer: boolean }> {
    const root = packageRoot();
    await mkdir(path.join(cwd, '.interview-companion'), { recursive: true });

    for (const stamp of STAMPS) {
        await copyFile(path.join(root, stamp.from), path.join(cwd, stamp.to));
    }

    await fillAsk(path.join(cwd, '.interview-companion', 'SESSION.md'), session);
    await appendGitignore(cwd);

    const wrotePointer = await writePointerIfAbsent(cwd);
    return { wrotePointer };
}

async function fillAsk(sessionPath: string, session: SessionInput): Promise<void> {
    const template = await readFile(sessionPath, 'utf8');
    const ask = [
        `kind: ${session.kind}`,
        `codebase: ${session.codebase}`,
        `timebox: ${session.timebox}`,
        '',
        session.assessment,
    ].join('\n');
    const updated = template.replace(/^## Ask\n+/m, `## Ask\n\n${ask}\n\n`);
    await writeFile(sessionPath, updated, 'utf8');
}

async function writePointerIfAbsent(cwd: string): Promise<boolean> {
    const target = path.join(cwd, 'AGENTS.md');
    try {
        await access(target);
        return false;
    } catch {
        await writeFile(target, POINTER, 'utf8');
        return true;
    }
}

async function appendGitignore(cwd: string): Promise<void> {
    const gitignore = path.join(cwd, '.gitignore');
    try {
        const current = await readFile(gitignore, 'utf8');
        if (current.split('\n').some((line) => line.trim() === '.interview-companion/')) {
            return;
        }
        const prefix = current.endsWith('\n') || current.length === 0 ? '' : '\n';
        await appendFile(gitignore, `${prefix}.interview-companion/\n`, 'utf8');
    } catch {
        // Do not create a .gitignore.
    }
}
