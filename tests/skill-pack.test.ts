import { describe, expect, it } from 'vitest';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { companionRoot } from '../cli/src/companion-root';

describe('delivery skill pack', () => {
    it('ships playbooks next to SKILL.md', async () => {
        const skill = path.join(companionRoot(), 'skills', 'ai-interview-companion');

        await expect(access(path.join(skill, 'SKILL.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'AGENTS.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'engineering', 'PLAYBOOK.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'engineering', 'EVAL.md'))).resolves.toBeUndefined();
    });

    it('keeps the delivered playbooks exactly in sync with their source', async () => {
        const root = companionRoot();
        const source = path.join(root, 'playbooks');
        const copy = path.join(root, 'skills', 'ai-interview-companion', 'playbooks');
        const sourceFiles = (await readdir(source, { recursive: true })).sort();
        const copyFiles = (await readdir(copy, { recursive: true })).sort();

        expect(copyFiles).toEqual(sourceFiles);

        for (const file of sourceFiles.filter((entry) => entry.endsWith('.md'))) {
            await expect(readFile(path.join(copy, file), 'utf8'))
                .resolves.toBe(await readFile(path.join(source, file), 'utf8'));
        }
    });
});
