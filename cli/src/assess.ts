import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export type Kind = 'feature' | 'bug' | 'review' | 'design';
export type Codebase = 'greenfield' | 'existing';

const IGNORE = new Set([
    '.git',
    '.ds_store',
    'node_modules',
    '.interview-companion',
    '.cursor',
    '.claude',
    '.idea',
    '.vscode',
]);

const MANIFESTS = new Set([
    'package.json',
    'go.mod',
    'cargo.toml',
    'pyproject.toml',
    'requirements.txt',
    'pom.xml',
    'build.gradle',
    'makefile',
    'gemfile',
    'composer.json',
]);

export async function inferCodebase(
    cwd: string,
): Promise<{ value: Codebase; evidence: string }> {
    let names: string[];
    try {
        names = await readdir(cwd);
    } catch {
        return { value: 'greenfield', evidence: 'could not read the directory' };
    }

    const visible = names.filter((name) => !IGNORE.has(name.toLowerCase()));
    const hit = visible.find((name) => MANIFESTS.has(name.toLowerCase()));
    if (hit) {
        return { value: 'existing', evidence: `found ${hit}` };
    }
    if (visible.some((name) => name === 'src' || name === 'lib' || name === 'app')) {
        return { value: 'existing', evidence: 'found a source directory' };
    }
    if (visible.length === 0) {
        return { value: 'greenfield', evidence: 'empty working directory' };
    }
    return { value: 'existing', evidence: 'working directory is not empty' };
}

export async function inferKind(cwd: string): Promise<{ value: Kind; evidence: string } | null> {
    const readme = await readReadme(cwd);
    if (!readme) {
        return null;
    }
    if (/\breview\b/i.test(readme)) {
        return { value: 'review', evidence: 'README mentions review' };
    }
    if (/\b(bug|reproduc|hotfix|fix the)\b/i.test(readme)) {
        return { value: 'bug', evidence: 'README looks like a bug' };
    }
    if (/\b(system design|architecture interview|design a )\b/i.test(readme)) {
        return { value: 'design', evidence: 'README looks like design' };
    }
    if (/\b(feature|implement|build a )\b/i.test(readme)) {
        return { value: 'feature', evidence: 'README looks like a feature' };
    }
    return null;
}

async function readReadme(cwd: string): Promise<string | null> {
    for (const name of ['README.md', 'readme.md', 'README']) {
        try {
            return await readFile(path.join(cwd, name), 'utf8');
        } catch {
            continue;
        }
    }
    return null;
}
