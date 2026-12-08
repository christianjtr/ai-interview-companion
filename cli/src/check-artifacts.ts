import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const output = execSync(
    'git status --porcelain -- skills/ai-interview-companion/playbooks',
    { encoding: 'utf8' },
);

if (process.env.CI && output.trim() !== '') {
    console.error(output);
    process.exit(1);
}

if (!existsSync('dist/main.mjs')) {
    console.error('dist/main.mjs was not built.');
    process.exit(1);
}

execSync('git check-ignore --quiet dist/main.mjs');
