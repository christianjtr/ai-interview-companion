import { spawnSync } from 'node:child_process';

const COMMANDS: Record<string, string[][]> = {
    darwin: [['pbcopy']],
    win32: [['clip']],
    linux: [['wl-copy'], ['xclip', '-selection', 'clipboard']],
};

export function copyToClipboard(text: string, candidates = COMMANDS[process.platform] ?? COMMANDS.linux!): boolean {

    for (const [command, ...args] of candidates) {
        try {
            const result = spawnSync(command!, args, {
                input: text,
                encoding: 'utf8',
                stdio: ['pipe', 'ignore', 'ignore'],
                timeout: 1000,
            });

            if (result.status === 0) return true;
        } catch {
            continue;
        }
    }

    return false;
}
