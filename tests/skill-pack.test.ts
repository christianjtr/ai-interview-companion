import { describe, expect, it } from 'vitest';
import { access } from 'node:fs/promises';
import path from 'node:path';
import { companionRoot } from '../cli/src/companion-root';

describe('delivery skill pack', () => {
    it('ships playbooks next to SKILL.md', async () => {
        const skill = path.join(companionRoot(), 'skills', 'interview-companion');

        await expect(access(path.join(skill, 'SKILL.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'AGENTS.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'engineering', 'PLAYBOOK.md'))).resolves.toBeUndefined();
        await expect(access(path.join(skill, 'playbooks', 'engineering', 'EVAL.md'))).resolves.toBeUndefined();
    });
});
