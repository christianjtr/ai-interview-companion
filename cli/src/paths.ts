import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function packageRoot(): string {
    let dir = path.dirname(fileURLToPath(import.meta.url));
    for (let i = 0; i < 8; i++) {
        if (existsSync(path.join(dir, 'playbooks', 'engineering', 'PLAYBOOK.md'))) {
            return dir;
        }
        const parent = path.dirname(dir);
        if (parent === dir) {
            break;
        }
        dir = parent;
    }
    throw new Error(
        'Could not find playbooks/engineering/PLAYBOOK.md. Run from the interview-companion package.',
    );
}
