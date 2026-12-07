import { execSync } from 'node:child_process';

const output = execSync(
    'git status --porcelain -- dist/main.mjs skills/interview-companion/playbooks',
    { encoding: 'utf8' },
);

if (output.trim() !== '') {
    console.error(output);
    process.exit(1);
}
