import { readdir } from 'node:fs/promises';

export type Kind = 'feature' | 'bug' | 'review' | 'design';
export type Codebase = 'greenfield' | 'existing';
export type CodebaseSuggestion = { value: Codebase | undefined; evidence: string };

const IGNORED_ENTRIES = new Set([
    '.git',
    '.ds_store',
    'node_modules',
    '.ai-interview-companion',
    '.interview-companion',
    '.cursor',
    '.claude',
    '.idea',
    '.vscode',
]);

const PROJECT_FILES = new Set([
    'package.json',
    'pnpm-workspace.yaml',
    'go.mod',
    'cargo.toml',
    'deno.json',
    'deno.jsonc',
    'pyproject.toml',
    'requirements.txt',
    'pipfile',
    'pom.xml',
    'build.gradle',
    'build.gradle.kts',
    'settings.gradle',
    'settings.gradle.kts',
    'build.xml',
    'makefile',
    'gemfile',
    'composer.json',
    'mix.exs',
    'pubspec.yaml',
]);

const SOURCE_DIRECTORIES = new Set(['src', 'lib', 'app']);

const PROJECT_DOCUMENTS = new Set([
    'agents.md',
    'readme',
    'readme.md',
    'readme.txt',
    'license',
    'license.md',
    'license.txt',
    'contributing.md',
    'code_of_conduct.md',
    'changelog.md',
    '.editorconfig',
    '.gitattributes',
    '.gitignore',
]);

const SOURCE_FILE = /\.(?:c|cc|cpp|cs|dart|go|html|java|js|jsx|kt|mjs|cjs|php|py|rb|rs|scala|scss|css|svelte|swift|ts|tsx|vue)$/i;

export async function suggestCodebase(cwd: string): Promise<CodebaseSuggestion> {
    let entries: string[];

    try {
        entries = await readdir(cwd);
    } catch {
        return { value: undefined, evidence: 'could not inspect the working directory' };
    }

    const visible = entries.filter((name) => !IGNORED_ENTRIES.has(name.toLowerCase()));

    const projectFile = visible.find((name) => PROJECT_FILES.has(name.toLowerCase()));
    if (projectFile) {
        return { value: 'existing', evidence: `found project file ${projectFile}` };
    }

    const sourceDirectory = visible.find((name) => SOURCE_DIRECTORIES.has(name.toLowerCase()));
    if (sourceDirectory) {
        return { value: 'existing', evidence: `found source directory ${sourceDirectory}` };
    }

    const sourceFile = visible.find((name) => SOURCE_FILE.test(name));
    if (sourceFile) {
        return { value: 'existing', evidence: `found source file ${sourceFile}` };
    }

    const projectContent = visible.filter((name) => !PROJECT_DOCUMENTS.has(name.toLowerCase()));
    if (projectContent.length > 0) {
        return { value: 'existing', evidence: 'found other project content' };
    }

    return { value: 'greenfield', evidence: 'no project files found' };
}
