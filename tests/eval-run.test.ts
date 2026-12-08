import { spawnSync } from 'node:child_process';
import { chmod, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('eval runner', () => {
    it('removes fixture repositories after a stub run', async () => {
        const temp = await mkdtemp(path.join(tmpdir(), 'interview-eval-test-'));

        try {
            const env: NodeJS.ProcessEnv = { ...process.env, TMPDIR: temp, TMP: temp, TEMP: temp };
            delete env.EVAL_AGENT;
            delete env.EVAL_LIVE;

            const result = spawnSync('pnpm', ['exec', 'tsx', 'evals/run.ts'], {
                cwd: process.cwd(),
                encoding: 'utf8',
                env,
                timeout: 30_000,
            });

            expect(result.error).toBeUndefined();
            expect(result.status).toBe(0);
            expect((await readdir(temp)).filter((entry) => entry.startsWith('interview-eval-'))).toEqual([]);
        } finally {
            await rm(temp, { recursive: true, force: true });
        }
    });

    it('fails closed and removes the fixture if Git fails', async () => {
        if (process.platform === 'win32') return;

        const temp = await mkdtemp(path.join(tmpdir(), 'interview-eval-git-test-'));

        try {
            const bin = path.join(temp, 'bin');
            await mkdir(bin);
            await writeFile(path.join(bin, 'git'), '#!/bin/sh\nexit 7\n');
            await chmod(path.join(bin, 'git'), 0o755);

            const env: NodeJS.ProcessEnv = {
                ...process.env,
                PATH: `${bin}${path.delimiter}${process.env.PATH ?? ''}`,
                TMPDIR: temp,
                TMP: temp,
                TEMP: temp,
            };
            delete env.EVAL_AGENT;
            delete env.EVAL_LIVE;

            const result = spawnSync('pnpm', ['exec', 'tsx', 'evals/run.ts'], {
                cwd: process.cwd(),
                encoding: 'utf8',
                env,
                timeout: 30_000,
            });

            expect(result.error).toBeUndefined();
            expect(result.status).not.toBe(0);
            expect(result.stderr).toContain('git init failed');
            expect((await readdir(temp)).filter((entry) => entry.startsWith('interview-eval-'))).toEqual([]);
        } finally {
            await rm(temp, { recursive: true, force: true });
        }
    });
});
