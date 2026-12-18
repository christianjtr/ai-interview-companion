import { execFile } from 'node:child_process';
import { appendFile, lstat, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import type { Kind } from './activation-prompt';
import { companionRoot } from './companion-root';

const execFileAsync = promisify(execFile);
const COMPANION_DIRECTORY = '.ai-interview-companion';
const SESSION_FILE = `${COMPANION_DIRECTORY}/SESSION.md`;

export type SessionInput = { kind: Kind; timebox: string };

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
    if (info === undefined) await mkdir(directory);
    else if (!info.isDirectory()) throw new Error(`Expected a directory at ${directory}`);
}

export async function readSession(cwd: string): Promise<string | undefined> {
    const directory = path.join(cwd, COMPANION_DIRECTORY);
    const directoryInfo = await pathStat(directory);
    if (directoryInfo !== undefined && !directoryInfo.isDirectory()) {
        throw new Error(`Expected a directory at ${directory}`);
    }

    const file = path.join(directory, 'SESSION.md');
    const fileInfo = await pathStat(file);
    if (fileInfo !== undefined && !fileInfo.isFile()) {
        throw new Error(`Expected a regular file at ${file}`);
    }

    try {
        return await readFile(file, 'utf8');
    } catch (error) {
        if (hasCode(error, 'ENOENT')) return undefined;
        throw error;
    }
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

async function appendIgnoreLine(file: string, line: string): Promise<void> {
    let current: string;

    try {
        current = await readFile(file, 'utf8');
    } catch (error) {
        if (!hasCode(error, 'ENOENT')) throw error;
        await mkdir(path.dirname(file), { recursive: true });
        current = '';
    }

    const normalized = line.trim().replace(/^\/|\/$/g, '');
    if (current.split('\n').some((entry) => entry.trim().replace(/^\/|\/$/g, '') === normalized)) return;
    await appendFile(file, `${current.endsWith('\n') || current.length === 0 ? '' : '\n'}${line}\n`, 'utf8');
}

async function sessionIsIgnoredAndUntracked(cwd: string): Promise<boolean> {
    try {
        await execFileAsync('git', ['check-ignore', '--quiet', '--no-index', '--', SESSION_FILE], {
            cwd,
            encoding: 'utf8',
        });
    } catch (error) {
        if (error instanceof Error && 'code' in error && (error.code === 1 || error.code === '1')) return false;
        throw error;
    }

    const { stdout } = await execFileAsync('git', ['ls-files', '--', SESSION_FILE], {
        cwd,
        encoding: 'utf8',
    });
    return stdout.trim() === '';
}

export async function readSafeSession(cwd: string): Promise<string | undefined> {
    if (!(await hasGitDirectory(cwd)) || !(await sessionIsIgnoredAndUntracked(cwd))) return undefined;
    return readSession(cwd);
}

export async function prepare(cwd: string, session: SessionInput): Promise<boolean> {
    if (!(await hasGitDirectory(cwd))) return false;

    const { stdout } = await execFileAsync('git', ['rev-parse', '--git-path', 'info/exclude'], {
        cwd,
        encoding: 'utf8',
    });
    await appendIgnoreLine(path.resolve(cwd, stdout.trim()), `${COMPANION_DIRECTORY}/`);
    if (!(await sessionIsIgnoredAndUntracked(cwd))) return false;

    if ((await readSession(cwd)) !== undefined) return true;

    const directory = path.join(cwd, COMPANION_DIRECTORY);
    await ensureDirectory(directory);
    const template = await readFile(path.join(companionRoot(), 'deploy', 'templates', 'SESSION.md'), 'utf8');
    const content = template.replace(/\{\{(kind|timebox)\}\}/g, (_, key: 'kind' | 'timebox') => session[key]);
    await writeFile(path.join(directory, 'SESSION.md'), content, { encoding: 'utf8', flag: 'wx' });
    return true;
}
