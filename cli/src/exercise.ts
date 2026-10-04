import { readdir } from 'node:fs/promises';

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
