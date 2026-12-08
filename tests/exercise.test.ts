import { afterEach, describe, expect, it } from 'vitest';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { suggestCodebase } from '../cli/src/exercise';

const directories: string[] = [];

async function workspace(): Promise<string> {
    const cwd = await mkdtemp(path.join(tmpdir(), 'interview-exercise-'));
    directories.push(cwd);
    return cwd;
}

afterEach(async () => {
    await Promise.all(directories.splice(0).map((cwd) => rm(cwd, { recursive: true, force: true })));
});

describe('codebase type suggestion', () => {
    it.each(['package.json', 'build.gradle.kts', 'POM.XML'])(
        'recognizes project file %s',
        async (name) => {
            const cwd = await workspace();

            await writeFile(path.join(cwd, name), '');

            await expect(suggestCodebase(cwd)).resolves.toEqual({
                value: 'existing',
                evidence: `found project file ${name}`,
            });
        },
    );

    it('recognizes source directories without a manifest', async () => {
        const cwd = await workspace();

        await mkdir(path.join(cwd, 'SRC'));

        await expect(suggestCodebase(cwd)).resolves.toEqual({
            value: 'existing',
            evidence: 'found source directory SRC',
        });
    });

    it('recognizes a source file at the project root', async () => {
        const cwd = await workspace();

        await writeFile(path.join(cwd, 'main.py'), '');

        await expect(suggestCodebase(cwd)).resolves.toEqual({
            value: 'existing',
            evidence: 'found source file main.py',
        });
    });

    it('suggests greenfield for a directory containing only setup or documentation files', async () => {
        const cwd = await workspace();

        await writeFile(path.join(cwd, 'README.md'), '');
        await writeFile(path.join(cwd, 'AGENTS.md'), '');
        await mkdir(path.join(cwd, 'node_modules'));
        await mkdir(path.join(cwd, '.interview-companion'));
        await mkdir(path.join(cwd, '.ai-interview-companion'));

        await expect(suggestCodebase(cwd)).resolves.toEqual({
            value: 'greenfield',
            evidence: 'no project files found',
        });
    });

    it('treats other non-documentation content as an existing project', async () => {
        const cwd = await workspace();

        await writeFile(path.join(cwd, 'data.csv'), '');

        await expect(suggestCodebase(cwd)).resolves.toEqual({
            value: 'existing',
            evidence: 'found other project content',
        });
    });

    it('leaves the choice open when the working directory cannot be inspected', async () => {
        const cwd = await workspace();
        const file = path.join(cwd, 'not-a-directory');

        await writeFile(file, '');

        await expect(suggestCodebase(file)).resolves.toEqual({
            value: undefined,
            evidence: 'could not inspect the working directory',
        });
    });
});
